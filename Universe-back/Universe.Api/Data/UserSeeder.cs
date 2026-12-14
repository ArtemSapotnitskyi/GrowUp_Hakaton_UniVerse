using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Common;
using Universe.Api.Models.Users;

namespace Universe.Api.Data.Seeders;

public static class UserSeeder
{
    public static async Task SeedAsync(UniverseDbContext db)
    {
        if (await db.Users.AnyAsync()) return;

        var polslId = await db.Universities
            .Where(u => u.ShortName == "PolSl")
            .Select(u => u.Id)
            .FirstOrDefaultAsync();

        if (polslId == Guid.Empty) polslId = UniversitySeeder.PolslId;

        var defaultHash = BCrypt.Net.BCrypt.HashPassword("usos123");

        var users = new List<User>
        {
            new()
            {
                Login = "as304512",
                Email = "as304512@student.polsl.pl",
                PasswordHash = defaultHash,
                FullName = "Artem Sapotnitskyi",
                Nickname = "artem_dev",
                Role = UserRole.Student,
                UniversityId = polslId,
                Faculty = "Automatic Control, Electronics and Computer Science",
                GroupCode = "INF-2026-A",
                StudyYear = 2,
                CoinsBalance = 233,
                TotalCoinsEarned = 233,
                IsLeaderboardJoined = false
            },
            new()
            {
                Login = "jkowalski",
                Email = "jan.kowalski@polsl.pl",
                PasswordHash = defaultHash,
                FullName = "dr Jan Kowalski",
                Nickname = "prof_kowalski",
                Role = UserRole.Teacher,
                UniversityId = polslId,
                Faculty = "Automatic Control, Electronics and Computer Science"
            },
            new()
            {
                Login = "admin",
                Email = "admin@universe.app",
                PasswordHash = defaultHash,
                FullName = "UniVerse Admin",
                Nickname = "universe_admin",
                Role = UserRole.Admin,
                UniversityId = polslId
            },
            new()
            {
                Login = "coffee_partner",
                Email = "hello@campuscafe.pl",
                PasswordHash = defaultHash,
                FullName = "Campus Coffee Bar",
                Nickname = "campus_coffee",
                Role = UserRole.Partner,
                UniversityId = polslId
            }
        };

        db.Users.AddRange(users);
        await db.SaveChangesAsync();
    }
}