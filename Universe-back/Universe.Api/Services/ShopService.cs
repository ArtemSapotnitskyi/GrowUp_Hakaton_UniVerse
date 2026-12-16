using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Universe.Api.Data;
using Universe.Api.DTOs.Shop;
using Universe.Api.Models.Shop;
using Universe.Api.Services.Interfaces;
using Universe.Api.Validators.Shop;

namespace Universe.Api.Services;

public class ShopService : IShopService
{
    private readonly UniverseDbContext _db;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<ShopService> _logger;

    private const int MaxImagesPerProduct = 5;
    private const long MaxFileSize = 5 * 1024 * 1024;
    private const int MaxProductsLimit = 100;

    private static readonly Dictionary<string, string> AllowedFormats = new(StringComparer.OrdinalIgnoreCase)
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp"
    };

    private sealed record ValidatedProductFields(
        string Title,
        string Description,
        string Category,
        ProductType Type,
        int Price,
        string Condition,
        string Location,
        string Phone);

    public ShopService(
        UniverseDbContext db,
        IWebHostEnvironment environment,
        ILogger<ShopService> logger)
    {
        _db = db;
        _environment = environment;
        _logger = logger;
    }

    public async Task<List<ProductResponse>> GetProductsAsync(
        Guid userId,
        string? category,
        string? type,
        int limit = MaxProductsLimit)
    {
        var universityId = await GetUserUniversityIdAsync(userId);
        var safeLimit = Math.Clamp(limit, 1, MaxProductsLimit);

        var query = _db.Products
            .AsNoTracking()
            .AsQueryable();

        if (universityId.HasValue)
            query = query.Where(p => p.Seller.UniversityId == universityId.Value);

        if (!string.IsNullOrWhiteSpace(category))
        {
            var cleanCategory = category.Trim();
            query = query.Where(p => p.Category == cleanCategory);
        }

        if (!string.IsNullOrWhiteSpace(type) &&
            CreateProductRequestValidator.TryParseProductType(type, out var productType))
        {
            query = query.Where(p => p.Type == productType);
        }

        var rows = await query
            .OrderByDescending(p => p.CreatedAt)
            .Take(safeLimit)
            .Select(p => new
            {
                p.Id,
                p.SellerId,
                p.Title,
                p.Description,
                p.Category,
                p.Type,
                p.Price,
                p.Condition,
                p.Location,
                p.Phone,
                Seller = p.Seller.Nickname,
                p.CreatedAt,
                Images = p.Images
                    .OrderBy(i => i.DisplayOrder)
                    .Select(i => new ProductImageResponse
                    {
                        Id = i.Id,
                        ImageUrl = i.ImageUrl,
                        DisplayOrder = i.DisplayOrder
                    })
                    .ToList()
            })
            .ToListAsync();

        return rows.Select(r => new ProductResponse
        {
            Id = r.Id,
            SellerId = r.SellerId,
            Title = r.Title,
            Description = r.Description,
            Category = r.Category,
            Type = r.Type.ToString(),
            Price = r.Price,
            Condition = r.Condition,
            Location = r.Location,
            Phone = r.Phone,
            Seller = r.Seller,
            Images = r.Images,
            CreatedAt = r.CreatedAt
        }).ToList();
    }

    public async Task<ProductResponse?> GetProductByIdAsync(Guid userId, Guid productId)
    {
        var universityId = await GetUserUniversityIdAsync(userId);

        var query = _db.Products
            .AsNoTracking()
            .Where(p => p.Id == productId);

        if (universityId.HasValue)
            query = query.Where(p => p.Seller.UniversityId == universityId.Value);

        var row = await query
            .Select(p => new
            {
                p.Id,
                p.SellerId,
                p.Title,
                p.Description,
                p.Category,
                p.Type,
                p.Price,
                p.Condition,
                p.Location,
                p.Phone,
                Seller = p.Seller.Nickname,
                p.CreatedAt,
                Images = p.Images
                    .OrderBy(i => i.DisplayOrder)
                    .Select(i => new ProductImageResponse
                    {
                        Id = i.Id,
                        ImageUrl = i.ImageUrl,
                        DisplayOrder = i.DisplayOrder
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (row is null)
            return null;

        return new ProductResponse
        {
            Id = row.Id,
            SellerId = row.SellerId,
            Title = row.Title,
            Description = row.Description,
            Category = row.Category,
            Type = row.Type.ToString(),
            Price = row.Price,
            Condition = row.Condition,
            Location = row.Location,
            Phone = row.Phone,
            Seller = row.Seller,
            Images = row.Images,
            CreatedAt = row.CreatedAt
        };
    }

    public async Task<ShopResult<ProductResponse>> CreateProductAsync(
        Guid userId,
        CreateProductRequest request)
    {
        var (fields, validationError) = ValidateProductFields(
            request.Title,
            request.Description,
            request.Category,
            request.Type,
            request.Price,
            request.Condition,
            request.Location,
            request.Phone);

        if (fields is null)
            return ShopResult<ProductResponse>.Fail(ShopErrorKind.Validation, validationError!);

        var sellerNickname = await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.Nickname)
            .FirstOrDefaultAsync();

        if (sellerNickname is null)
            return ShopResult<ProductResponse>.Fail(ShopErrorKind.NotFound, "User not found.");

        var product = new Product
        {
            SellerId = userId,
            Title = fields.Title,
            Description = fields.Description,
            Category = fields.Category,
            Type = fields.Type,
            Price = fields.Price,
            Condition = fields.Condition,
            Location = fields.Location,
            Phone = fields.Phone
        };

        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        return ShopResult<ProductResponse>.Ok(new ProductResponse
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
            Seller = sellerNickname,
            Images = new List<ProductImageResponse>(),
            CreatedAt = product.CreatedAt
        });
    }

    public async Task<ShopResult<ProductResponse>> UpdateProductAsync(
        Guid userId,
        Guid productId,
        UpdateProductRequest request)
    {
        var product = await _db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return ShopResult<ProductResponse>.Fail(ShopErrorKind.NotFound, "Product not found.");

        if (product.SellerId != userId)
            return ShopResult<ProductResponse>.Fail(ShopErrorKind.Forbidden, "You cannot edit another user's product.");

        var (fields, validationError) = ValidateProductFields(
            request.Title,
            request.Description,
            request.Category,
            request.Type,
            request.Price,
            request.Condition,
            request.Location,
            request.Phone);

        if (fields is null)
            return ShopResult<ProductResponse>.Fail(ShopErrorKind.Validation, validationError!);

        var sellerNickname = await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.Nickname)
            .FirstOrDefaultAsync() ?? string.Empty;

        product.Title = fields.Title;
        product.Description = fields.Description;
        product.Category = fields.Category;
        product.Type = fields.Type;
        product.Price = fields.Price;
        product.Condition = fields.Condition;
        product.Location = fields.Location;
        product.Phone = fields.Phone;

        await _db.SaveChangesAsync();

        return ShopResult<ProductResponse>.Ok(new ProductResponse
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
            Seller = sellerNickname,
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
        });
    }

    public async Task<ShopResult<List<string>>> UploadProductImagesAsync(
        Guid userId,
        Guid productId,
        List<IFormFile> files)
    {
        if (files is null || files.Count == 0)
            return ShopResult<List<string>>.Fail(ShopErrorKind.Validation, "At least one image is required.");

        if (files.Count > MaxImagesPerProduct)
            return ShopResult<List<string>>.Fail(ShopErrorKind.Validation, $"You can upload a maximum of {MaxImagesPerProduct} images.");

        var product = await _db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return ShopResult<List<string>>.Fail(ShopErrorKind.NotFound, "Product not found.");

        if (product.SellerId != userId)
            return ShopResult<List<string>>.Fail(ShopErrorKind.Forbidden, "You cannot upload images to another user's product.");

        if (product.Images.Count + files.Count > MaxImagesPerProduct)
            return ShopResult<List<string>>.Fail(ShopErrorKind.Validation, $"A product can have a maximum of {MaxImagesPerProduct} images.");

        var validatedFiles = new List<(IFormFile File, string Extension)>(files.Count);

        foreach (var file in files)
        {
            if (file.Length == 0 || file.Length > MaxFileSize)
                return ShopResult<List<string>>.Fail(ShopErrorKind.Validation, "Each image must be between 1 byte and 5 MB.");

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AllowedFormats.TryGetValue(extension, out var expectedContentType))
                return ShopResult<List<string>>.Fail(ShopErrorKind.Validation, "Only JPG, JPEG, PNG and WEBP images are allowed.");

            var actualContentType = file.ContentType?.Split(';')[0].Trim();
            if (!string.Equals(actualContentType, expectedContentType, StringComparison.OrdinalIgnoreCase))
                return ShopResult<List<string>>.Fail(ShopErrorKind.Validation, "Image content type does not match its extension.");

            if (!await HasValidImageSignatureAsync(file, expectedContentType))
                return ShopResult<List<string>>.Fail(ShopErrorKind.Validation, "Uploaded file content is not a valid image.");

            validatedFiles.Add((file, extension));
        }

        var uploadDirectory = GetUploadDirectory();
        Directory.CreateDirectory(uploadDirectory);

        var nextDisplayOrder = product.Images.Count > 0
            ? product.Images.Max(i => i.DisplayOrder) + 1
            : 0;

        var savedFiles = new List<string>(validatedFiles.Count);
        var imageUrls = new List<string>(validatedFiles.Count);

        try
        {
            foreach (var (file, extension) in validatedFiles)
            {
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
                    DisplayOrder = nextDisplayOrder++
                });

                imageUrls.Add(imageUrl);
            }

            await _db.SaveChangesAsync();

            return ShopResult<List<string>>.Ok(imageUrls);
        }
        catch
        {
            foreach (var filePath in savedFiles)
            {
                TryDeleteFilePath(filePath);
            }

            throw;
        }
    }

    public async Task<ShopResult> DeleteProductImageAsync(
        Guid userId,
        Guid productId,
        Guid imageId)
    {
        var product = await _db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return ShopResult.Fail(ShopErrorKind.NotFound, "Product not found.");

        if (product.SellerId != userId)
            return ShopResult.Fail(ShopErrorKind.Forbidden, "You cannot delete images from another user's product.");

        var image = product.Images.FirstOrDefault(i => i.Id == imageId);
        if (image is null)
            return ShopResult.Fail(ShopErrorKind.NotFound, "Image not found.");

        var imageUrl = image.ImageUrl;

        _db.ProductImages.Remove(image);
        await _db.SaveChangesAsync();

        TryDeleteStoredImage(imageUrl);

        return ShopResult.Ok();
    }

    public async Task<ShopResult> DeleteProductAsync(
        Guid userId,
        Guid productId)
    {
        var product = await _db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return ShopResult.Fail(ShopErrorKind.NotFound, "Product not found.");

        if (product.SellerId != userId)
            return ShopResult.Fail(ShopErrorKind.Forbidden, "You cannot delete another user's product.");

        var imageUrls = product.Images
            .Select(i => i.ImageUrl)
            .ToList();

        _db.Products.Remove(product);
        await _db.SaveChangesAsync();

        foreach (var imageUrl in imageUrls)
        {
            TryDeleteStoredImage(imageUrl);
        }

        return ShopResult.Ok();
    }

    private static (ValidatedProductFields? Fields, string? Error) ValidateProductFields(
        string? rawTitle,
        string? rawDescription,
        string? rawCategory,
        string? rawType,
        int price,
        string? rawCondition,
        string? rawLocation,
        string? rawPhone)
    {
        var title = (rawTitle ?? string.Empty).Trim();
        var description = (rawDescription ?? string.Empty).Trim();
        var category = (rawCategory ?? string.Empty).Trim();
        var condition = (rawCondition ?? string.Empty).Trim();
        var location = (rawLocation ?? string.Empty).Trim();
        var phone = (rawPhone ?? string.Empty).Trim();

        if (title.Length is < 3 or > 120)
            return (null, "Product title must be between 3 and 120 characters.");

        if (description.Length is < 1 or > 2000)
            return (null, "Product description must be between 1 and 2000 characters.");

        if (!CreateProductRequestValidator.AllowedCategories.TryGetValue(category, out var normalizedCategory))
            return (null, "Invalid product category.");

        if (!CreateProductRequestValidator.AllowedConditions.TryGetValue(condition, out var normalizedCondition))
            return (null, "Invalid product condition.");

        if (location.Length is < 1 or > 200)
            return (null, "Pickup location must be between 1 and 200 characters.");

        if (phone.Length > 32 || !CreateProductRequestValidator.HasValidDigitCount(phone))
            return (null, "Invalid contact phone number.");

        if (!CreateProductRequestValidator.TryParseProductType(rawType, out var productType))
            return (null, "Invalid product type.");

        if (productType != ProductType.Sale && price != 0)
            return (null, "Free and swap products must have zero price.");

        if (productType == ProductType.Sale && price is < 1 or > CreateProductRequestValidator.MaxPrice)
            return (null, $"Sale price must be between 1 and {CreateProductRequestValidator.MaxPrice}.");

        return (new ValidatedProductFields(
            title,
            description,
            normalizedCategory,
            productType,
            price,
            normalizedCondition,
            location,
            phone), null);
    }

    private Task<Guid?> GetUserUniversityIdAsync(Guid userId)
    {
        return _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.UniversityId)
            .FirstOrDefaultAsync();
    }

    private string GetUploadDirectory()
    {
        var webRoot = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        return Path.GetFullPath(Path.Combine(webRoot, "uploads", "products"));
    }

    private static async Task<bool> HasValidImageSignatureAsync(IFormFile file, string expectedContentType)
    {
        var header = new byte[12];
        await using var stream = file.OpenReadStream();
        var bytesRead = await stream.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false);

        return expectedContentType switch
        {
            "image/jpeg" => bytesRead >= 3 &&
                            header[0] == 0xFF &&
                            header[1] == 0xD8 &&
                            header[2] == 0xFF,

            "image/png" => bytesRead >= 8 &&
                           header[0] == 0x89 &&
                           header[1] == 0x50 &&
                           header[2] == 0x4E &&
                           header[3] == 0x47 &&
                           header[4] == 0x0D &&
                           header[5] == 0x0A &&
                           header[6] == 0x1A &&
                           header[7] == 0x0A,

            "image/webp" => bytesRead >= 12 &&
                            header[0] == 0x52 && // R
                            header[1] == 0x49 && // I
                            header[2] == 0x46 && // F
                            header[3] == 0x46 && // F
                            header[8] == 0x57 && // W
                            header[9] == 0x45 && // E
                            header[10] == 0x42 && // B
                            header[11] == 0x50,   // P

            _ => false
        };
    }

    private void TryDeleteStoredImage(string imageUrl)
    {
        var fileName = Path.GetFileName(imageUrl);
        if (string.IsNullOrWhiteSpace(fileName)) return;

        var uploadDirectory = GetUploadDirectory();
        var fullPath = Path.GetFullPath(Path.Combine(uploadDirectory, fileName));

        if (!fullPath.StartsWith(uploadDirectory + Path.DirectorySeparatorChar, StringComparison.Ordinal))
            return;

        TryDeleteFilePath(fullPath);
    }

    private void TryDeleteFilePath(string filePath)
    {
        try
        {
            if (File.Exists(filePath))
                File.Delete(filePath);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            _logger.LogWarning(ex, "Could not delete product image file at {FilePath}", filePath);
        }
    }
}