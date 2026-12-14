using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Universe.Api.DTOs.Schedule;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Controllers;

[Authorize]
[Route("api/schedule")]
public class ScheduleController : BaseApiController
{
    private readonly IScheduleService _scheduleService;

    public ScheduleController(IScheduleService scheduleService)
    {
        _scheduleService = scheduleService;
    }

    [HttpGet]
    public async Task<ActionResult<List<LessonResponse>>> GetLessons(
        [FromQuery] string? from = null,
        [FromQuery] string? to = null)
    {
        DateOnly? fromDate = null;
        DateOnly? toDate = null;

        if (!string.IsNullOrWhiteSpace(from))
        {
            if (!DateOnly.TryParseExact(from, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsedFrom))
                return BadRequest(new { message = "Invalid 'from' date format. Use yyyy-MM-dd." });
            fromDate = parsedFrom;
        }

        if (!string.IsNullOrWhiteSpace(to))
        {
            if (!DateOnly.TryParseExact(to, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsedTo))
                return BadRequest(new { message = "Invalid 'to' date format. Use yyyy-MM-dd." });
            toDate = parsedTo;
        }

        var lessons = await _scheduleService.GetLessonsAsync(CurrentUserId, fromDate, toDate);
        return Ok(lessons);
    }

    [HttpPost("{id:guid}/checkin/verify-location")]
    public async Task<ActionResult<VerifyLocationResponse>> VerifyLocation(
        Guid id,
        VerifyLocationRequest request)
    {
        var (success, data) = await _scheduleService.VerifyLocationAsync(CurrentUserId, id, request);
        if (!success) return BadRequest(data);

        return Ok(data);
    }

    [HttpPost("{id:guid}/checkin/confirm-qr")]
    public async Task<ActionResult<ConfirmCheckInResponse>> ConfirmQr(
        Guid id,
        ConfirmCheckInQrRequest request)
    {
        var (success, data, error) = await _scheduleService.ConfirmQrCheckInAsync(CurrentUserId, id, request);
        if (!success) return BadRequest(new { message = error });

        return Ok(data);
    }

    [HttpPost]
    public async Task<ActionResult<LessonResponse>> Create(CreateLessonRequest request)
    {
        var (success, data, error) = await _scheduleService.CreateAsync(CurrentUserId, request);
        if (!success) return BadRequest(new { message = error });

        return CreatedAtAction(nameof(GetLessons), new { id = data!.Id }, data);
    }
}