using Microsoft.EntityFrameworkCore;
using Npgsql;
using Universe.Api.Data;
using Universe.Api.DTOs.Quests;
using Universe.Api.Models.Quests;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Services;

public class QuestService : IQuestService
{
    private readonly UniverseDbContext _db;
    private readonly ICoinService _coinService;

    public QuestService(UniverseDbContext db, ICoinService coinService)
    {
        _db = db;
        _coinService = coinService;
    }

    public async Task<QuestsListResponse> GetAllAsync(Guid userId, string? category = null)
    {
        var user = await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new { u.UniversityId, u.CoinsBalance })
            .FirstOrDefaultAsync();

        if (user?.UniversityId is null)
            return new QuestsListResponse();

        var query = _db.Quests
            .AsNoTracking()
            .Include(q => q.Steps.OrderBy(s => s.Order))
            .Where(q => q.UniversityId == user.UniversityId.Value && q.IsActive);

        if (!string.IsNullOrWhiteSpace(category) &&
            !category.Equals("all", StringComparison.OrdinalIgnoreCase) &&
            Enum.TryParse<QuestCategory>(category, ignoreCase: true, out var parsedCategory))
        {
            query = query.Where(q => q.Category == parsedCategory);
        }

        var quests = await query
            .OrderByDescending(q => q.IsFeatured)
            .ThenBy(q => q.SortOrder)
            .ThenByDescending(q => q.CreatedAt)
            .ToListAsync();

        var completedStepIds = await _db.UserQuestStepCompletions
            .AsNoTracking()
            .Where(c => c.UserId == userId)
            .Select(c => c.QuestStepId)
            .ToHashSetAsync();

        var claimedQuestIds = await _db.UserQuestClaims
            .AsNoTracking()
            .Where(c => c.UserId == userId)
            .Select(c => c.QuestId)
            .ToHashSetAsync();

        var mapped = quests
            .Select(q => MapToResponse(q, completedStepIds, claimedQuestIds.Contains(q.Id)))
            .ToList();

        return new QuestsListResponse
        {
            CoinsBalance = user.CoinsBalance,
            CompletedCount = mapped.Count(q => q.Claimed),
            ActiveCount = mapped.Count(q => !q.Claimed),
            Items = mapped
        };
    }

    public async Task<QuestResponse?> GetFeaturedAsync(Guid userId)
    {
        var list = await GetAllAsync(userId);
        if (list.Items.Count == 0) return null;

        return list.Items.FirstOrDefault(q => q.IsFeatured && !q.Claimed)
            ?? list.Items.FirstOrDefault(q => !q.Claimed)
            ?? list.Items.First();
    }

    public async Task<(bool Success, QuestResponse? Data, string? Error)> CompleteStepAsync(
        Guid userId,
        Guid questId,
        CompleteQuestStepRequest request)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return (false, null, "User university not found.");

        var quest = await _db.Quests
            .AsNoTracking()
            .Include(q => q.Steps.OrderBy(s => s.Order))
            .FirstOrDefaultAsync(q => q.Id == questId && q.UniversityId == universityId.Value && q.IsActive);

        if (quest is null)
            return (false, null, "Quest not found.");

        var alreadyClaimed = await _db.UserQuestClaims
            .AsNoTracking()
            .AnyAsync(c => c.UserId == userId && c.QuestId == questId);

        if (alreadyClaimed)
            return (false, null, "Quest reward has already been claimed.");

        var stepIds = quest.Steps.Select(s => s.Id).ToList();
        var completedStepIds = await _db.UserQuestStepCompletions
            .AsNoTracking()
            .Where(c => c.UserId == userId && stepIds.Contains(c.QuestStepId))
            .Select(c => c.QuestStepId)
            .ToHashSetAsync();

        QuestStep? targetStep;

        if (!string.IsNullOrWhiteSpace(request.QrCode))
        {
            var code = request.QrCode.Trim();
            targetStep = quest.Steps.FirstOrDefault(s =>
                !string.IsNullOrWhiteSpace(s.QrCode) &&
                s.QrCode.Equals(code, StringComparison.OrdinalIgnoreCase));

            if (targetStep is null)
                return (false, null, "Invalid QR code for this quest.");
        }
        else if (request.StepId.HasValue)
        {
            targetStep = quest.Steps.FirstOrDefault(s => s.Id == request.StepId.Value);
            if (targetStep is null)
                return (false, null, "Quest step not found.");
        }
        else
        {
            targetStep = quest.Steps.FirstOrDefault(s => !completedStepIds.Contains(s.Id));
            if (targetStep is null)
                return (false, null, "All steps for this quest are already completed.");
        }

        if (completedStepIds.Contains(targetStep.Id))
            return (false, null, "This step is already completed.");

        _db.UserQuestStepCompletions.Add(new UserQuestStepCompletion
        {
            UserId = userId,
            QuestStepId = targetStep.Id,
            CompletedAt = DateTime.UtcNow
        });

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            return (false, null, "This step is already completed.");
        }

        completedStepIds.Add(targetStep.Id);

        return (true, MapToResponse(quest, completedStepIds, claimed: false), null);
    }

    public async Task<(bool Success, ClaimQuestRewardResponse? Data, string? Error)> ClaimRewardAsync(
        Guid userId,
        Guid questId)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return (false, null, "User university not found.");

        var quest = await _db.Quests
            .AsNoTracking()
            .Include(q => q.Steps.OrderBy(s => s.Order))
            .FirstOrDefaultAsync(q => q.Id == questId && q.UniversityId == universityId.Value && q.IsActive);

        if (quest is null)
            return (false, null, "Quest not found.");

        var alreadyClaimed = await _db.UserQuestClaims
            .AsNoTracking()
            .AnyAsync(c => c.UserId == userId && c.QuestId == questId);

        if (alreadyClaimed)
            return (false, null, "Reward has already been claimed.");

        var stepIds = quest.Steps.Select(s => s.Id).ToList();
        var completedStepIds = await _db.UserQuestStepCompletions
            .AsNoTracking()
            .Where(c => c.UserId == userId && stepIds.Contains(c.QuestStepId))
            .Select(c => c.QuestStepId)
            .ToHashSetAsync();

        if (completedStepIds.Count < quest.Steps.Count)
            return (false, null, "Complete all quest steps before claiming the reward.");

        await using var tx = await _db.Database.BeginTransactionAsync();

        _db.UserQuestClaims.Add(new UserQuestClaim
        {
            UserId = userId,
            QuestId = questId,
            ClaimedAt = DateTime.UtcNow
        });

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            return (false, null, "Reward has already been claimed.");
        }

        var newBalance = await _coinService.AddCoinsAsync(
            userId,
            quest.RewardCoins,
            $"Completed quest: {quest.Title}",
            "Quests");

        await tx.CommitAsync();

        var response = new ClaimQuestRewardResponse
        {
            Quest = MapToResponse(quest, completedStepIds, claimed: true),
            RewardCoins = quest.RewardCoins,
            NewCoinsBalance = newBalance
        };

        return (true, response, null);
    }

    public async Task<(bool Success, QuestResponse? Data, string? Error)> CreateAsync(
        Guid userId,
        CreateQuestRequest request)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return (false, null, "User university not found.");

        if (!Enum.TryParse<QuestCategory>(request.Category, ignoreCase: true, out var category))
            return (false, null, "Invalid quest category.");

        if (!Enum.TryParse<QuestActionType>(request.ActionType, ignoreCase: true, out var actionType))
            return (false, null, "Invalid quest action type.");

        var quest = new Quest
        {
            UniversityId = universityId.Value,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Category = category,
            ActionType = actionType,
            ActionLabel = request.ActionLabel.Trim(),
            RewardCoins = request.RewardCoins,
            DeadlineLabel = request.DeadlineLabel.Trim(),
            LocationLabel = request.LocationLabel.Trim(),
            IsFeatured = request.IsFeatured,
            Steps = request.Steps.Select((s, index) => new QuestStep
            {
                Order = index + 1,
                Label = s.Label.Trim(),
                LocationHint = s.LocationHint.Trim(),
                QrCode = string.IsNullOrWhiteSpace(s.QrCode) ? null : s.QrCode.Trim()
            }).ToList()
        };

        _db.Quests.Add(quest);
        await _db.SaveChangesAsync();

        return (true, MapToResponse(quest, new HashSet<Guid>(), claimed: false), null);
    }

    private async Task<Guid?> GetUserUniversityIdAsync(Guid userId)
    {
        return await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.UniversityId)
            .FirstOrDefaultAsync();
    }

    private static bool IsUniqueViolation(DbUpdateException ex) =>
        ex.InnerException is PostgresException pg &&
        pg.SqlState == PostgresErrorCodes.UniqueViolation;

    private static QuestResponse MapToResponse(Quest quest, HashSet<Guid> completedStepIds, bool claimed)
    {
        var orderedSteps = quest.Steps
            .OrderBy(s => s.Order)
            .Select(s => new QuestStepResponse
            {
                Id = s.Id,
                Order = s.Order,
                Label = s.Label,
                LocationHint = s.LocationHint,
                QrCode = s.QrCode,
                Completed = completedStepIds.Contains(s.Id)
            })
            .ToList();

        return new QuestResponse
        {
            Id = quest.Id,
            Title = quest.Title,
            Description = quest.Description,
            Category = quest.Category.ToString().ToLowerInvariant(),
            ActionType = quest.ActionType.ToString().ToLowerInvariant(),
            ActionLabel = quest.ActionLabel,
            RewardCoins = quest.RewardCoins,
            DeadlineLabel = quest.DeadlineLabel,
            LocationLabel = quest.LocationLabel,
            IsFeatured = quest.IsFeatured,
            Claimed = claimed,
            CompletedSteps = orderedSteps.Count(s => s.Completed),
            TotalSteps = orderedSteps.Count,
            Steps = orderedSteps
        };
    }
}