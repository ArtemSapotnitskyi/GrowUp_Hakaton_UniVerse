using Microsoft.EntityFrameworkCore;
using Universe.Api.Data;
using Universe.Api.DTOs.Events;
using Universe.Api.Models.Events;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Services;

public sealed class EventsService(UniverseDbContext db, ICoinService coins)
{
    private static readonly TimeSpan JoinCooldown = TimeSpan.FromMinutes(5);
    private static readonly TimeSpan CancelCutoff = TimeSpan.FromMinutes(30);

    public Task<Guid?> GetUniversityAsync(Guid userId) => db.Users
        .Where(user => user.Id == userId)
        .Select(user => user.UniversityId)
        .SingleOrDefaultAsync();

    public async Task<EventList> GetEventsAsync(Guid universityId, Guid userId)
    {
        var rows = await db.Events.AsNoTracking()
            .Where(item => item.UniversityId == universityId)
            .OrderBy(item => item.StartsAt).ThenBy(item => item.Id)
            .Select(item => new
            {
                Event = item,
                Participant = item.Participants.FirstOrDefault(participant => participant.UserId == userId),
                Count = item.Participants.Count(participant => participant.IsActive)
            })
            .ToListAsync();
        var now = DateTime.UtcNow;
        return new EventList(rows.Select(row => ToCard(row.Event, row.Participant, row.Count, now)).ToList(), now);
    }

    public async Task<EventCard> CreateMeetupAsync(Guid universityId, CreateMeetupRequest request)
    {
        var item = new Event
        {
            UniversityId = universityId,
            Category = "meetups",
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Location = request.Location.Trim(),
            StartsAt = request.StartsAt.UtcDateTime,
            EndsAt = request.EndsAt.UtcDateTime
        };
        db.Events.Add(item);
        await db.SaveChangesAsync();
        return ToCard(item, null, 0, DateTime.UtcNow);
    }

    public async Task<(Participation? State, EventsConflict? Conflict)> ChangeParticipationAsync(
        Guid universityId, Guid userId, Guid eventId, int? cancelVersion)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"""SELECT 1 FROM "Events" WHERE "Id" = {eventId} AND "UniversityId" = {universityId} FOR NO KEY UPDATE""");
        var item = await db.Events.AsNoTracking()
            .SingleOrDefaultAsync(item => item.Id == eventId && item.UniversityId == universityId);
        if (item is null)
            return (null, null);

        var participant = await db.EventParticipants.FindAsync(eventId, userId);
        var now = DateTime.UtcNow;
        string? errorCode = null;
        string? errorMessage = null;
        if (cancelVersion is int version)
        {
            if (participant is null || participant.ParticipationVersion != version)
            {
                errorCode = "stale_participation";
                errorMessage = "Participation has changed. Refresh the event and try again.";
            }
            else if (participant.IsActive && now >= item.StartsAt - CancelCutoff)
            {
                errorCode = "event_cancel_closed";
                errorMessage = "Participation cannot be canceled within 30 minutes of the event or later.";
            }
            else if (participant.IsActive)
            {
                participant.IsActive = false;
                participant.LastCanceledAt = now.AddTicks(-(now.Ticks % TimeSpan.TicksPerMicrosecond));
            }
        }
        else if (participant?.IsActive != true)
        {
            if (now >= item.StartsAt)
            {
                errorCode = "event_join_closed";
                errorMessage = "This event has already started.";
            }
            else if (CanJoinAt(participant, now) is not null)
            {
                errorCode = "join_cooldown";
                errorMessage = "Wait until the cooldown ends before joining again.";
            }
            else
            {
                if (participant is null)
                {
                    participant = new EventParticipant { EventId = eventId, UserId = userId };
                    db.EventParticipants.Add(participant);
                }

                participant.IsActive = true;
                participant.ParticipationVersion++;
            }
        }

        if (errorCode is null)
            await db.SaveChangesAsync();

        var attendees = await db.EventParticipants.CountAsync(row => row.EventId == eventId && row.IsActive);
        var balance = await db.Users.Where(user => user.Id == userId).Select(user => user.CoinsBalance).SingleAsync();
        var responseTime = DateTime.UtcNow;
        var state = new Participation(participant?.IsActive == true, attendees,
            CanJoinAt(participant, responseTime), participant?.ParticipationVersion ?? 0, responseTime, balance);
        await transaction.CommitAsync();
        return errorCode is null ? (state, null) : (state, new EventsConflict(errorCode, errorMessage!, state));
    }

    public async Task GrantCompletedEventRewardsAsync(CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;
        var pending = await (
            from participant in db.EventParticipants
            join item in db.Events on participant.EventId equals item.Id
            where participant.IsActive && participant.RewardGrantedAt == null
                && item.Category == "students" && item.RewardCoins > 0 && item.EndsAt <= now
            select new { participant.EventId, participant.UserId, item.RewardCoins }
        ).ToListAsync(cancellationToken);

        foreach (var reward in pending)
        {
            db.ChangeTracker.Clear();
            await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
            await db.Database.ExecuteSqlInterpolatedAsync(
                $"""SELECT 1 FROM "Events" WHERE "Id" = {reward.EventId} FOR NO KEY UPDATE""", cancellationToken);
            await LockRewardRecipientAsync(reward.UserId);
            var participant = await db.EventParticipants.SingleOrDefaultAsync(row =>
                row.EventId == reward.EventId && row.UserId == reward.UserId, cancellationToken);
            if (participant is not { IsActive: true, RewardGrantedAt: null })
                continue;

            participant.RewardGrantedAt = DateTime.UtcNow;
            await coins.AddCoinsAsync(reward.UserId, reward.RewardCoins, "Completed a university event", "events");
            await transaction.CommitAsync(cancellationToken);
        }
    }

    public async Task<IReadOnlyList<MentorRequestResponse>> GetMentorRequestsAsync(Guid universityId, Guid userId)
    {
        var requests = await db.MentorRequests.AsNoTracking()
            .Where(request => request.UniversityId == universityId
                && (request.HelperId == null || request.AuthorId == userId || request.HelperId == userId))
            .Include(request => request.Author).Include(request => request.Helper)
            .OrderByDescending(request => request.CreatedAt).ThenBy(request => request.Id)
            .ToListAsync();
        return requests.Select(request => ToMentorResponse(request, userId)).ToList();
    }

    public async Task<MentorRequestResponse> CreateMentorRequestAsync(
        Guid universityId, Guid userId, CreateMentorRequest input)
    {
        var author = await db.Users.SingleAsync(user => user.Id == userId);
        var request = new MentorRequest
        {
            UniversityId = universityId,
            Author = author,
            Title = input.Title.Trim(),
            Description = input.Description.Trim(),
            CreatedAt = DateTime.UtcNow
        };
        db.MentorRequests.Add(request);
        await db.SaveChangesAsync();
        return ToMentorResponse(request, userId);
    }

    public async Task<(MentorRequestResponse? Request, EventsConflict? Conflict)> ChangeMentorRequestAsync(
        Guid universityId, Guid userId, Guid requestId, bool complete)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        await LockMentorRequestAsync(universityId, requestId);
        var request = await db.MentorRequests
            .Include(row => row.Author).Include(row => row.Helper)
            .SingleOrDefaultAsync(row => row.Id == requestId && row.UniversityId == universityId);
        if (request is null || (request.HelperId is not null && request.AuthorId != userId && request.HelperId != userId))
            return (null, null);

        if (complete)
        {
            if (request.AuthorId != userId || request.HelperId is not Guid helperId)
                return (null, new EventsConflict("cannot_complete", "Only the requester can complete an assigned request."));

            if (request.CompletedAt is null)
            {
                await LockRewardRecipientAsync(helperId);
                await db.Entry(request.Helper!).ReloadAsync();
                request.CompletedAt = DateTime.UtcNow;
                await coins.AddCoinsAsync(helperId, 30, "Completed a mentor request", "events");
            }
        }
        else
        {
            if (request.AuthorId == userId)
                return (null, new EventsConflict("self_accept", "You cannot help with your own request."));

            if (request.HelperId is null)
            {
                request.Helper = await db.Users.SingleAsync(user => user.Id == userId);
                await db.SaveChangesAsync();
            }
        }

        await transaction.CommitAsync();
        return (ToMentorResponse(request, userId), null);
    }

    public async Task<IReadOnlyList<MentorMessageResponse>?> GetMessagesAsync(Guid universityId, Guid userId, Guid requestId)
    {
        if (await GetThreadAsync(universityId, userId, requestId) is null)
            return null;

        return await db.MentorMessages.AsNoTracking().Where(message => message.MentorRequestId == requestId)
            .OrderBy(message => message.CreatedAt).ThenBy(message => message.Id)
            .Select(message => new MentorMessageResponse(message.Id, message.Text, message.Author.FullName,
                message.AuthorId == userId, message.CreatedAt))
            .ToListAsync();
    }

    public async Task<(MentorMessageResponse? Message, EventsConflict? Conflict)> SendMessageAsync(
        Guid universityId, Guid userId, Guid requestId, SendMentorMessageRequest input)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        await LockMentorRequestAsync(universityId, requestId);
        var request = await GetThreadAsync(universityId, userId, requestId);
        if (request is null)
            return (null, null);
        if (request.CompletedAt is not null)
            return (null, new EventsConflict("thread_closed", "This request is complete and its thread is read-only."));

        var author = await db.Users.SingleAsync(user => user.Id == userId);
        var message = new MentorMessage
        {
            MentorRequestId = requestId,
            Author = author,
            Text = input.Text.Trim(),
            CreatedAt = DateTime.UtcNow
        };
        db.MentorMessages.Add(message);
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return (new MentorMessageResponse(message.Id, message.Text, author.FullName, true, message.CreatedAt), null);
    }

    private Task<MentorRequest?> GetThreadAsync(Guid universityId, Guid userId, Guid requestId) =>
        db.MentorRequests.AsNoTracking().SingleOrDefaultAsync(request => request.Id == requestId
            && request.UniversityId == universityId && request.HelperId != null
            && (request.AuthorId == userId || request.HelperId == userId));

    private Task<int> LockMentorRequestAsync(Guid universityId, Guid requestId) =>
        db.Database.ExecuteSqlInterpolatedAsync(
            $"""SELECT 1 FROM "MentorRequests" WHERE "Id" = {requestId} AND "UniversityId" = {universityId} FOR NO KEY UPDATE""");

    private Task<int> LockRewardRecipientAsync(Guid userId) =>
        db.Database.ExecuteSqlInterpolatedAsync(
            $"""SELECT 1 FROM "Users" WHERE "Id" = {userId} FOR NO KEY UPDATE""");

    private static DateTime? CanJoinAt(EventParticipant? participant, DateTime now)
    {
        if (participant is { IsActive: false, LastCanceledAt: DateTime canceledAt } && canceledAt + JoinCooldown > now)
            return canceledAt + JoinCooldown;

        return null;
    }

    private static EventCard ToCard(Event item, EventParticipant? participant, int count, DateTime now) =>
        new(item.Id, item.Category, item.Title, item.Description, item.Location, item.StartsAt, item.EndsAt,
            item.RewardCoins, participant?.IsActive == true, count, CanJoinAt(participant, now),
            participant?.ParticipationVersion ?? 0);

    private static MentorRequestResponse ToMentorResponse(MentorRequest request, Guid userId)
    {
        var status = request.CompletedAt is not null ? "completed" : request.HelperId is not null ? "assigned" : "open";
        return new MentorRequestResponse(request.Id, request.Title, request.Description, status, request.CreatedAt,
            request.AuthorId == userId, request.HelperId == userId, request.Author.FullName, request.Helper?.FullName);
    }
}
