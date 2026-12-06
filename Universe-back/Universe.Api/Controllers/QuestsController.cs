using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Universe.Api.DTOs.Quests;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Controllers;

[Authorize]
[Route("api/quests")]
public class QuestsController : BaseApiController
{
    private readonly IQuestService _questService;

    public QuestsController(IQuestService questService)
    {
        _questService = questService;
    }

    [HttpGet]
    public async Task<ActionResult<QuestsListResponse>> GetAll([FromQuery] string? category = null)
    {
        var result = await _questService.GetAllAsync(CurrentUserId, category);
        return Ok(result);
    }

    [HttpGet("featured")]
    public async Task<ActionResult<QuestResponse>> GetFeatured()
    {
        var featured = await _questService.GetFeaturedAsync(CurrentUserId);
        return featured is null ? NoContent() : Ok(featured);
    }

    [HttpPost("{id:guid}/steps/complete")]
    public async Task<ActionResult<QuestResponse>> CompleteStep(Guid id, [FromBody] CompleteQuestStepRequest? request)
    {
        var (success, data, error) = await _questService.CompleteStepAsync(
            CurrentUserId,
            id,
            request ?? new CompleteQuestStepRequest());

        if (!success) return BadRequest(new { message = error });
        return Ok(data);
    }

    [HttpPost("{id:guid}/claim")]
    public async Task<ActionResult<ClaimQuestRewardResponse>> ClaimReward(Guid id)
    {
        var (success, data, error) = await _questService.ClaimRewardAsync(CurrentUserId, id);
        if (!success) return BadRequest(new { message = error });

        return Ok(data);
    }

    [HttpPost]
    public async Task<ActionResult<QuestResponse>> Create(CreateQuestRequest request)
    {
        var (success, data, error) = await _questService.CreateAsync(CurrentUserId, request);
        if (!success) return BadRequest(new { message = error });

        return CreatedAtAction(nameof(GetAll), new { id = data!.Id }, data);
    }
}