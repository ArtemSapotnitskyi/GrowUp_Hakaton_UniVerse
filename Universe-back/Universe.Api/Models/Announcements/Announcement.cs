using Universe.Api.Models.Common;
using Universe.Api.Models.Universities;

namespace Universe.Api.Models.Announcements;

public class Announcement : BaseEntity
{
    public Guid UniversityId { get; set; }
    public University University { get; set; } = null!;

    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public AnnouncementCategory Category { get; set; } = AnnouncementCategory.Campus;
    public string Department { get; set; } = string.Empty;

    public string? EffectiveTime { get; set; }
    public string? Location { get; set; }

    public ICollection<AnnouncementRead> Reads { get; set; } = new List<AnnouncementRead>();

}