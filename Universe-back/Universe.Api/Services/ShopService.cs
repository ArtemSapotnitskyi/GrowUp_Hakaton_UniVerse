
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Universe.Api.Data;
using Universe.Api.DTOs.Shop;
using Universe.Api.Models.Shop;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Services;

public class ShopService : IShopService
{
    private readonly UniverseDbContext _db;
    private readonly IWebHostEnvironment _environment;

    private const int MaxImagesPerProduct = 5;
    private const long MaxFileSize = 5 * 1024 * 1024;

    private static readonly Dictionary<string, string> AllowedFormats = new()
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp"
    };

    public ShopService(UniverseDbContext db, IWebHostEnvironment environment)
    {
        _db = db;
        _environment = environment;
    }

    public async Task<List<ProductResponse>> GetProductsAsync(string? category, string? type)
    {
        var query = _db.Products
            .AsNoTracking()
            .Include(p => p.Seller)
            .Include(p => p.Images)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(p => p.Category == category);

        if (!string.IsNullOrWhiteSpace(type) &&
            Enum.TryParse<ProductType>(type, true, out var productType))
            query = query.Where(p => p.Type == productType);

        var products = await query
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return products.Select(MapProduct).ToList();
    }

    public async Task<ProductResponse?> GetProductByIdAsync(Guid productId)
    {
        var product = await _db.Products
            .AsNoTracking()
            .Include(p => p.Seller)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        return product is null ? null : MapProduct(product);
    }

    public async Task<(bool Success, ProductResponse? Data, string? Error)> CreateProductAsync(
        Guid userId,
        CreateProductRequest request)
    {
        if (!Enum.TryParse<ProductType>(request.Type, true, out var productType))
            return (false, null, "Invalid product type.");

        if (productType != ProductType.Sale && request.Price != 0)
            return (false, null, "Free and swap products must have zero price.");

        if (productType == ProductType.Sale && request.Price <= 0)
            return (false, null, "Sale price must be greater than zero.");

        var seller = await _db.Users.FindAsync(userId);

        if (seller is null)
            return (false, null, "User not found.");

        var product = new Product
        {
            SellerId = userId,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Category = request.Category.Trim(),
            Type = productType,
            Price = request.Price,
            Condition = request.Condition.Trim(),
            Location = request.Location.Trim(),
            Phone = request.Phone.Trim()
        };

        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        product.Seller = seller;

        return (true, MapProduct(product), null);
    }


    public async Task<(bool Success, ProductResponse? Data, string? Error)> UpdateProductAsync(
        Guid userId,
        Guid productId,
        UpdateProductRequest request)
    {
        var product = await _db.Products
            .Include(p => p.Seller)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return (false, null, "Product not found.");

        if (product.SellerId != userId)
            return (false, null, "You cannot edit another user's product.");

        if (string.IsNullOrWhiteSpace(request.Title))
            return (false, null, "Product title is required.");

        if (string.IsNullOrWhiteSpace(request.Description))
            return (false, null, "Product description is required.");

        if (string.IsNullOrWhiteSpace(request.Category))
            return (false, null, "Product category is required.");

        if (!Enum.TryParse<ProductType>(request.Type, true, out var productType))
            return (false, null, "Invalid product type.");

        if (productType != ProductType.Sale && request.Price != 0)
            return (false, null, "Free and swap products must have zero price.");

        if (productType == ProductType.Sale && request.Price <= 0)
            return (false, null, "Sale price must be greater than zero.");

        product.Title = request.Title.Trim();
        product.Description = request.Description.Trim();
        product.Category = request.Category.Trim();
        product.Type = productType;
        product.Price = request.Price;
        product.Condition = request.Condition.Trim();
        product.Location = request.Location.Trim();
        product.Phone = request.Phone.Trim();

        await _db.SaveChangesAsync();

        return (true, MapProduct(product), null);
    }


    public async Task<(bool Success, List<string>? Data, string? Error)> UploadProductImagesAsync(
        Guid userId,
        Guid productId,
        List<IFormFile> files)
    {
        var product = await _db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return (false, null, "Product not found.");

        if (product.SellerId != userId)
            return (false, null, "You cannot upload images to another user's product.");

        if (files.Count == 0)
            return (false, null, "At least one image is required.");

        if (product.Images.Count + files.Count > MaxImagesPerProduct)
            return (false, null, "A product can have a maximum of 5 images.");

        foreach (var file in files)
        {
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (!AllowedFormats.TryGetValue(extension, out var contentType))
                return (false, null, "Only JPG, JPEG, PNG and WEBP images are allowed.");

            if (file.ContentType != contentType)
                return (false, null, "Image content type does not match its extension.");

            if (file.Length == 0 || file.Length > MaxFileSize)
                return (false, null, "Each image must be between 1 byte and 5 MB.");
        }

        var uploadDirectory = Path.Combine(
            _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
            "uploads",
            "products");

        Directory.CreateDirectory(uploadDirectory);

        var savedFiles = new List<string>();
        var imageUrls = new List<string>();

        try
        {
            foreach (var file in files)
            {
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                var fileName = $"{Guid.NewGuid()}{extension}";
                var filePath = Path.Combine(uploadDirectory, fileName);

                await using (var stream = new FileStream(filePath, FileMode.CreateNew))
                {
                    await file.CopyToAsync(stream);
                }

                savedFiles.Add(filePath);

                var imageUrl = $"/uploads/products/{fileName}";

                _db.ProductImages.Add(new ProductImage
                {
                    ProductId = productId,
                    ImageUrl = imageUrl,
                    DisplayOrder = product.Images.Count + imageUrls.Count
                });

                imageUrls.Add(imageUrl);
            }

            await _db.SaveChangesAsync();

            return (true, imageUrls, null);
        }
        catch
        {
            foreach (var filePath in savedFiles)
            {
                if (File.Exists(filePath))
                    File.Delete(filePath);
            }

            throw;
        }
    }


    public async Task<(bool Success, string? Error)> DeleteProductImageAsync(
        Guid userId,
        Guid productId,
        Guid imageId)
    {
        var product = await _db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return (false, "Product not found.");

        if (product.SellerId != userId)
            return (false, "You cannot delete images from another user's product.");

        var image = product.Images.FirstOrDefault(i => i.Id == imageId);

        if (image is null)
            return (false, "Image not found.");

        var uploadDirectory = Path.Combine(
            _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
            "uploads",
            "products");

        var fileName = Path.GetFileName(image.ImageUrl);
        var filePath = Path.Combine(uploadDirectory, fileName);

        _db.ProductImages.Remove(image);
        await _db.SaveChangesAsync();

        if (File.Exists(filePath))
            File.Delete(filePath);

        return (true, null);
    }


    public async Task<(bool Success, string? Error)> DeleteProductAsync(
        Guid userId,
        Guid productId)
    {
        var product = await _db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return (false, "Product not found.");

        if (product.SellerId != userId)
            return (false, "You cannot delete another user's product.");

        var imageFileNames = product.Images
            .Select(i => Path.GetFileName(i.ImageUrl))
            .ToList();

        var uploadDirectory = Path.Combine(
            _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
            "uploads",
            "products");

        _db.Products.Remove(product);
        await _db.SaveChangesAsync();

        foreach (var fileName in imageFileNames)
        {
            var filePath = Path.Combine(uploadDirectory, fileName);

            if (File.Exists(filePath))
                File.Delete(filePath);
        }

        return (true, null);
    }


    private static ProductResponse MapProduct(Product product)
    {
        return new ProductResponse
        {
            Id = product.Id,
            SellerId = product.SellerId,
            Title = product.Title,
            Description = product.Description,
            Category = product.Category,
            Type = product.Type.ToString(),
            Price = product.Price,
            Condition = product.Condition,
            Location = product.Location,
            Phone = product.Phone,
            Seller = product.Seller.Nickname,
            SellerAvatarUrl = product.Seller.AvatarUrl,
            Images = product.Images
                .OrderBy(i => i.DisplayOrder)
                .Select(i => new ProductImageResponse
                {
                    Id = i.Id,
                    ImageUrl = i.ImageUrl,
                    DisplayOrder = i.DisplayOrder
                })
                .ToList(),
            CreatedAt = product.CreatedAt
        };
    }
}
