namespace Universe.Api.DTOs.Quests;

public class QuestStepResponse
{
    public Guid Id { get; set; }
    public int Order { get; set; }
    public string Label { get; set; } = string.Empty;
    public string LocationHint { get; set; } = string.Empty;
    public string? QrCode { get; set; }
    public bool Completed { get; set; }
}

public class QuestResponse
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string ActionType { get; set; } = string.Empty;
    public string ActionLabel { get; set; } = string.Empty;
    public int RewardCoins { get; set; }
    public string DeadlineLabel { get; set; } = string.Empty;
    public string LocationLabel { get; set; } = string.Empty;
    public bool IsFeatured { get; set; }
    public bool Claimed { get; set; }
    public int CompletedSteps { get; set; }
    public int TotalSteps { get; set; }
    public List<QuestStepResponse> Steps { get; set; } = new();
}

public class QuestsListResponse
{
    public int CoinsBalance { get; set; }
    public int ActiveCount { get; set; }
    public int CompletedCount { get; set; }
    public List<QuestResponse> Items { get; set; } = new();
}

public class ClaimQuestRewardResponse
{
    public QuestResponse Quest { get; set; } = null!;
    public int RewardCoins { get; set; }
    public int NewCoinsBalance { get; set; }
}