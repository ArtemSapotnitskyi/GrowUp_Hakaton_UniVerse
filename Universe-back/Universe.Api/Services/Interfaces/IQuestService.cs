using Universe.Api.DTOs.Quests;

namespace Universe.Api.Services.Interfaces;

public interface IQuestService
{
    Task<QuestsListResponse> GetAllAsync(Guid userId, string? category = null);
    Task<QuestResponse?> GetFeaturedAsync(Guid userId);
    Task<(bool Success, QuestResponse? Data, string? Error)> CompleteStepAsync(Guid userId, Guid questId, CompleteQuestStepRequest request);
    Task<(bool Success, ClaimQuestRewardResponse? Data, string? Error)> ClaimRewardAsync(Guid userId, Guid questId);
    Task<(bool Success, QuestResponse? Data, string? Error)> CreateAsync(Guid userId, CreateQuestRequest request);
}