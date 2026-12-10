using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Leaderboard;

namespace Universe.Api.Data.Seeders;

public static class LeaderboardSeeder
{
    private static readonly (string UserName, string AvatarUrl)[] DefaultProfiles =
    [
        ("night_owl", "preset:owl"),
        ("pixel_fox", "preset:fox"),
        ("coffee_cat", "preset:cat"),
        ("luna_dev", "preset:alien"),
        ("koda_polsl", "preset:planet"),
        ("zoe_spark", "preset:spark"),
        ("theo_math", "preset:bear"),
        ("juno_lab", "preset:ghost")
    ];

    public static async Task SeedAsync(UniverseDbContext db)
    {
        if (await db.LeaderboardProfiles.AnyAsync()) return;

        var polslId = await db.Universities
            .Where(u => u.ShortName == "PolSl")
            .Select(u => u.Id)
            .FirstOrDefaultAsync();

        if (polslId == Guid.Empty) return;

        // Keep demo student (as304512) unjoined so the Join modal flow can be tested
        var otherStudents = await db.Users
            .Where(u => u.UniversityId == polslId && u.Login != "as304512")
            .OrderByDescending(u => u.CoinsBalance)
            .Take(DefaultProfiles.Length)
            .ToListAsync();

        if (otherStudents.Count == 0) return;

        var profiles = otherStudents.Select((student, index) =>
        {
            var (userName, avatarUrl) = DefaultProfiles[index];
            return new LeaderboardProfile
            {
                UserId = student.Id,
                UniversityId = polslId,
                UserName = userName,
                NormalizedUserName = userName.ToUpperInvariant(),
                AvatarUrl = avatarUrl,
                IsHidden = false
            };
        }).ToList();

        db.LeaderboardProfiles.AddRange(profiles);
        await db.SaveChangesAsync();
    }
}