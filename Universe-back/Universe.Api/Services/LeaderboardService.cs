using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Universe.Api.Data;
using Universe.Api.DTOs.Leaderboard;
using Universe.Api.Models.Leaderboard;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Services;

public class LeaderboardService : ILeaderboardService
{
    private readonly UniverseDbContext _db;

    public LeaderboardService(UniverseDbContext db)
    {
        _db = db;
    }

    public async Task<LeaderboardResponse> GetLeaderboardAsync(Guid userId, int limit = 50)
    {
        var safeLimit = Math.Clamp(limit, 1, 100);
        var (seasonLabel, seasonEndsAt) = GetCurrentSeasonWindow();

        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
        {
            return new LeaderboardResponse
            {
                SeasonLabel = seasonLabel,
                SeasonEndsAt = seasonEndsAt
            };
        }

        var currentProfile = await _db.LeaderboardProfiles
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.UserId == userId);

        var rankedRows = await _db.LeaderboardProfiles
            .AsNoTracking()
            .Where(p => p.UniversityId == universityId.Value && !p.IsHidden)
            .OrderByDescending(p => p.User.CoinsBalance)
            .ThenBy(p => p.CreatedAt)
            .Select(p => new
            {
                p.UserId,
                p.UserName,
                p.AvatarUrl,
                Coins = p.User.CoinsBalance
            })
            .ToListAsync();

        var allEntries = rankedRows
            .Select((row, index) => new LeaderboardEntryResponse
            {
                Rank = index + 1,
                UserId = row.UserId,
                UserName = row.UserName,
                AvatarUrl = row.AvatarUrl,
                Coins = row.Coins,
                IsCurrentUser = row.UserId == userId
            })
            .ToList();

        var currentUserEntry = allEntries.FirstOrDefault(e => e.IsCurrentUser);

        return new LeaderboardResponse
        {
            SeasonLabel = seasonLabel,
            SeasonEndsAt = seasonEndsAt,
            TotalParticipants = allEntries.Count,
            HasJoined = currentProfile is not null,
            CurrentUserProfile = currentProfile is null ? null : MapProfile(currentProfile),
            CurrentUserEntry = currentUserEntry,
            TopThree = allEntries.Take(3).ToList(),
            Entries = allEntries.Take(safeLimit).ToList()
        };
    }

    public async Task<LeaderboardPreviewResponse> GetPreviewAsync(Guid userId)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return new LeaderboardPreviewResponse();

        var hasJoined = await _db.LeaderboardProfiles
            .AsNoTracking()
            .AnyAsync(p => p.UserId == userId);

        var rankedRows = await _db.LeaderboardProfiles
            .AsNoTracking()
            .Where(p => p.UniversityId == universityId.Value && !p.IsHidden)
            .OrderByDescending(p => p.User.CoinsBalance)
            .ThenBy(p => p.CreatedAt)
            .Select(p => new
            {
                p.UserId,
                p.UserName,
                p.AvatarUrl,
                Coins = p.User.CoinsBalance
            })
            .ToListAsync();

        var currentUserIndex = rankedRows.FindIndex(r => r.UserId == userId);

        return new LeaderboardPreviewResponse
        {
            HasJoined = hasJoined,
            TotalParticipants = rankedRows.Count,
            LeaderCoins = rankedRows.Count > 0 ? rankedRows[0].Coins : 0,
            CurrentUserRank = currentUserIndex >= 0 ? currentUserIndex + 1 : null,
            TopThree = rankedRows
                .Take(3)
                .Select((row, index) => new LeaderboardPreviewItemDto
                {
                    Rank = index + 1,
                    UserName = row.UserName,
                    AvatarUrl = row.AvatarUrl,
                    Coins = row.Coins
                })
                .ToList()
        };
    }

    public async Task<(bool Success, PublicLeaderboardProfileDto? Data, string? Error)> JoinAsync(
        Guid userId,
        UpsertLeaderboardProfileRequest request)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return (false, null, "User university not found.");

        var existing = await _db.LeaderboardProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (existing is not null)
            return (false, null, "You have already joined the leaderboard.");

        var trimmedName = request.UserName.Trim();
        var normalizedName = trimmedName.ToUpperInvariant();

        var nameTaken = await _db.LeaderboardProfiles
            .AnyAsync(p => p.UniversityId == universityId.Value && p.NormalizedUserName == normalizedName);

        if (nameTaken)
            return (false, null, "This username is already taken.");

        var profile = new LeaderboardProfile
        {
            UserId = userId,
            UniversityId = universityId.Value,
            UserName = trimmedName,
            NormalizedUserName = normalizedName,
            AvatarUrl = request.AvatarUrl.Trim(),
            IsHidden = false
        };

        _db.LeaderboardProfiles.Add(profile);
        await _db.SaveChangesAsync();

        return (true, MapProfile(profile), null);
    }

    public async Task<(bool Success, PublicLeaderboardProfileDto? Data, string? Error)> UpdateProfileAsync(
        Guid userId,
        UpsertLeaderboardProfileRequest request)
    {
        var profile = await _db.LeaderboardProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile is null)
            return (false, null, "Join the leaderboard before editing your public profile.");

        var trimmedName = request.UserName.Trim();
        var normalizedName = trimmedName.ToUpperInvariant();

        var nameTaken = await _db.LeaderboardProfiles
            .AnyAsync(p =>
                p.UniversityId == profile.UniversityId &&
                p.NormalizedUserName == normalizedName &&
                p.UserId != userId);

        if (nameTaken)
            return (false, null, "This username is already taken.");

        profile.UserName = trimmedName;
        profile.NormalizedUserName = normalizedName;
        profile.AvatarUrl = request.AvatarUrl.Trim();

        await _db.SaveChangesAsync();

        return (true, MapProfile(profile), null);
    }

    public async Task<(bool Success, PublicLeaderboardProfileDto? Data, string? Error)> SetVisibilityAsync(
        Guid userId,
        bool isHidden)
    {
        var profile = await _db.LeaderboardProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile is null)
            return (false, null, "Leaderboard profile not found.");

        profile.IsHidden = isHidden;
        await _db.SaveChangesAsync();

        return (true, MapProfile(profile), null);
    }

    private async Task<Guid?> GetUserUniversityIdAsync(Guid userId)
    {
        return await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.UniversityId)
            .FirstOrDefaultAsync();
    }

    private static (string Label, DateTime EndsAt) GetCurrentSeasonWindow()
    {
        var nowUtc = DateTime.UtcNow;
        var lastDay = DateTime.DaysInMonth(nowUtc.Year, nowUtc.Month);
        var endsAt = new DateTime(nowUtc.Year, nowUtc.Month, lastDay, 23, 59, 59, DateTimeKind.Utc);
        var label = $"{nowUtc.ToString("MMMM", CultureInfo.InvariantCulture)} Season";
        return (label, endsAt);
    }

    private static PublicLeaderboardProfileDto MapProfile(LeaderboardProfile profile) => new()
    {
        UserName = profile.UserName,
        AvatarUrl = profile.AvatarUrl,
        IsHidden = profile.IsHidden
    };
}