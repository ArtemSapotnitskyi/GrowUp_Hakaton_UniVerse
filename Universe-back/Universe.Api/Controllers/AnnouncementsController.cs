using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Universe.Api.DTOs.Announcements;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Controllers;

[Authorize]
[Route("api/announcements")]
public class AnnouncementsController : BaseApiController
{
    private readonly IAnnouncementService _announcementService;

    public AnnouncementsController(IAnnouncementService announcementService)
    {
        _announcementService = announcementService;
    }

    [HttpGet]
    public async Task<ActionResult<AnnouncementsListResponse>> GetAll([FromQuery] string? category = null)
    {
        var result = await _announcementService.GetAllAsync(CurrentUserId, category);
        return Ok(result);
    }

    [HttpGet("latest")]
    public async Task<ActionResult<AnnouncementResponse>> GetLatest()
    {
        var latest = await _announcementService.GetLatestAsync(CurrentUserId);
        return latest is null ? NoContent() : Ok(latest);
    }

    [HttpPost]
    public async Task<ActionResult<AnnouncementResponse>> Create(CreateAnnouncementRequest request)
    {
        var (success, data, error) = await _announcementService.CreateAsync(CurrentUserId, request);
        if (!success) return BadRequest(new { message = error });

        return CreatedAtAction(nameof(GetAll), new { id = data!.Id }, data);
    }

    [HttpPost("{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var found = await _announcementService.MarkAsReadAsync(CurrentUserId, id);
        return found ? NoContent() : NotFound(new { message = "Announcement not found." });
    }

    [HttpPost("read-all")]
    public async Task<ActionResult<object>> MarkAllAsRead()
    {
        var markedCount = await _announcementService.MarkAllAsReadAsync(CurrentUserId);
        return Ok(new { markedCount });
    }
}