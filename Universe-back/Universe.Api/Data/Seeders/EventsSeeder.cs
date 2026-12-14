using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Events;

namespace Universe.Api.Data.Seeders;

public static class EventsSeeder
{
    public static async Task SeedAsync(UniverseDbContext db)
    {
        var universityId = await db.Universities.Where(university => university.ShortName == "PolSl")
            .Select(university => (Guid?)university.Id).SingleOrDefaultAsync();
        if (universityId is not Guid id)
            return;

        await using var transaction = await db.Database.BeginTransactionAsync();
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"""SELECT 1 FROM "Universities" WHERE "Id" = {id} FOR NO KEY UPDATE""");
        if (await db.Events.AnyAsync(item => item.UniversityId == id && item.Category == "students"))
            return;

        var tomorrow = DateTime.UtcNow.Date.AddDays(1);
        db.Events.AddRange(
            new Event
            {
                UniversityId = id,
                Category = "students",
                Title = "Student Council General Assembly",
                Description = "Meet the Student Council and discuss upcoming campus projects and student initiatives.",
                Location = "Main Campus Library, Hall 308",
                StartsAt = tomorrow.AddHours(11),
                EndsAt = tomorrow.AddHours(12.5),
                RewardCoins = 20
            },
            new Event
            {
                UniversityId = id,
                Category = "students",
                Title = "Campus Innovation Demo Day",
                Description = "Student teams present their semester projects at the Innovation Lab.",
                Location = "Innovation Lab Auditorium",
                StartsAt = tomorrow.AddDays(2).AddHours(15),
                EndsAt = tomorrow.AddDays(2).AddHours(17),
                RewardCoins = 10
            });
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
    }
}
