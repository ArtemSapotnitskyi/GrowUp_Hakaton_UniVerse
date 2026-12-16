
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Universe.Api.DTOs.Shop;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Controllers;

[Route("api/shop")]
public class ShopController : BaseApiController
{
    private readonly IShopService _shopService;

    public ShopController(IShopService shopService)
    {
        _shopService = shopService;
    }

    [HttpGet("products")]
    public async Task<ActionResult<List<ProductResponse>>> GetProducts(
        [FromQuery] string? category,
        [FromQuery] string? type)
    {
        var products = await _shopService.GetProductsAsync(category, type);
        return Ok(products);
    }

    [HttpGet("products/{id:guid}")]
    public async Task<ActionResult<ProductResponse>> GetProduct(Guid id)
    {
        var product = await _shopService.GetProductByIdAsync(id);

        if (product is null)
            return NotFound(new { message = "Product not found." });

        return Ok(product);
    }

    [Authorize]
    [HttpPost("products")]
    public async Task<ActionResult<ProductResponse>> CreateProduct(CreateProductRequest request)
    {
        var (success, data, error) = await _shopService.CreateProductAsync(CurrentUserId, request);

        if (!success)
            return BadRequest(new { message = error });

        return CreatedAtAction(nameof(GetProduct), new { id = data!.Id }, data);
    }


    [Authorize]
    [HttpPut("products/{id:guid}")]
    public async Task<ActionResult<ProductResponse>> UpdateProduct(
        Guid id,
        UpdateProductRequest request)
    {
        var (success, data, error) = await _shopService.UpdateProductAsync(
            CurrentUserId,
            id,
            request);

        if (!success)
        {
            if (error == "Product not found.")
                return NotFound(new { message = error });

            if (error == "You cannot edit another user's product.")
                return Forbid();

            return BadRequest(new { message = error });
        }

        return Ok(data);
    }


    [Authorize]
    [HttpPost("products/{id:guid}/images")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadProductImages(
        Guid id,
        [FromForm] List<IFormFile> files)
    {
        var (success, data, error) = await _shopService.UploadProductImagesAsync(
            CurrentUserId,
            id,
            files);

        if (!success)
        {
            if (error == "Product not found.")
                return NotFound(new { message = error });

            if (error == "You cannot upload images to another user's product.")
                return Forbid();

            return BadRequest(new { message = error });
        }

        return Ok(new { images = data });
    }


    [Authorize]
    [HttpDelete("products/{productId:guid}/images/{imageId:guid}")]
    public async Task<IActionResult> DeleteProductImage(Guid productId, Guid imageId)
    {
        var (success, error) = await _shopService.DeleteProductImageAsync(
            CurrentUserId,
            productId,
            imageId);

        if (!success)
        {
            if (error == "Product not found." || error == "Image not found.")
                return NotFound(new { message = error });

            return Forbid();
        }

        return NoContent();
    }


    [Authorize]
    [HttpDelete("products/{id:guid}")]
    public async Task<IActionResult> DeleteProduct(Guid id)
    {
        var (success, error) = await _shopService.DeleteProductAsync(CurrentUserId, id);

        if (!success)
        {
            if (error == "Product not found.")
                return NotFound(new { message = error });

            return Forbid();
        }

        return NoContent();
    }
}
