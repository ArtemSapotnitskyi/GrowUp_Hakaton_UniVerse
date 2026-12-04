namespace Universe.Api.DTOs.Announcements;

public class CreateAnnouncementRequest
{
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string Category { get; set; } = "campus";
    public string Department { get; set; } = string.Empty;
    public string? EffectiveTime { get; set; }
    public string? Location { get; set; }
}