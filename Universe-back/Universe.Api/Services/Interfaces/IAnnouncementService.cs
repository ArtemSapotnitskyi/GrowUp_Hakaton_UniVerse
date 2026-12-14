using Universe.Api.DTOs.Announcements;

namespace Universe.Api.Services.Interfaces;

public interface IAnnouncementService
{
    Task<AnnouncementsListResponse> GetAllAsync(Guid userId, string? category = null);
    Task<AnnouncementResponse?> GetLatestAsync(Guid userId);
    Task<(bool Success, AnnouncementResponse? Data, string? Error)> CreateAsync(Guid userId, CreateAnnouncementRequest request);
    Task<bool> MarkAsReadAsync(Guid userId, Guid announcementId);
    Task<int> MarkAllAsReadAsync(Guid userId);
}