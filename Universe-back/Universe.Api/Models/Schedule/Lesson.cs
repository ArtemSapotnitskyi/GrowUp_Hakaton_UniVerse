using Universe.Api.Models.Universities;
using Universe.Api.Models.Common;

namespace Universe.Api.Models.Schedule;

public class Lesson : BaseEntity
{
    public Guid UniversityId { get; set; }
    public University University { get; set; } = null!;
    public DateOnly Date { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Type { get; set; } = "Lecture";
    public string Lecturer { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public string AccentColor { get; set; } = "#8C1D2C";

    //Two step Check-In
    public double BuildingLatitude { get; set; }
    public double BuildingLongitude { get; set; }
    public int AllowedRadiusMeters { get; set; } = 150;
    public string CheckInQrCode { get; set; } = string.Empty;
    public int RewardCoins { get; set; } = 10;

    public ICollection<LessonCheckIn> CheckIns { get; set; } = new List<LessonCheckIn>();
}