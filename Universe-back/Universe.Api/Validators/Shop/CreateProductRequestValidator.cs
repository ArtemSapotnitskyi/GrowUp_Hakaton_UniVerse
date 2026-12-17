using FluentValidation;
using Universe.Api.DTOs.Shop;
using Universe.Api.Models.Shop;

namespace Universe.Api.Validators.Shop;

public class CreateProductRequestValidator : AbstractValidator<CreateProductRequest>
{
    public const int MaxPrice = 1_000_000;

    public static readonly HashSet<string> AllowedCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        "Food",
        "Dorm",
        "Study",
        "Clothes",
        "Other"
    };

    public static readonly HashSet<string> AllowedConditions = new(StringComparer.OrdinalIgnoreCase)
    {
        "New",
        "Like new",
        "Good",
        "Used"
    };

    public CreateProductRequestValidator()
    {
        RuleFor(x => x.Title)
            .Must(title => !string.IsNullOrWhiteSpace(title))
            .WithMessage("Product title is required.")
            .Must(title => title is null || title.Trim().Length is >= 3 and <= 120)
            .WithMessage("Product title must be between 3 and 120 characters.");

        RuleFor(x => x.Description)
            .Must(desc => !string.IsNullOrWhiteSpace(desc))
            .WithMessage("Product description is required.")
            .Must(desc => desc is null || desc.Trim().Length <= 2000)
            .WithMessage("Product description cannot exceed 2000 characters.");

        RuleFor(x => x.Category)
            .Must(cat => !string.IsNullOrWhiteSpace(cat) && AllowedCategories.Contains(cat.Trim()))
            .WithMessage("Invalid product category.");

        RuleFor(x => x.Type)
            .Must(type => TryParseProductType(type, out _))
            .WithMessage("Product type must be Sale, Free, or Swap.");

        RuleFor(x => x.Price)
            .InclusiveBetween(1, MaxPrice)
            .When(x => TryParseProductType(x.Type, out var type) && type == ProductType.Sale)
            .WithMessage($"Sale price must be between 1 and {MaxPrice}.");

        RuleFor(x => x.Price)
            .Equal(0)
            .When(x => TryParseProductType(x.Type, out var type) && type != ProductType.Sale)
            .WithMessage("Free and swap products must have zero price.");

        RuleFor(x => x.Condition)
            .Must(cond => !string.IsNullOrWhiteSpace(cond) && AllowedConditions.Contains(cond.Trim()))
            .WithMessage("Invalid product condition.");

        RuleFor(x => x.Location)
            .Must(loc => !string.IsNullOrWhiteSpace(loc))
            .WithMessage("Product location is required.")
            .Must(loc => loc is null || loc.Trim().Length <= 200)
            .WithMessage("Product location cannot exceed 200 characters.");

        RuleFor(x => x.Phone)
            .Must(phone => !string.IsNullOrWhiteSpace(phone))
            .WithMessage("Phone number is required.")
            .Must(phone => phone is null || phone.Trim().Length <= 32)
            .WithMessage("Phone number cannot exceed 32 characters.")
            .Matches(@"^\+?[0-9\s()-]+$")
            .WithMessage("Phone number format is invalid.")
            .Must(HasValidDigitCount)
            .WithMessage("Phone number must contain between 9 and 15 digits.");
    }

    public static bool TryParseProductType(string? raw, out ProductType result)
    {
        result = default;
        if (string.IsNullOrWhiteSpace(raw)) return false;

        var trimmed = raw.Trim();
        if (int.TryParse(trimmed, out _)) return false;

        return Enum.TryParse(trimmed, true, out result) && Enum.IsDefined(result);
    }

    public static bool HasValidDigitCount(string? phone)
    {
        if (string.IsNullOrWhiteSpace(phone)) return false;
        var digitCount = phone.Count(char.IsDigit);
        return digitCount is >= 9 and <= 15;
    }
}