using FluentValidation;
using Universe.Api.DTOs.Quests;
using Universe.Api.Models.Quests;

namespace Universe.Api.Validators;

public class CreateQuestRequestValidator : AbstractValidator<CreateQuestRequest>
{
    public CreateQuestRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty()
            .MaximumLength(120);

        RuleFor(x => x.Description)
            .NotEmpty()
            .MaximumLength(500);

        RuleFor(x => x.Category)
            .Must(c => Enum.TryParse<QuestCategory>(c, ignoreCase: true, out _))
            .WithMessage("Category must be one of: library, campus, academic, social.");

        RuleFor(x => x.ActionType)
            .Must(a => Enum.TryParse<QuestActionType>(a, ignoreCase: true, out _))
            .WithMessage("ActionType must be one of: qr, checkin, action.");

        RuleFor(x => x.ActionLabel)
            .NotEmpty()
            .MaximumLength(40);

        RuleFor(x => x.RewardCoins)
            .InclusiveBetween(1, 5000);

        RuleFor(x => x.DeadlineLabel)
            .NotEmpty()
            .MaximumLength(60);

        RuleFor(x => x.LocationLabel)
            .NotEmpty()
            .MaximumLength(120);

        RuleFor(x => x.Steps)
            .NotEmpty()
            .WithMessage("Quest must contain at least one step.");

        RuleForEach(x => x.Steps).ChildRules(step =>
        {
            step.RuleFor(s => s.Label).NotEmpty().MaximumLength(120);
            step.RuleFor(s => s.LocationHint).NotEmpty().MaximumLength(180);
            step.RuleFor(s => s.QrCode).MaximumLength(100).When(s => !string.IsNullOrWhiteSpace(s.QrCode));
        });
    }
}