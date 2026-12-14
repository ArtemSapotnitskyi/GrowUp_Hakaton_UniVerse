using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Universe.Api.DTOs.Events;
using Universe.Api.Services;

namespace Universe.Api.Controllers;

[Authorize]
[Route("api/events")]
public sealed class EventsController(EventsService events) : BaseApiController
{
    [HttpGet]
    public Task<IActionResult> GetEvents() => ForUniversityAsync(async (universityId, userId) =>
        Ok(await events.GetEventsAsync(universityId, userId)));

    [HttpPost("meetups")]
    public Task<IActionResult> CreateMeetup(CreateMeetupRequest request) =>
        ForUniversityAsync(async (universityId, _) => Ok(await events.CreateMeetupAsync(universityId, request)));

    [HttpPost("{id:guid}/join")]
    public Task<IActionResult> Join(Guid id) => ChangeParticipationAsync(id, null);

    [HttpPost("{id:guid}/cancel")]
    public Task<IActionResult> Cancel(Guid id, CancelEventRequest request) =>
        ChangeParticipationAsync(id, request.ParticipationVersion);

    [HttpGet("mentor-requests")]
    public Task<IActionResult> GetMentorRequests() => ForUniversityAsync(async (universityId, userId) =>
        Ok(await events.GetMentorRequestsAsync(universityId, userId)));

    [HttpPost("mentor-requests")]
    public Task<IActionResult> CreateMentorRequest(CreateMentorRequest request) =>
        ForUniversityAsync(async (universityId, userId) => Ok(await events.CreateMentorRequestAsync(universityId, userId, request)));

    [HttpPost("mentor-requests/{id:guid}/accept")]
    public Task<IActionResult> AcceptMentorRequest(Guid id) => ChangeMentorRequestAsync(id, complete: false);

    [HttpPost("mentor-requests/{id:guid}/complete")]
    public Task<IActionResult> CompleteMentorRequest(Guid id) => ChangeMentorRequestAsync(id, complete: true);

    [HttpGet("mentor-requests/{id:guid}/messages")]
    public Task<IActionResult> GetMessages(Guid id) => ForUniversityAsync(async (universityId, userId) =>
        Result(await events.GetMessagesAsync(universityId, userId, id), null));

    [HttpPost("mentor-requests/{id:guid}/messages")]
    public Task<IActionResult> SendMessage(Guid id, SendMentorMessageRequest request) =>
        ForUniversityAsync(async (universityId, userId) =>
        {
            var (message, conflict) = await events.SendMessageAsync(universityId, userId, id, request);
            return Result(message, conflict);
        });

    private Task<IActionResult> ChangeParticipationAsync(Guid id, int? cancelVersion) =>
        ForUniversityAsync(async (universityId, userId) =>
        {
            var (state, conflict) = await events.ChangeParticipationAsync(universityId, userId, id, cancelVersion);
            return Result(state, conflict);
        });

    private Task<IActionResult> ChangeMentorRequestAsync(Guid id, bool complete) =>
        ForUniversityAsync(async (universityId, userId) =>
        {
            var (request, conflict) = await events.ChangeMentorRequestAsync(universityId, userId, id, complete);
            return Result(request, conflict);
        });

    private async Task<IActionResult> ForUniversityAsync(Func<Guid, Guid, Task<IActionResult>> action)
    {
        var userId = CurrentUserId;
        var universityId = await events.GetUniversityAsync(userId);
        return universityId is Guid id ? await action(id, userId) : Forbid();
    }

    private IActionResult Result(object? response, EventsConflict? conflict)
    {
        if (conflict is not null)
            return Conflict(conflict);

        return response is null ? NotFound() : Ok(response);
    }
}
