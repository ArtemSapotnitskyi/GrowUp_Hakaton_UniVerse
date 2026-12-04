using Universe.Api.Models.Users;

namespace Universe.Api.Models.Announcements;

public class AnnouncementRead
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public Guid AnnouncementId { get; set; }
    public Announcement Announcement { get; set; } = null!;

    public DateTime ReadAt { get; set; } = DateTime.UtcNow;
}