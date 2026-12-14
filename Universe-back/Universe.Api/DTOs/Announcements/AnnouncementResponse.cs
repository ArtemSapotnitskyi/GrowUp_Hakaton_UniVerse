namespace Universe.Api.DTOs.Announcements;

public class AnnouncementResponse
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public DateTime PublishedAt { get; set; }
    public string? EffectiveTime { get; set; }
    public string? Location { get; set; }
    public bool IsUnread { get; set; }
}

public class AnnouncementsListResponse
{
    public int UnreadCount { get; set; }
    public List<AnnouncementResponse> Items { get; set; } = new();
}