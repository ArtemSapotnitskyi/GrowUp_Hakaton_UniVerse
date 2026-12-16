using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Universe.Api.DTOs.Shop;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Controllers;

[Authorize]
[Route("api/shop")]
public class ShopController : BaseApiController
{
    private const long MaxUploadRequestSizeBytes = 26 * 1024 * 1024;
    private readonly IShopService _shopService;

    public ShopController(IShopService shopService)
    {
        _shopService = shopService;
    }

    [HttpGet("products")]
    public async Task<ActionResult<List<ProductResponse>>> GetProducts(
        [FromQuery] string? category,
        [FromQuery] string? type,
        [FromQuery] int limit = 100)
    {
        var products = await _shopService.GetProductsAsync(CurrentUserId, category, type, limit);
        return Ok(products);
    }

    [HttpGet("products/{id:guid}")]
    public async Task<ActionResult<ProductResponse>> GetProduct(Guid id)
    {
        var product = await _shopService.GetProductByIdAsync(CurrentUserId, id);
        if (product is null)
            return NotFound(new { message = "Product not found." });

        return Ok(product);
    }

    [HttpPost("products")]
    public async Task<ActionResult<ProductResponse>> CreateProduct([FromBody] CreateProductRequest request)
    {
        var result = await _shopService.CreateProductAsync(CurrentUserId, request);
        if (!result.Success)
            return ToErrorResult(result.ErrorKind, result.Error);

        return CreatedAtAction(nameof(GetProduct), new { id = result.Data!.Id }, result.Data);
    }

    [HttpPut("products/{id:guid}")]
    public async Task<ActionResult<ProductResponse>> UpdateProduct(
        Guid id,
        [FromBody] UpdateProductRequest request)
    {
        var result = await _shopService.UpdateProductAsync(CurrentUserId, id, request);
        if (!result.Success)
            return ToErrorResult(result.ErrorKind, result.Error);

        return Ok(result.Data);
    }

    [HttpPost("products/{id:guid}/images")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxUploadRequestSizeBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = MaxUploadRequestSizeBytes)]
    public async Task<IActionResult> UploadProductImages(
        Guid id,
        [FromForm] List<IFormFile> files)
    {
        var result = await _shopService.UploadProductImagesAsync(CurrentUserId, id, files);
        if (!result.Success)
            return ToErrorResult(result.ErrorKind, result.Error);

        return Ok(new { images = result.Data });
    }

    [HttpDelete("products/{productId:guid}/images/{imageId:guid}")]
    public async Task<IActionResult> DeleteProductImage(Guid productId, Guid imageId)
    {
        var result = await _shopService.DeleteProductImageAsync(CurrentUserId, productId, imageId);
        if (!result.Success)
            return ToErrorResult(result.ErrorKind, result.Error);

        return NoContent();
    }

    [HttpDelete("products/{id:guid}")]
    public async Task<IActionResult> DeleteProduct(Guid id)
    {
        var result = await _shopService.DeleteProductAsync(CurrentUserId, id);
        if (!result.Success)
            return ToErrorResult(result.ErrorKind, result.Error);

        return NoContent();
    }

    private ActionResult ToErrorResult(ShopErrorKind kind, string? message)
    {
        var payload = new { message = message ?? "Request failed." };

        return kind switch
        {
            ShopErrorKind.NotFound => NotFound(payload),
            ShopErrorKind.Forbidden => StatusCode(StatusCodes.Status403Forbidden, payload),
            _ => BadRequest(payload)
        };
    }
}