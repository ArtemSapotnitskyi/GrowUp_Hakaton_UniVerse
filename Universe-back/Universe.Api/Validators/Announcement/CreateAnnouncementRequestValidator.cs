using FluentValidation;
using Universe.Api.DTOs.Announcements;
using Universe.Api.Models.Announcements;

namespace Universe.Api.Validators;

public class CreateAnnouncementRequestValidator : AbstractValidator<CreateAnnouncementRequest>
{
    public CreateAnnouncementRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty()
            .MaximumLength(120);

        RuleFor(x => x.Subtitle)
            .NotEmpty()
            .MaximumLength(180);

        RuleFor(x => x.Body)
            .NotEmpty()
            .MaximumLength(2000);

        RuleFor(x => x.Department)
            .NotEmpty()
            .MaximumLength(80);

        RuleFor(x => x.Category)
            .Must(cat => Enum.TryParse<AnnouncementCategory>(cat, ignoreCase: true, out _))
            .WithMessage("Category must be one of: urgent, campus, academic, services.");

        RuleFor(x => x.EffectiveTime)
            .MaximumLength(80)
            .When(x => !string.IsNullOrWhiteSpace(x.EffectiveTime));

        RuleFor(x => x.Location)
            .MaximumLength(120)
            .When(x => !string.IsNullOrWhiteSpace(x.Location));
    }
}