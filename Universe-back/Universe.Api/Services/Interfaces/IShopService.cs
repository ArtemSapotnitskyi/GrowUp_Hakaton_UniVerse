using Microsoft.AspNetCore.Http;
using Universe.Api.DTOs.Shop;

namespace Universe.Api.Services.Interfaces;

public enum ShopErrorKind
{
    None = 0,
    Validation,
    NotFound,
    Forbidden
}

public sealed record ShopResult(
    bool Success,
    ShopErrorKind ErrorKind = ShopErrorKind.None,
    string? Error = null)
{
    public static ShopResult Ok() => new(true);
    public static ShopResult Fail(ShopErrorKind kind, string error) => new(false, kind, error);
}

public sealed record ShopResult<T>(
    bool Success,
    T? Data = default,
    ShopErrorKind ErrorKind = ShopErrorKind.None,
    string? Error = null)
{
    public static ShopResult<T> Ok(T data) => new(true, data);
    public static ShopResult<T> Fail(ShopErrorKind kind, string error) => new(false, default, kind, error);
}

public interface IShopService
{
    Task<List<ProductResponse>> GetProductsAsync(Guid userId, string? category, string? type, int limit = 100);
    Task<ProductResponse?> GetProductByIdAsync(Guid userId, Guid productId);
    Task<ShopResult<ProductResponse>> CreateProductAsync(Guid userId, CreateProductRequest request);
    Task<ShopResult<ProductResponse>> UpdateProductAsync(Guid userId, Guid productId, UpdateProductRequest request);
    Task<ShopResult<List<string>>> UploadProductImagesAsync(Guid userId, Guid productId, List<IFormFile> files);
    Task<ShopResult> DeleteProductImageAsync(Guid userId, Guid productId, Guid imageId);
    Task<ShopResult> DeleteProductAsync(Guid userId, Guid productId);
}