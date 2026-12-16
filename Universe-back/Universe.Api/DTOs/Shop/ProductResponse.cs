namespace Universe.Api.DTOs.Shop;

public class ProductResponse
{
    public Guid Id { get; set; }
    public Guid SellerId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int Price { get; set; }
    public string Condition { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Seller { get; set; } = string.Empty;
    public string? SellerAvatarUrl { get; set; }
    public List<ProductImageResponse> Images { get; set; } = new();
    public DateTime CreatedAt { get; set; }
}