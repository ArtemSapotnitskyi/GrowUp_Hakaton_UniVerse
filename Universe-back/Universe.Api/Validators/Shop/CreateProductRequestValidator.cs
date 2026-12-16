
using FluentValidation;
using Universe.Api.DTOs.Shop;
using Universe.Api.Models.Shop;

namespace Universe.Api.Validators.Shop;

public class CreateProductRequestValidator : AbstractValidator<CreateProductRequest>
{
    public CreateProductRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Product title is required.")
            .MinimumLength(3).WithMessage("Product title must contain at least 3 characters.")
            .MaximumLength(100).WithMessage("Product title cannot exceed 100 characters.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Product description is required.")
            .MaximumLength(2000).WithMessage("Product description cannot exceed 2000 characters.");

        RuleFor(x => x.Category)
            .NotEmpty().WithMessage("Product category is required.")
            .MaximumLength(50).WithMessage("Product category cannot exceed 50 characters.");

        RuleFor(x => x.Type)
            .NotEmpty().WithMessage("Product type is required.")
            .Must(type => Enum.TryParse<ProductType>(type, true, out _))
            .WithMessage("Product type must be Sale, Free or Swap.");

        RuleFor(x => x.Price)
            .GreaterThan(0)
            .When(x => Enum.TryParse<ProductType>(x.Type, true, out var type) && type == ProductType.Sale)
            .WithMessage("Sale price must be greater than zero.");

        RuleFor(x => x.Price)
            .Equal(0)
            .When(x => Enum.TryParse<ProductType>(x.Type, true, out var type) && type != ProductType.Sale)
            .WithMessage("Free and swap products must have zero price.");

        RuleFor(x => x.Condition)
            .NotEmpty().WithMessage("Product condition is required.")
            .MaximumLength(50).WithMessage("Product condition cannot exceed 50 characters.");

        RuleFor(x => x.Location)
            .NotEmpty().WithMessage("Product location is required.")
            .MaximumLength(150).WithMessage("Product location cannot exceed 150 characters.");

        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Phone number is required.")
            .MaximumLength(20).WithMessage("Phone number cannot exceed 20 characters.")
            .Matches(@"^\+?[0-9\s()-]+$")
            .WithMessage("Phone number format is invalid.");
    }
}
