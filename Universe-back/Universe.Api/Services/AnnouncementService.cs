using Microsoft.EntityFrameworkCore;
using Universe.Api.Data;
using Universe.Api.DTOs.Announcements;
using Universe.Api.Models.Announcements;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Services;

public class AnnouncementService : IAnnouncementService
{
    private readonly UniverseDbContext _db;

    public AnnouncementService(UniverseDbContext db)
    {
        _db = db;
    }

    public async Task<AnnouncementsListResponse> GetAllAsync(Guid userId, string? category = null)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return new AnnouncementsListResponse();

        var baseQuery = _db.Announcements
            .AsNoTracking()
            .Where(a => a.UniversityId == universityId.Value);

        var readIds = await _db.AnnouncementReads
            .AsNoTracking()
            .Where(r => r.UserId == userId)
            .Select(r => r.AnnouncementId)
            .ToHashSetAsync();

        var allIds = await baseQuery
            .Select(a => a.Id)
            .ToListAsync();

        var unreadCount = allIds.Count(id => !readIds.Contains(id));

        IQueryable<Announcement> filteredQuery = baseQuery;

        if (!string.IsNullOrWhiteSpace(category) &&
            !category.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            if (category.Equals("campus", StringComparison.OrdinalIgnoreCase))
            {
                filteredQuery = filteredQuery.Where(a =>
                    a.Category == AnnouncementCategory.Campus ||
                    a.Category == AnnouncementCategory.Services);
            }
            else if (Enum.TryParse<AnnouncementCategory>(category, ignoreCase: true, out var parsed))
            {
                filteredQuery = filteredQuery.Where(a => a.Category == parsed);
            }
        }

        var announcements = await filteredQuery
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return new AnnouncementsListResponse
        {
            UnreadCount = unreadCount,
            Items = announcements.Select(a => MapToResponse(a, !readIds.Contains(a.Id))).ToList()
        };
    }

    public async Task<AnnouncementResponse?> GetLatestAsync(Guid userId)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return null;

        var latest = await _db.Announcements
            .AsNoTracking()
            .Where(a => a.UniversityId == universityId.Value)
            .OrderByDescending(a => a.CreatedAt)
            .FirstOrDefaultAsync();

        if (latest is null)
            return null;

        var isRead = await _db.AnnouncementReads
            .AsNoTracking()
            .AnyAsync(r => r.UserId == userId && r.AnnouncementId == latest.Id);

        return MapToResponse(latest, !isRead);
    }

    public async Task<(bool Success, AnnouncementResponse? Data, string? Error)> CreateAsync(
        Guid userId,
        CreateAnnouncementRequest request)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return (false, null, "User university not found.");

        if (!Enum.TryParse<AnnouncementCategory>(request.Category, ignoreCase: true, out var parsedCategory))
            return (false, null, "Invalid announcement category.");

        var entity = new Announcement
        {
            UniversityId = universityId.Value,
            Title = request.Title.Trim(),
            Subtitle = request.Subtitle.Trim(),
            Body = request.Body.Trim(),
            Category = parsedCategory,
            Department = request.Department.Trim(),
            EffectiveTime = string.IsNullOrWhiteSpace(request.EffectiveTime) ? null : request.EffectiveTime.Trim(),
            Location = string.IsNullOrWhiteSpace(request.Location) ? null : request.Location.Trim()
        };

        _db.Announcements.Add(entity);
        await _db.SaveChangesAsync();

        return (true, MapToResponse(entity, isUnread: true), null);
    }

    public async Task<bool> MarkAsReadAsync(Guid userId, Guid announcementId)
    {
        var exists = await _db.Announcements.AnyAsync(a => a.Id == announcementId);
        if (!exists)
            return false;

        var alreadyRead = await _db.AnnouncementReads
            .AnyAsync(r => r.UserId == userId && r.AnnouncementId == announcementId);

        if (!alreadyRead)
        {
            _db.AnnouncementReads.Add(new AnnouncementRead
            {
                UserId = userId,
                AnnouncementId = announcementId
            });
            await _db.SaveChangesAsync();
        }

        return true;
    }

    public async Task<int> MarkAllAsReadAsync(Guid userId)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        if (universityId is null)
            return 0;

        var readIds = await _db.AnnouncementReads
            .Where(r => r.UserId == userId)
            .Select(r => r.AnnouncementId)
            .ToListAsync();

        var unreadIds = await _db.Announcements
            .Where(a => a.UniversityId == universityId.Value && !readIds.Contains(a.Id))
            .Select(a => a.Id)
            .ToListAsync();

        if (unreadIds.Count == 0)
            return 0;

        var now = DateTime.UtcNow;
        _db.AnnouncementReads.AddRange(unreadIds.Select(id => new AnnouncementRead
        {
            UserId = userId,
            AnnouncementId = id,
            ReadAt = now
        }));

        await _db.SaveChangesAsync();
        return unreadIds.Count;
    }

    private async Task<Guid?> GetUserUniversityIdAsync(Guid userId)
    {
        return await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => (Guid?)u.UniversityId)
            .FirstOrDefaultAsync();
    }

    private static AnnouncementResponse MapToResponse(Announcement a, bool isUnread) => new()
    {
        Id = a.Id,
        Title = a.Title,
        Subtitle = a.Subtitle,
        Body = a.Body,
        Category = a.Category.ToString().ToLowerInvariant(),
        Department = a.Department,
        PublishedAt = a.CreatedAt,
        EffectiveTime = a.EffectiveTime,
        Location = a.Location,
        IsUnread = isUnread
    };
}