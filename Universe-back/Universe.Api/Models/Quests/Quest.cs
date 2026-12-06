using Universe.Api.Models.Common;
using Universe.Api.Models.Universities;

namespace Universe.Api.Models.Quests;

public class Quest : BaseEntity
{
    public Guid UniversityId { get; set; }
    public University University { get; set; } = null!;

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public QuestCategory Category { get; set; } = QuestCategory.Campus;
    public QuestActionType ActionType { get; set; } = QuestActionType.Qr;
    public string ActionLabel { get; set; } = "Scan QR";

    public int RewardCoins { get; set; }
    public string DeadlineLabel { get; set; } = "This week";
    public string LocationLabel { get; set; } = string.Empty;

    public bool IsFeatured { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }

    public ICollection<QuestStep> Steps { get; set; } = new List<QuestStep>();
    public ICollection<UserQuestClaim> Claims { get; set; } = new List<UserQuestClaim>();
}