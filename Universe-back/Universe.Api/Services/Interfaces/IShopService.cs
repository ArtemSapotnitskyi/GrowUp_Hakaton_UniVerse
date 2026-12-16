
using Microsoft.AspNetCore.Http;
using Universe.Api.DTOs.Shop;

namespace Universe.Api.Services.Interfaces;

public interface IShopService
{
    Task<List<ProductResponse>> GetProductsAsync(string? category, string? type);

    Task<ProductResponse?> GetProductByIdAsync(Guid productId);

    Task<(bool Success, ProductResponse? Data, string? Error)> CreateProductAsync(
        Guid userId,
        CreateProductRequest request);

    Task<(bool Success, ProductResponse? Data, string? Error)> UpdateProductAsync(
        Guid userId,
        Guid productId,
        UpdateProductRequest request);

    Task<(bool Success, List<string>? Data, string? Error)> UploadProductImagesAsync(
        Guid userId,
        Guid productId,
        List<IFormFile> files);

    Task<(bool Success, string? Error)> DeleteProductImageAsync(
        Guid userId,
        Guid productId,
        Guid imageId);

    Task<(bool Success, string? Error)> DeleteProductAsync(
        Guid userId,
        Guid productId);
}
