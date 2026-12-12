namespace Universe.Api.DTOs.Events;

public sealed record CreateMeetupRequest(string Title, string Description, string Location, DateTimeOffset StartsAt, DateTimeOffset EndsAt);
public sealed record CancelEventRequest(int ParticipationVersion);
public sealed record CreateMentorRequest(string Title, string Description);
public sealed record SendMentorMessageRequest(string Text);

public sealed record EventCard(
    Guid Id, string Category, string Title, string Description, string Location,
    DateTime StartsAt, DateTime EndsAt, int RewardCoins, bool IsJoined,
    int AttendeeCount, DateTime? CanJoinAt, int ParticipationVersion);

public sealed record EventList(IReadOnlyList<EventCard> Events, DateTime ServerTime);

public sealed record Participation(
    bool IsJoined, int AttendeeCount, DateTime? CanJoinAt, int ParticipationVersion,
    DateTime ServerTime, int CoinsBalance);

public sealed record MentorRequestResponse(
    Guid Id, string Title, string Description, string Status, DateTime CreatedAt,
    bool IsAuthor, bool IsHelper, string AuthorName, string? HelperName);

public sealed record MentorMessageResponse(Guid Id, string Text, string AuthorName, bool IsMine, DateTime CreatedAt);

public sealed record EventsConflict(string Code, string Message, Participation? Participation = null);
