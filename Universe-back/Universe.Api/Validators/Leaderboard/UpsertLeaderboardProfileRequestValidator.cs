using FluentValidation;
using Universe.Api.DTOs.Leaderboard;

namespace Universe.Api.Validators;

public class UpsertLeaderboardProfileRequestValidator : AbstractValidator<UpsertLeaderboardProfileRequest>
{
    public UpsertLeaderboardProfileRequestValidator()
    {
        RuleFor(x => x.UserName)
            .NotEmpty()
            .Must(u => u.Trim().Length >= 3)
            .WithMessage("Minimum 3 characters.")
            .Must(u => u.Trim().Length <= 20)
            .WithMessage("Maximum 20 characters.")
            .Must(u => !u.Trim().Any(char.IsWhiteSpace))
            .WithMessage("Spaces are not allowed.");

        RuleFor(x => x.AvatarUrl)
            .NotEmpty()
            .MaximumLength(300);
    }
}