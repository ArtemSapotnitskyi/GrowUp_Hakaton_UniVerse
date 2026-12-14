using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Quests;

namespace Universe.Api.Data.Seeders;

public static class QuestSeeder
{
    public static async Task SeedAsync(UniverseDbContext db)
    {
        if (await db.Quests.AnyAsync()) return;

        var polslId = await db.Universities
            .Where(u => u.ShortName == "PolSl")
            .Select(u => u.Id)
            .FirstOrDefaultAsync();

        if (polslId == Guid.Empty) return;

        var libraryQuest = new Quest
        {
            UniversityId = polslId,
            Title = "Library Book Hunt",
            Description = "Find 3 marked books in the Main Library and scan their QR stickers.",
            Category = QuestCategory.Library,
            ActionType = QuestActionType.Qr,
            ActionLabel = "Scan QR",
            RewardCoins = 40,
            DeadlineLabel = "Ends Sunday",
            LocationLabel = "Main Library",
            IsFeatured = true,
            SortOrder = 1,
            Steps = new List<QuestStep>
            {
                new()
                {
                    Order = 1,
                    Label = "Marked book #1",
                    LocationHint = "Floor 1 · Quiet Reading Zone A",
                    QrCode = "UNIVERSE-LIB-01"
                },
                new()
                {
                    Order = 2,
                    Label = "Marked book #2",
                    LocationHint = "Floor 2 · Computer Science Shelf",
                    QrCode = "UNIVERSE-LIB-02"
                },
                new()
                {
                    Order = 3,
                    Label = "Marked book #3",
                    LocationHint = "Floor 3 · Periodicals Atrium",
                    QrCode = "UNIVERSE-LIB-03"
                }
            }
        };

        var coffeeQuest = new Quest
        {
            UniversityId = polslId,
            Title = "Campus Coffee Check-in",
            Description = "Grab a morning coffee and scan the counter QR stand at Campus Coffee Bar.",
            Category = QuestCategory.Campus,
            ActionType = QuestActionType.Qr,
            ActionLabel = "Scan QR",
            RewardCoins = 25,
            DeadlineLabel = "Daily quest",
            LocationLabel = "Campus Coffee Bar",
            IsFeatured = false,
            SortOrder = 2,
            Steps = new List<QuestStep>
            {
                new()
                {
                    Order = 1,
                    Label = "Scan counter QR stand",
                    LocationHint = "Main Hall · Ground Floor",
                    QrCode = "UNIVERSE-CAFE-01"
                }
            }
        };

        var lectureQuest = new Quest
        {
            UniversityId = polslId,
            Title = "Early Bird Attendance",
            Description = "Check in to 2 lectures before 10:00 AM this week.",
            Category = QuestCategory.Academic,
            ActionType = QuestActionType.CheckIn,
            ActionLabel = "Check in",
            RewardCoins = 35,
            DeadlineLabel = "This week",
            LocationLabel = "Building AEI",
            IsFeatured = false,
            SortOrder = 3,
            Steps = new List<QuestStep>
            {
                new()
                {
                    Order = 1,
                    Label = "First morning check-in",
                    LocationHint = "Any lecture hall before 10:00"
                },
                new()
                {
                    Order = 2,
                    Label = "Second morning check-in",
                    LocationHint = "Any lecture hall before 10:00"
                }
            }
        };

        var labQuest = new Quest
        {
            UniversityId = polslId,
            Title = "Innovation Lab Tour",
            Description = "Visit both robotics and prototyping zones and scan the station tags.",
            Category = QuestCategory.Social,
            ActionType = QuestActionType.Qr,
            ActionLabel = "Scan QR",
            RewardCoins = 50,
            DeadlineLabel = "Ends Friday",
            LocationLabel = "Building BD · Innovation Lab",
            IsFeatured = false,
            SortOrder = 4,
            Steps = new List<QuestStep>
            {
                new()
                {
                    Order = 1,
                    Label = "Robotics corner QR",
                    LocationHint = "Building BD · Room 304",
                    QrCode = "UNIVERSE-LAB-01"
                },
                new()
                {
                    Order = 2,
                    Label = "3D Prototyping stand QR",
                    LocationHint = "Building BD · Room 310",
                    QrCode = "UNIVERSE-LAB-02"
                }
            }
        };

        db.Quests.AddRange(libraryQuest, coffeeQuest, lectureQuest, labQuest);
        await db.SaveChangesAsync();

        // Pre-complete 1/3 step of Library Book Hunt for the demo student so progress bar is visible immediately
        var demoStudentId = await db.Users
            .Where(u => u.Login == "as304512")
            .Select(u => (Guid?)u.Id)
            .FirstOrDefaultAsync();

        if (demoStudentId is not null)
        {
            var firstStep = libraryQuest.Steps.First(s => s.Order == 1);
            db.UserQuestStepCompletions.Add(new UserQuestStepCompletion
            {
                UserId = demoStudentId.Value,
                QuestStepId = firstStep.Id,
                CompletedAt = DateTime.UtcNow.AddHours(-3)
            });
            await db.SaveChangesAsync();
        }
    }
}