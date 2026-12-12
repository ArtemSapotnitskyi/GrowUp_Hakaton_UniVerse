using Universe.Api.Data.Seeders;

namespace Universe.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(UniverseDbContext db)
    {
        await UniversitySeeder.SeedAsync(db);
        await UserSeeder.SeedAsync(db);
        await AnnouncementSeeder.SeedAsync(db);
        await QuestSeeder.SeedAsync(db);
        await ScheduleSeeder.SeedAsync(db);
        await LeaderboardSeeder.SeedAsync(db);
        await EventsSeeder.SeedAsync(db);
    }
}