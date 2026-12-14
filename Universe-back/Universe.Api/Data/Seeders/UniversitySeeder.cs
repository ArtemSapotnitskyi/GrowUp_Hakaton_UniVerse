using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Universities;

namespace Universe.Api.Data.Seeders;

public static class UniversitySeeder
{
    public static readonly Guid PolslId = Guid.Parse("11111111-1111-1111-1111-111111111111");

    public static async Task SeedAsync(UniverseDbContext db)
    {
        if (await db.Universities.AnyAsync()) return;

        var universities = new List<University>
        {
            new()
            {
                Id = PolslId,
                Name = "Silesian University of Technology",
                ShortName = "PolSl",
                Cities = "Katowice, Gliwice",
                Country = "Poland",
                AuthSystemName = "USOS",
                EmailDomain = "student.polsl.pl"
            },
            new()
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                Name = "University of Warsaw",
                ShortName = "UW",
                Cities = "Warsaw",
                Country = "Poland",
                AuthSystemName = "USOS",
                EmailDomain = "student.uw.edu.pl"
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                Name = "University of Wrocław",
                ShortName = "UWr",
                Cities = "Wrocław",
                Country = "Poland",
                AuthSystemName = "USOS",
                EmailDomain = "uwr.edu.pl"
            },
            new()
            {
                Id = Guid.Parse("44444444-4444-4444-4444-444444444444"),
                Name = "University of Lodz",
                ShortName = "UŁ",
                Cities = "Łódź, Tomaszów Mazowiecki",
                Country = "Poland",
                AuthSystemName = "USOS",
                EmailDomain = "edu.uni.lodz.pl"
            },
            new()
            {
                Id = Guid.Parse("55555555-5555-5555-5555-555555555555"),
                Name = "Jagiellonian University",
                ShortName = "UJ",
                Cities = "Kraków",
                Country = "Poland",
                AuthSystemName = "USOS",
                EmailDomain = "student.uj.edu.pl"
            }
        };

        db.Universities.AddRange(universities);
        await db.SaveChangesAsync();
    }
}