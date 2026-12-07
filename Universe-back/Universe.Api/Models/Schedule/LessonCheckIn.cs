using Universe.Api.Models.Users;

namespace Universe.Api.Models.Schedule;

public class LessonCheckIn
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public Guid LessonId { get; set; }
    public Lesson Lesson { get; set; } = null!;

    public DateTime GeoVerifiedAt { get; set; } = DateTime.UtcNow;
    public double VerifiedLatitude { get; set; }
    public double VerifiedLongitude { get; set; }
    public double DistanceMeters { get; set; }

    public DateTime? CompletedAt { get; set; }
    public int CoinsAwarded { get; set; }
}