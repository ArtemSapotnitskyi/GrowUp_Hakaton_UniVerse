using Universe.Api.Models.Common;
using Universe.Api.Models.Users;

namespace Universe.Api.Models.Shop;

public class Product : BaseEntity
{
    // Власник оголошення
    public Guid SellerId { get; set; }
    public User Seller { get; set; } = null!;

    // Основна інформація
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;

    public ProductType Type { get; set; } = ProductType.Sale;

    public int Price { get; set; }

    public string Condition { get; set; } = string.Empty;

    public string Location { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public ICollection<ProductImage> Images { get; set; } = new List<ProductImage>();
}
