using Universe.Api.Models.Common;

namespace Universe.Api.Models.Quests;

public class QuestStep : BaseEntity
{
    public Guid QuestId { get; set; }
    public Quest Quest { get; set; } = null!;

    public int Order { get; set; }
    public string Label { get; set; } = string.Empty;
    public string LocationHint { get; set; } = string.Empty;
    public string? QrCode { get; set; }

    public ICollection<UserQuestStepCompletion> Completions { get; set; } = new List<UserQuestStepCompletion>();
}