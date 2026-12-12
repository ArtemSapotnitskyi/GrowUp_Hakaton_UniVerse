using FluentValidation;
using Universe.Api.DTOs.Events;

namespace Universe.Api.Validators.Events;

public class CreateMeetupRequestValidator : AbstractValidator<CreateMeetupRequest>
{
    public CreateMeetupRequestValidator()
    {
        RuleFor(r => r.Title).NotEmpty().MaximumLength(120);
        RuleFor(r => r.Description).NotEmpty().MaximumLength(2000);
        RuleFor(r => r.Location).NotEmpty().MaximumLength(300);
        RuleFor(r => r.StartsAt).NotEmpty();
        RuleFor(r => r.EndsAt).GreaterThan(r => r.StartsAt);
    }
}

public class CancelEventRequestValidator : AbstractValidator<CancelEventRequest>
{
    public CancelEventRequestValidator() => RuleFor(r => r.ParticipationVersion).GreaterThan(0);
}

public class CreateMentorRequestValidator : AbstractValidator<CreateMentorRequest>
{
    public CreateMentorRequestValidator()
    {
        RuleFor(r => r.Title).NotEmpty().MaximumLength(120);
        RuleFor(r => r.Description).NotEmpty().MaximumLength(2000);
    }
}

public class SendMentorMessageRequestValidator : AbstractValidator<SendMentorMessageRequest>
{
    public SendMentorMessageRequestValidator() => RuleFor(r => r.Text).NotEmpty().MaximumLength(2000);
}
