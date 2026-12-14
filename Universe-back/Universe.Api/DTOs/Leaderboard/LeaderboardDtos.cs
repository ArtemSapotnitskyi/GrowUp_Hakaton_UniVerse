namespace Universe.Api.DTOs.Leaderboard;

public class PublicLeaderboardProfileDto
{
    public string UserName { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = string.Empty;
    public bool IsHidden { get; set; }
}

public class LeaderboardEntryResponse
{
    public int Rank { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = string.Empty;
    public int Coins { get; set; }
    public bool IsCurrentUser { get; set; }
}

public class LeaderboardResponse
{
    public string SeasonLabel { get; set; } = string.Empty;
    public DateTime SeasonEndsAt { get; set; }
    public int TotalParticipants { get; set; }
    public bool HasJoined { get; set; }
    public PublicLeaderboardProfileDto? CurrentUserProfile { get; set; }
    public LeaderboardEntryResponse? CurrentUserEntry { get; set; }
    public List<LeaderboardEntryResponse> TopThree { get; set; } = new();
    public List<LeaderboardEntryResponse> Entries { get; set; } = new();
}

public class LeaderboardPreviewItemDto
{
    public int Rank { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = string.Empty;
    public int Coins { get; set; }
}

public class LeaderboardPreviewResponse
{
    public bool HasJoined { get; set; }
    public int TotalParticipants { get; set; }
    public int LeaderCoins { get; set; }
    public int? CurrentUserRank { get; set; }
    public List<LeaderboardPreviewItemDto> TopThree { get; set; } = new();
}

public class UpsertLeaderboardProfileRequest
{
    public string UserName { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = string.Empty;
}

public class UpdateLeaderboardVisibilityRequest
{
    public bool IsHidden { get; set; }
}