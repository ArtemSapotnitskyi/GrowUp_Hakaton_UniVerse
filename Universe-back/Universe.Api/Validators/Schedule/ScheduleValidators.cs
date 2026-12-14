using System.Globalization;
using FluentValidation;
using Universe.Api.DTOs.Schedule;

namespace Universe.Api.Validators;

public class VerifyLocationRequestValidator : AbstractValidator<VerifyLocationRequest>
{
    public VerifyLocationRequestValidator()
    {
        RuleFor(x => x.Latitude).InclusiveBetween(-90, 90);
        RuleFor(x => x.Longitude).InclusiveBetween(-180, 180);
    }
}

public class ConfirmCheckInQrRequestValidator : AbstractValidator<ConfirmCheckInQrRequest>
{
    public ConfirmCheckInQrRequestValidator()
    {
        RuleFor(x => x.QrCode).NotEmpty().MaximumLength(100);
    }
}

public class CreateLessonRequestValidator : AbstractValidator<CreateLessonRequest>
{
    public CreateLessonRequestValidator()
    {
        RuleFor(x => x.Date)
            .NotEmpty()
            .Must(d => DateOnly.TryParseExact(d, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))
            .WithMessage("Date must be in yyyy-MM-dd format.");

        RuleFor(x => x.Title).NotEmpty().MaximumLength(140);
        RuleFor(x => x.Type).NotEmpty().MaximumLength(40);
        RuleFor(x => x.Lecturer).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Location).NotEmpty().MaximumLength(120);

        RuleFor(x => x.StartTime)
            .NotEmpty()
            .Must(t => TimeOnly.TryParseExact(t, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))
            .WithMessage("StartTime must be in HH:mm format.");

        RuleFor(x => x.EndTime)
            .NotEmpty()
            .Must(t => TimeOnly.TryParseExact(t, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))
            .WithMessage("EndTime must be in HH:mm format.");

        RuleFor(x => x)
            .Must(x =>
                TimeOnly.TryParseExact(x.StartTime, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var start) &&
                TimeOnly.TryParseExact(x.EndTime, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var end) &&
                end > start)
            .WithMessage("EndTime must be later than StartTime.");

        RuleFor(x => x.BuildingLatitude).InclusiveBetween(-90, 90);
        RuleFor(x => x.BuildingLongitude).InclusiveBetween(-180, 180);
        RuleFor(x => x.AllowedRadiusMeters).InclusiveBetween(10, 2000);
        RuleFor(x => x.CheckInQrCode).NotEmpty().MaximumLength(100);
        RuleFor(x => x.RewardCoins).InclusiveBetween(1, 500);
    }
}