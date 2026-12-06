using Universe.Api.Models.Users;

namespace Universe.Api.Models.Quests;

public class UserQuestClaim
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public Guid QuestId { get; set; }
    public Quest Quest { get; set; } = null!;

    public DateTime ClaimedAt { get; set; } = DateTime.UtcNow;
}