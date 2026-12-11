using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Schedule;

namespace Universe.Api.Data.Seeders;

public static class ScheduleSeeder
{
    public static async Task SeedAsync(UniverseDbContext db)
    {
        if (await db.Lessons.AnyAsync()) return;

        var polslId = await db.Universities
            .Where(u => u.ShortName == "PolSl")
            .Select(u => u.Id)
            .FirstOrDefaultAsync();

        if (polslId == Guid.Empty) return;

        var localNow = GetCampusLocalNow();
        var today = DateOnly.FromDateTime(localNow);

        var diffToMonday = ((int)localNow.DayOfWeek + 6) % 7;
        var monday = today.AddDays(-diffToMonday);
        var nextMonday = monday.AddDays(7);

        // Today's dynamic demo slots (active lesson lasts ~75 min around now for easy testing)
        var nowTime = TimeOnly.FromDateTime(localNow);
        var activeStart = ClampTime(nowTime.AddMinutes(-15), new TimeOnly(8, 0), new TimeOnly(18, 0));
        var activeEnd = ClampTime(activeStart.AddMinutes(90), new TimeOnly(9, 30), new TimeOnly(20, 0));
        var nextStart = ClampTime(activeEnd.AddMinutes(15), new TimeOnly(10, 0), new TimeOnly(20, 30));
        var nextEnd = ClampTime(nextStart.AddMinutes(90), new TimeOnly(11, 30), new TimeOnly(22, 0));
        var thirdStart = ClampTime(nextEnd.AddMinutes(15), new TimeOnly(12, 0), new TimeOnly(22, 15));
        var thirdEnd = ClampTime(thirdStart.AddMinutes(75), new TimeOnly(13, 15), new TimeOnly(23, 30));

        var lessons = new List<Lesson>
        {
            new()
            {
                UniversityId = polslId,
                Date = today,
                Title = "Mathematical Analysis",
                Type = "Lecture",
                Lecturer = "Dr. Alan Reed",
                Location = "Aud. 310, building BD",
                StartTime = activeStart,
                EndTime = activeEnd,
                AccentColor = "#8C1D2C",
                BuildingLatitude = 50.2924,
                BuildingLongitude = 18.6778,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-MATH-310",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = today,
                Title = "Physics Laboratory",
                Type = "Laboratory",
                Lecturer = "Harry Scott",
                Location = "Aud. 320 BB",
                StartTime = nextStart,
                EndTime = nextEnd,
                AccentColor = "#E5B552",
                BuildingLatitude = 50.2931,
                BuildingLongitude = 18.6765,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-PHYS-320",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = today,
                Title = "Biology Laboratory",
                Type = "Laboratory",
                Lecturer = "Harry Scott",
                Location = "Aud. 320 BB",
                StartTime = thirdStart,
                EndTime = thirdEnd,
                AccentColor = "#6FBC4B",
                BuildingLatitude = 50.2931,
                BuildingLongitude = 18.6765,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-BIO-320",
                RewardCoins = 10
            }
        };

        var currentWeekLessons = new List<Lesson>
        {
            new()
            {
                UniversityId = polslId,
                Date = monday,
                Title = "Algorithms & Data Structures",
                Type = "Lecture",
                Lecturer = "Prof. Elena Nowak",
                Location = "Aud. 105, building A",
                StartTime = new TimeOnly(8, 30),
                EndTime = new TimeOnly(10, 0),
                AccentColor = "#003C7D",
                BuildingLatitude = 50.2886,
                BuildingLongitude = 18.6774,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-ALGO-105",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = monday,
                Title = "Physics Laboratory",
                Type = "Laboratory",
                Lecturer = "Harry Scott",
                Location = "Aud. 320 BB",
                StartTime = new TimeOnly(12, 0),
                EndTime = new TimeOnly(13, 30),
                AccentColor = "#E5B552",
                BuildingLatitude = 50.2931,
                BuildingLongitude = 18.6765,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-PHYS-MON",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = monday.AddDays(1),
                Title = "Database Systems",
                Type = "Laboratory",
                Lecturer = "Marek Kowalski",
                Location = "Lab 214, building C",
                StartTime = new TimeOnly(10, 15),
                EndTime = new TimeOnly(11, 45),
                AccentColor = "#6FBC4B",
                BuildingLatitude = 50.2918,
                BuildingLongitude = 18.6790,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-DB-214",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = monday.AddDays(2),
                Title = "Operating Systems",
                Type = "Lecture",
                Lecturer = "Dr. Janusz Zielinski",
                Location = "Aud. 201, building BD",
                StartTime = new TimeOnly(11, 0),
                EndTime = new TimeOnly(12, 30),
                AccentColor = "#8C1D2C",
                BuildingLatitude = 50.2924,
                BuildingLongitude = 18.6778,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-OS-201",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = monday.AddDays(3),
                Title = "Computer Networks",
                Type = "Laboratory",
                Lecturer = "Anna Wisniewska",
                Location = "Lab 118, building B",
                StartTime = new TimeOnly(13, 45),
                EndTime = new TimeOnly(15, 15),
                AccentColor = "#E5B552",
                BuildingLatitude = 50.2920,
                BuildingLongitude = 18.6770,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NET-118",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = monday.AddDays(4),
                Title = "Software Engineering",
                Type = "Seminar",
                Lecturer = "Piotr Kaminski",
                Location = "Aud. 402, building A",
                StartTime = new TimeOnly(9, 45),
                EndTime = new TimeOnly(11, 15),
                AccentColor = "#003C7D",
                BuildingLatitude = 50.2886,
                BuildingLongitude = 18.6774,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-SE-402",
                RewardCoins = 10
            }
        };

        var nextWeekLessons = new List<Lesson>
        {
            // Next Monday
            new()
            {
                UniversityId = polslId,
                Date = nextMonday,
                Title = "Algorithms & Data Structures",
                Type = "Lecture",
                Lecturer = "Prof. Elena Nowak",
                Location = "Aud. 105, building A",
                StartTime = new TimeOnly(8, 30),
                EndTime = new TimeOnly(10, 0),
                AccentColor = "#003C7D",
                BuildingLatitude = 50.2886,
                BuildingLongitude = 18.6774,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-ALGO-105",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = nextMonday,
                Title = "Web & Network Applications",
                Type = "Laboratory",
                Lecturer = "Dr. Rafal Brociek",
                Location = "Lab 304, building BD",
                StartTime = new TimeOnly(10, 15),
                EndTime = new TimeOnly(11, 45),
                AccentColor = "#6FBC4B",
                BuildingLatitude = 50.2924,
                BuildingLongitude = 18.6778,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-WEB-304",
                RewardCoins = 15
            },

            // Next Tuesday
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(1),
                Title = "Database Systems",
                Type = "Lecture",
                Lecturer = "Marek Kowalski",
                Location = "Aud. 210, building C",
                StartTime = new TimeOnly(9, 0),
                EndTime = new TimeOnly(10, 30),
                AccentColor = "#8C1D2C",
                BuildingLatitude = 50.2918,
                BuildingLongitude = 18.6790,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-DB-210",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(1),
                Title = "Discrete Mathematics",
                Type = "Seminar",
                Lecturer = "Dr. Marcin Sobota",
                Location = "Aud. 112, building BD",
                StartTime = new TimeOnly(12, 15),
                EndTime = new TimeOnly(13, 45),
                AccentColor = "#E5B552",
                BuildingLatitude = 50.2924,
                BuildingLongitude = 18.6778,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-DM-112",
                RewardCoins = 10
            },

            // Next Wednesday
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(2),
                Title = "Operating Systems",
                Type = "Laboratory",
                Lecturer = "Dr. Janusz Zielinski",
                Location = "Lab 204, building BD",
                StartTime = new TimeOnly(10, 0),
                EndTime = new TimeOnly(11, 30),
                AccentColor = "#003C7D",
                BuildingLatitude = 50.2924,
                BuildingLongitude = 18.6778,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-OS-204",
                RewardCoins = 15
            },
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(2),
                Title = "Artificial Intelligence",
                Type = "Lecture",
                Lecturer = "Prof. Tomasz Mazur",
                Location = "Aud. 310, building BD",
                StartTime = new TimeOnly(13, 0),
                EndTime = new TimeOnly(14, 30),
                AccentColor = "#8C1D2C",
                BuildingLatitude = 50.2924,
                BuildingLongitude = 18.6778,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-AI-310",
                RewardCoins = 10
            },

            // Next Thursday
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(3),
                Title = "Computer Networks",
                Type = "Laboratory",
                Lecturer = "Anna Wisniewska",
                Location = "Lab 118, building B",
                StartTime = new TimeOnly(11, 15),
                EndTime = new TimeOnly(12, 45),
                AccentColor = "#E5B552",
                BuildingLatitude = 50.2920,
                BuildingLongitude = 18.6770,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-NET-118",
                RewardCoins = 15
            },
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(3),
                Title = "Mobile App Development",
                Type = "Laboratory",
                Lecturer = "Kamil Lewandowski",
                Location = "Lab 308, building A",
                StartTime = new TimeOnly(14, 0),
                EndTime = new TimeOnly(15, 30),
                AccentColor = "#6FBC4B",
                BuildingLatitude = 50.2886,
                BuildingLongitude = 18.6774,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-MOB-308",
                RewardCoins = 15
            },

            // Next Friday
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(4),
                Title = "Software Engineering",
                Type = "Seminar",
                Lecturer = "Piotr Kaminski",
                Location = "Aud. 402, building A",
                StartTime = new TimeOnly(9, 45),
                EndTime = new TimeOnly(11, 15),
                AccentColor = "#003C7D",
                BuildingLatitude = 50.2886,
                BuildingLongitude = 18.6774,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-SE-402",
                RewardCoins = 10
            },
            new()
            {
                UniversityId = polslId,
                Date = nextMonday.AddDays(4),
                Title = "Cloud & Distributed Systems",
                Type = "Lecture",
                Lecturer = "Dr. Katarzyna Wojcik",
                Location = "Aud. 320 BB",
                StartTime = new TimeOnly(12, 0),
                EndTime = new TimeOnly(13, 30),
                AccentColor = "#8C1D2C",
                BuildingLatitude = 50.2931,
                BuildingLongitude = 18.6765,
                AllowedRadiusMeters = 150,
                CheckInQrCode = "UNIVERSE-CLASS-NEXT-CLD-320",
                RewardCoins = 10
            }
        };

        lessons.AddRange(currentWeekLessons.Where(l => l.Date != today));
        lessons.AddRange(nextWeekLessons);

        db.Lessons.AddRange(lessons);
        await db.SaveChangesAsync();
    }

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

    private static TimeOnly ClampTime(TimeOnly value, TimeOnly min, TimeOnly max)
    {
        if (value < min) return min;
        if (value > max) return max;
        return new TimeOnly(value.Hour, value.Minute);
    }
}