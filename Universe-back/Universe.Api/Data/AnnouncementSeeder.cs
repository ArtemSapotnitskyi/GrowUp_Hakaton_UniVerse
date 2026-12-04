using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Announcements;

namespace Universe.Api.Data.Seeders;

public static class AnnouncementSeeder
{
    public static async Task SeedAsync(UniverseDbContext db)
    {
        if (await db.Announcements.AnyAsync()) return;

        var polslId = await db.Universities
            .Where(u => u.ShortName == "PolSl")
            .Select(u => u.Id)
            .FirstOrDefaultAsync();

        if (polslId == Guid.Empty) return;

        var now = DateTime.UtcNow;

        var announcements = new List<Announcement>
        {
            new()
            {
                UniversityId = polslId,
                Title = "Wi-Fi upgrade today from 14:00",
                Subtitle = "Expect brief outages across campus",
                Body = "The IT Department is upgrading core access points across campus to improve connection speed in lecture halls and reading zones. Brief 5–10 minute interruptions may occur between 14:00 and 16:30. Eduroam credentials will reconnect automatically once maintenance finishes.",
                Category = AnnouncementCategory.Urgent,
                Department = "IT Department",
                EffectiveTime = "Today · 14:00–16:30",
                Location = "All campus buildings",
                CreatedAt = now.AddMinutes(-15)
            },
            new()
            {
                UniversityId = polslId,
                Title = "Winter exam schedule published",
                Subtitle = "Check dates and retake registration rules",
                Body = "The finalized examination timetable for all undergraduate and graduate faculties is now live in the Schedule tab. Students who need an early slot or retake registration must submit a Deanery application at least 5 business days before the exam date.",
                Category = AnnouncementCategory.Academic,
                Department = "Dean's Office",
                EffectiveTime = "Deadline · 18 Dec",
                Location = "Main Building · Deanery",
                CreatedAt = now.AddHours(-2)
            },
            new()
            {
                UniversityId = polslId,
                Title = "Extended library hours during finals",
                Subtitle = "Quiet Zone A & B open until 23:00",
                Body = "Starting next Monday, the Main Campus Library will stay open until 23:00 on weekdays and 20:00 on weekends. Free coffee refills are available at the Atrium counter with your digital student pass after 18:00.",
                Category = AnnouncementCategory.Services,
                Department = "Main Library",
                EffectiveTime = "Mon–Fri · 08:00–23:00",
                Location = "Main Library · Floors 1–3",
                CreatedAt = now.AddDays(-1)
            },
            new()
            {
                UniversityId = polslId,
                Title = "Campus Innovation Demo Day",
                Subtitle = "Open pitch night and +20 coin check-in",
                Body = "Student teams will present their semester prototypes at the Innovation Lab auditorium. Guests can vote for the Audience Choice award and earn +20 campus coins by checking in at the entrance QR stand.",
                Category = AnnouncementCategory.Campus,
                Department = "Student Council",
                EffectiveTime = "Friday · 17:30",
                Location = "Building BD · Aud. 310",
                CreatedAt = now.AddDays(-2)
            },
            new()
            {
                UniversityId = polslId,
                Title = "Campus shuttle stop moved temporarily",
                Subtitle = "Boarding shifted to East Gate entrance",
                Body = "Due to pavement repairs near Central Square, the morning and evening campus shuttle will depart from the East Gate stop until Friday evening. Departure intervals remain unchanged every 15 minutes.",
                Category = AnnouncementCategory.Services,
                Department = "Campus Operations",
                EffectiveTime = "Until Friday · 20:00",
                Location = "East Gate Bus Bay",
                CreatedAt = now.AddDays(-3)
            }
        };

        db.Announcements.AddRange(announcements);
        await db.SaveChangesAsync();

        // Mark older 3 announcements as already read for the main demo student
        var demoStudentId = await db.Users
            .Where(u => u.Login == "as304512")
            .Select(u => (Guid?)u.Id)
            .FirstOrDefaultAsync();

        if (demoStudentId is not null)
        {
            var olderAnnouncements = announcements.Skip(2);
            db.AnnouncementReads.AddRange(olderAnnouncements.Select(a => new AnnouncementRead
            {
                UserId = demoStudentId.Value,
                AnnouncementId = a.Id,
                ReadAt = a.CreatedAt.AddHours(1)
            }));
            await db.SaveChangesAsync();
        }
    }
}