using Universe.Api.Models.Users;

namespace Universe.Api.Models.Quests;

public class UserQuestStepCompletion
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public Guid QuestStepId { get; set; }
    public QuestStep QuestStep { get; set; } = null!;

    public DateTime CompletedAt { get; set; } = DateTime.UtcNow;
}