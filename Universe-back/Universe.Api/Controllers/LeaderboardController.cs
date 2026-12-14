using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Universe.Api.DTOs.Leaderboard;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Controllers;

[Authorize]
[Route("api/leaderboard")]
public class LeaderboardController : BaseApiController
{
    private readonly ILeaderboardService _leaderboardService;

    public LeaderboardController(ILeaderboardService leaderboardService)
    {
        _leaderboardService = leaderboardService;
    }

    [HttpGet]
    public async Task<ActionResult<LeaderboardResponse>> GetLeaderboard([FromQuery] int limit = 50)
    {
        var result = await _leaderboardService.GetLeaderboardAsync(CurrentUserId, limit);
        return Ok(result);
    }

    [HttpGet("preview")]
    public async Task<ActionResult<LeaderboardPreviewResponse>> GetPreview()
    {
        var result = await _leaderboardService.GetPreviewAsync(CurrentUserId);
        return Ok(result);
    }

    [HttpPost("join")]
    public async Task<ActionResult<PublicLeaderboardProfileDto>> Join(UpsertLeaderboardProfileRequest request)
    {
        var (success, data, error) = await _leaderboardService.JoinAsync(CurrentUserId, request);
        if (!success) return BadRequest(new { message = error });

        return Ok(data);
    }

    [HttpPut("profile")]
    public async Task<ActionResult<PublicLeaderboardProfileDto>> UpdateProfile(UpsertLeaderboardProfileRequest request)
    {
        var (success, data, error) = await _leaderboardService.UpdateProfileAsync(CurrentUserId, request);
        if (!success) return BadRequest(new { message = error });

        return Ok(data);
    }

    [HttpPatch("visibility")]
    public async Task<ActionResult<PublicLeaderboardProfileDto>> SetVisibility(UpdateLeaderboardVisibilityRequest request)
    {
        var (success, data, error) = await _leaderboardService.SetVisibilityAsync(CurrentUserId, request.IsHidden);
        if (!success) return BadRequest(new { message = error });

        return Ok(data);
    }
}