namespace Universe.Api.DTOs.Schedule;

public class LessonResponse
{
    public Guid Id { get; set; }
    public string Date { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Lecturer { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public string AccentColor { get; set; } = string.Empty;

    public int RewardCoins { get; set; }
    public double BuildingLatitude { get; set; }
    public double BuildingLongitude { get; set; }
    public int AllowedRadiusMeters { get; set; }

    public bool GeoVerified { get; set; }
    public bool CheckedIn { get; set; }
}

public class VerifyLocationRequest
{
    public double Latitude { get; set; }
    public double Longitude { get; set; }
}

public class VerifyLocationResponse
{
    public bool Verified { get; set; }
    public double DistanceMeters { get; set; }
    public int AllowedRadiusMeters { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? DemoQrCode { get; set; }
}

public class ConfirmCheckInQrRequest
{
    public string QrCode { get; set; } = string.Empty;
}

public class ConfirmCheckInResponse
{
    public Guid LessonId { get; set; }
    public bool CheckedIn { get; set; }
    public int RewardCoins { get; set; }
    public int NewCoinsBalance { get; set; }
}

public class CreateLessonRequest
{
    public string Date { get; set; } = string.Empty; // yyyy-MM-dd
    public string Title { get; set; } = string.Empty;
    public string Type { get; set; } = "Lecture";
    public string Lecturer { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty; // HH:mm
    public string EndTime { get; set; } = string.Empty;   // HH:mm
    public string AccentColor { get; set; } = "#8C1D2C";
    public double BuildingLatitude { get; set; } = 50.2924;
    public double BuildingLongitude { get; set; } = 18.6778;
    public int AllowedRadiusMeters { get; set; } = 150;
    public string CheckInQrCode { get; set; } = string.Empty;
    public int RewardCoins { get; set; } = 10;
}