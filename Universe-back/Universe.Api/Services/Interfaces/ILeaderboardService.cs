using Universe.Api.DTOs.Leaderboard;

namespace Universe.Api.Services.Interfaces;

public interface ILeaderboardService
{
    Task<LeaderboardResponse> GetLeaderboardAsync(Guid userId, int limit = 50);
    Task<LeaderboardPreviewResponse> GetPreviewAsync(Guid userId);
    Task<(bool Success, PublicLeaderboardProfileDto? Data, string? Error)> JoinAsync(Guid userId, UpsertLeaderboardProfileRequest request);
    Task<(bool Success, PublicLeaderboardProfileDto? Data, string? Error)> UpdateProfileAsync(Guid userId, UpsertLeaderboardProfileRequest request);
    Task<(bool Success, PublicLeaderboardProfileDto? Data, string? Error)> SetVisibilityAsync(Guid userId, bool isHidden);
}