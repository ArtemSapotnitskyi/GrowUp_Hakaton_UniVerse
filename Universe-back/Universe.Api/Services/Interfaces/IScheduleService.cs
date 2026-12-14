using Universe.Api.DTOs.Schedule;

namespace Universe.Api.Services.Interfaces;

public interface IScheduleService
{
    Task<List<LessonResponse>> GetLessonsAsync(Guid userId, DateOnly? from = null, DateOnly? to = null);
    Task<(bool Success, VerifyLocationResponse Data)> VerifyLocationAsync(Guid userId, Guid lessonId, VerifyLocationRequest request);
    Task<(bool Success, ConfirmCheckInResponse? Data, string? Error)> ConfirmQrCheckInAsync(Guid userId, Guid lessonId, ConfirmCheckInQrRequest request);
    Task<(bool Success, LessonResponse? Data, string? Error)> CreateAsync(Guid userId, CreateLessonRequest request);
}