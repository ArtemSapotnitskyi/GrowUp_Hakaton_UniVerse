using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Universe.Api.Data;
using Universe.Api.DTOs.Schedule;
using Universe.Api.Models.Schedule;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Services;

public class ScheduleService : IScheduleService
{
    private const int GeoVerificationTtlMinutes = 10;
    private const int EarlyCheckInWindowMinutes = 15;

    private readonly UniverseDbContext _db;
    private readonly ICoinService _coinService;

    public ScheduleService(UniverseDbContext db, ICoinService coinService)
    {
        _db = db;
        _coinService = coinService;
    }

    public async Task<List<LessonResponse>> GetLessonsAsync(Guid userId, DateOnly? from = null, DateOnly? to = null)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return new List<LessonResponse>();

        var query = _db.Lessons
            .AsNoTracking()
            .Where(l => l.UniversityId == universityId.Value);

        if (from.HasValue)
            query = query.Where(l => l.Date >= from.Value);

        if (to.HasValue)
            query = query.Where(l => l.Date <= to.Value);

        var lessons = await query
            .OrderBy(l => l.Date)
            .ThenBy(l => l.StartTime)
            .ToListAsync();

        var lessonIds = lessons.Select(l => l.Id).ToList();
        var checkIns = await _db.LessonCheckIns
            .AsNoTracking()
            .Where(c => c.UserId == userId && lessonIds.Contains(c.LessonId))
            .ToDictionaryAsync(c => c.LessonId);

        var nowUtc = DateTime.UtcNow;

        return lessons.Select(l =>
        {
            checkIns.TryGetValue(l.Id, out var checkIn);
            return MapToResponse(l, checkIn, nowUtc);
        }).ToList();
    }

    public async Task<(bool Success, VerifyLocationResponse Data)> VerifyLocationAsync(
        Guid userId,
        Guid lessonId,
        VerifyLocationRequest request)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
        {
            return (false, new VerifyLocationResponse
            {
                Verified = false,
                Message = "User university not found."
            });
        }

        var lesson = await _db.Lessons
            .AsNoTracking()
            .FirstOrDefaultAsync(l => l.Id == lessonId && l.UniversityId == universityId.Value);

        if (lesson is null)
        {
            return (false, new VerifyLocationResponse
            {
                Verified = false,
                Message = "Lesson not found."
            });
        }

        var existingCheckIn = await _db.LessonCheckIns
            .FirstOrDefaultAsync(c => c.UserId == userId && c.LessonId == lessonId);

        if (existingCheckIn?.CompletedAt is not null)
        {
            return (false, new VerifyLocationResponse
            {
                Verified = false,
                AllowedRadiusMeters = lesson.AllowedRadiusMeters,
                Message = "You have already checked in to this lesson."
            });
        }

        if (!IsWithinCheckInWindow(lesson))
        {
            return (false, new VerifyLocationResponse
            {
                Verified = false,
                AllowedRadiusMeters = lesson.AllowedRadiusMeters,
                Message = "Check-in is only available during the lesson (or 15 min before start)."
            });
        }

        var distanceMeters = Math.Round(
            CalculateDistanceMeters(
                request.Latitude,
                request.Longitude,
                lesson.BuildingLatitude,
                lesson.BuildingLongitude),
            1);

        if (distanceMeters > lesson.AllowedRadiusMeters)
        {
            return (false, new VerifyLocationResponse
            {
                Verified = false,
                DistanceMeters = distanceMeters,
                AllowedRadiusMeters = lesson.AllowedRadiusMeters,
                Message = $"You are {Math.Round(distanceMeters)}m away from {lesson.Location}. Move within {lesson.AllowedRadiusMeters}m of the building."
            });
        }

        var nowUtc = DateTime.UtcNow;

        if (existingCheckIn is null)
        {
            _db.LessonCheckIns.Add(new LessonCheckIn
            {
                UserId = userId,
                LessonId = lessonId,
                GeoVerifiedAt = nowUtc,
                VerifiedLatitude = request.Latitude,
                VerifiedLongitude = request.Longitude,
                DistanceMeters = distanceMeters
            });

            try
            {
                await _db.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (IsUniqueViolation(ex))
            {
                _db.ChangeTracker.Clear();

                var updated = await _db.LessonCheckIns
                    .Where(c => c.UserId == userId && c.LessonId == lessonId && c.CompletedAt == null)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(c => c.GeoVerifiedAt, nowUtc)
                        .SetProperty(c => c.VerifiedLatitude, request.Latitude)
                        .SetProperty(c => c.VerifiedLongitude, request.Longitude)
                        .SetProperty(c => c.DistanceMeters, distanceMeters));

                if (updated == 0)
                {
                    return (false, new VerifyLocationResponse
                    {
                        Verified = false,
                        AllowedRadiusMeters = lesson.AllowedRadiusMeters,
                        Message = "You have already checked in to this lesson."
                    });
                }
            }
        }
        else
        {
            existingCheckIn.GeoVerifiedAt = nowUtc;
            existingCheckIn.VerifiedLatitude = request.Latitude;
            existingCheckIn.VerifiedLongitude = request.Longitude;
            existingCheckIn.DistanceMeters = distanceMeters;
            await _db.SaveChangesAsync();
        }

        return (true, new VerifyLocationResponse
        {
            Verified = true,
            DistanceMeters = distanceMeters,
            AllowedRadiusMeters = lesson.AllowedRadiusMeters,
            ExpiresAt = nowUtc.AddMinutes(GeoVerificationTtlMinutes),
            Message = "Location verified. Now scan the classroom QR code.",
            DemoQrCode = lesson.CheckInQrCode
        });
    }

    public async Task<(bool Success, ConfirmCheckInResponse? Data, string? Error)> ConfirmQrCheckInAsync(
        Guid userId,
        Guid lessonId,
        ConfirmCheckInQrRequest request)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return (false, null, "User university not found.");

        var lesson = await _db.Lessons
            .AsNoTracking()
            .FirstOrDefaultAsync(l => l.Id == lessonId && l.UniversityId == universityId.Value);

        if (lesson is null)
            return (false, null, "Lesson not found.");

        var checkIn = await _db.LessonCheckIns
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.UserId == userId && c.LessonId == lessonId);

        if (checkIn is null)
            return (false, null, "Verify your building location before scanning the QR code.");

        if (checkIn.CompletedAt is not null)
            return (false, null, "You have already checked in to this lesson.");

        var nowUtc = DateTime.UtcNow;
        if ((nowUtc - checkIn.GeoVerifiedAt).TotalMinutes > GeoVerificationTtlMinutes)
            return (false, null, "Location verification expired. Please verify your location again.");

        if (!IsWithinCheckInWindow(lesson))
            return (false, null, "This lesson has already ended.");

        var providedCode = request.QrCode.Trim();
        if (!lesson.CheckInQrCode.Equals(providedCode, StringComparison.OrdinalIgnoreCase))
            return (false, null, "Invalid classroom QR code for this lesson.");

        await using var tx = await _db.Database.BeginTransactionAsync();

        var updatedRows = await _db.LessonCheckIns
            .Where(c => c.UserId == userId && c.LessonId == lessonId && c.CompletedAt == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(c => c.CompletedAt, nowUtc)
                .SetProperty(c => c.CoinsAwarded, lesson.RewardCoins));

        if (updatedRows == 0)
            return (false, null, "You have already checked in to this lesson.");

        var newBalance = await _coinService.AddCoinsAsync(
            userId,
            lesson.RewardCoins,
            $"Lesson check-in: {lesson.Title}",
            "Schedule");

        await tx.CommitAsync();

        return (true, new ConfirmCheckInResponse
        {
            LessonId = lesson.Id,
            CheckedIn = true,
            RewardCoins = lesson.RewardCoins,
            NewCoinsBalance = newBalance
        }, null);
    }

    public async Task<(bool Success, LessonResponse? Data, string? Error)> CreateAsync(
        Guid userId,
        CreateLessonRequest request)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return (false, null, "User university not found.");

        var date = DateOnly.ParseExact(request.Date, "yyyy-MM-dd", CultureInfo.InvariantCulture);
        var startTime = TimeOnly.ParseExact(request.StartTime, "HH:mm", CultureInfo.InvariantCulture);
        var endTime = TimeOnly.ParseExact(request.EndTime, "HH:mm", CultureInfo.InvariantCulture);

        var lesson = new Lesson
        {
            UniversityId = universityId.Value,
            Date = date,
            Title = request.Title.Trim(),
            Type = request.Type.Trim(),
            Lecturer = request.Lecturer.Trim(),
            Location = request.Location.Trim(),
            StartTime = startTime,
            EndTime = endTime,
            AccentColor = request.AccentColor.Trim(),
            BuildingLatitude = request.BuildingLatitude,
            BuildingLongitude = request.BuildingLongitude,
            AllowedRadiusMeters = request.AllowedRadiusMeters,
            CheckInQrCode = request.CheckInQrCode.Trim(),
            RewardCoins = request.RewardCoins
        };

        _db.Lessons.Add(lesson);
        await _db.SaveChangesAsync();

        return (true, MapToResponse(lesson, null, DateTime.UtcNow), null);
    }

    private async Task<Guid?> GetUserUniversityIdAsync(Guid userId)
    {
        return await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.UniversityId)
            .FirstOrDefaultAsync();
    }

    private static bool IsUniqueViolation(DbUpdateException ex) =>
        ex.InnerException is PostgresException pg &&
        pg.SqlState == PostgresErrorCodes.UniqueViolation;

    private static DateTime GetCampusLocalNow()
    {
        foreach (var tzId in new[] { "Europe/Warsaw", "Central European Standard Time" })
        {
            try
            {
                var tz = TimeZoneInfo.FindSystemTimeZoneById(tzId);
                return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, tz);
            }
            catch (TimeZoneNotFoundException)
            {
            }
        }

        return DateTime.Now;
    }

    private static bool IsWithinCheckInWindow(Lesson lesson)
    {
        var localNow = GetCampusLocalNow();
        var lessonStart = lesson.Date.ToDateTime(lesson.StartTime);
        var lessonEnd = lesson.Date.ToDateTime(lesson.EndTime);

        return localNow >= lessonStart.AddMinutes(-EarlyCheckInWindowMinutes) && localNow <= lessonEnd;
    }

    private static double CalculateDistanceMeters(double lat1, double lon1, double lat2, double lon2)
    {
        const double earthRadiusMeters = 6371000;
        var dLat = DegreesToRadians(lat2 - lat1);
        var dLon = DegreesToRadians(lon2 - lon1);

        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(DegreesToRadians(lat1)) * Math.Cos(DegreesToRadians(lat2)) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);

        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        return earthRadiusMeters * c;
    }

    private static double DegreesToRadians(double degrees) => degrees * Math.PI / 180.0;

    private static LessonResponse MapToResponse(Lesson lesson, LessonCheckIn? checkIn, DateTime nowUtc)
    {
        var checkedIn = checkIn?.CompletedAt is not null;
        var geoVerified = checkedIn ||
            (checkIn is not null && (nowUtc - checkIn.GeoVerifiedAt).TotalMinutes <= GeoVerificationTtlMinutes);

        return new LessonResponse
        {
            Id = lesson.Id,
            Date = lesson.Date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            Title = lesson.Title,
            Type = lesson.Type,
            Lecturer = lesson.Lecturer,
            Location = lesson.Location,
            StartTime = lesson.StartTime.ToString("HH:mm", CultureInfo.InvariantCulture),
            EndTime = lesson.EndTime.ToString("HH:mm", CultureInfo.InvariantCulture),
            AccentColor = lesson.AccentColor,
            RewardCoins = lesson.RewardCoins,
            BuildingLatitude = lesson.BuildingLatitude,
            BuildingLongitude = lesson.BuildingLongitude,
            AllowedRadiusMeters = lesson.AllowedRadiusMeters,
            GeoVerified = geoVerified,
            CheckedIn = checkedIn
        };
    }
}