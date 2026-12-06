namespace Universe.Api.DTOs.Quests;

public class CompleteQuestStepRequest
{
    public Guid? StepId { get; set; }
    public string? QrCode { get; set; }
}

public class CreateQuestStepRequest
{
    public string Label { get; set; } = string.Empty;
    public string LocationHint { get; set; } = string.Empty;
    public string? QrCode { get; set; }
}

public class CreateQuestRequest
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = "campus";
    public string ActionType { get; set; } = "qr";
    public string ActionLabel { get; set; } = "Scan QR";
    public int RewardCoins { get; set; } = 25;
    public string DeadlineLabel { get; set; } = "This week";
    public string LocationLabel { get; set; } = string.Empty;
    public bool IsFeatured { get; set; }
    public List<CreateQuestStepRequest> Steps { get; set; } = new();
}