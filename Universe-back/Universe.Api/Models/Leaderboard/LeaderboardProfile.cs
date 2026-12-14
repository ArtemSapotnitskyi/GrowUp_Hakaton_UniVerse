using Universe.Api.Models.Common;
using Universe.Api.Models.Universities;
using Universe.Api.Models.Users;

namespace Universe.Api.Models.Leaderboard;

public class LeaderboardProfile : BaseEntity
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public Guid UniversityId { get; set; }
    public University University { get; set; } = null!;

    public string UserName { get; set; } = string.Empty;
    public string NormalizedUserName { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = "preset:cat";
    public bool IsHidden { get; set; }
}