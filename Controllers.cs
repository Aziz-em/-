using System.Security.Claims;
using CoffeeShop.Application.DTOs;
using CoffeeShop.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoffeeShop.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _s;
    public AuthController(AuthService s) => _s = s;
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        try { return Ok(await _s.LoginAsync(dto)); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ShiftsController : ControllerBase
{
    private readonly ShiftService _s;
    public ShiftsController(ShiftService s) => _s = s;
    int Uid => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    [HttpGet("current")] public async Task<IActionResult> Current() { var s = await _s.CurrentAsync(); return Ok(new { open = s != null, shift = s }); }
    [HttpPost("open")]
    public async Task<IActionResult> Open([FromBody] OpenShiftDto dto)
    { try { return Ok(await _s.OpenAsync(dto, Uid)); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpPost("close")]
    public async Task<IActionResult> Close([FromBody] CloseShiftDto dto)
    { try { return Ok(await _s.CloseAsync(dto, Uid)); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpGet("treasury")]
    public async Task<IActionResult> Treasury()
    { try { return Ok(await _s.TreasuryAsync()); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CatalogController : ControllerBase
{
    private readonly CatalogService _s;
    public CatalogController(CatalogService s) => _s = s;

    [HttpGet("categories")] public async Task<IActionResult> Categories([FromQuery] bool all = false) => Ok(await _s.CategoriesAsync(!all));
    [HttpGet("subcategories")] public async Task<IActionResult> Subs([FromQuery] int? categoryId, [FromQuery] bool all = false) => Ok(await _s.SubCategoriesAsync(categoryId, !all));
    [HttpGet("products")] public async Task<IActionResult> Products([FromQuery] int? categoryId, [FromQuery] int? subCategoryId, [FromQuery] string? q, [FromQuery] bool all = false)
        => Ok(await _s.ProductsAsync(categoryId, subCategoryId, q, !all));
    [HttpGet("low-stock")] public async Task<IActionResult> Low() => Ok(await _s.LowStockAsync());

    [HttpPost("categories")] public async Task<IActionResult> CreateCat([FromBody] CreateCategoryDto dto)
    { try { return Ok(await _s.CreateCategoryAsync(dto)); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpPut("categories/{id}")] public async Task<IActionResult> UpdateCat(int id, [FromBody] UpdateCategoryDto dto)
    { try { await _s.UpdateCategoryAsync(id, dto); return Ok(); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpDelete("categories/{id}")] public async Task<IActionResult> DelCat(int id)
    { try { await _s.DeleteCategoryAsync(id); return Ok(); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }

    [HttpPost("subcategories")] public async Task<IActionResult> CreateSub([FromBody] CreateSubCategoryDto dto)
    { try { return Ok(await _s.CreateSubCategoryAsync(dto)); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpPut("subcategories/{id}")] public async Task<IActionResult> UpdateSub(int id, [FromBody] UpdateSubCategoryDto dto)
    { try { await _s.UpdateSubCategoryAsync(id, dto); return Ok(); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpDelete("subcategories/{id}")] public async Task<IActionResult> DelSub(int id)
    { try { await _s.DeleteSubCategoryAsync(id); return Ok(); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }

    [HttpPost("products")] public async Task<IActionResult> CreateProd([FromBody] CreateProductDto dto)
    { try { return Ok(await _s.CreateProductAsync(dto)); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpPut("products/{id}")] public async Task<IActionResult> UpdateProd(int id, [FromBody] UpdateProductDto dto)
    { try { return Ok(await _s.UpdateProductAsync(id, dto)); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpDelete("products/{id}")] public async Task<IActionResult> DelProd(int id)
    { try { await _s.DeleteProductAsync(id); return Ok(); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpPost("products/reorder")] public async Task<IActionResult> Reorder([FromBody] ReorderDto dto)
    { await _s.ReorderProductsAsync(dto); return Ok(); }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly OrderService _s;
    public OrdersController(OrderService s) => _s = s;
    int Uid => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    [HttpPost] public async Task<IActionResult> Place([FromBody] PlaceOrderDto dto)
    { try { return Ok(await _s.PlaceAsync(dto, Uid)); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpGet("archive")] public async Task<IActionResult> Archive([FromQuery] DateTime? from, [FromQuery] DateTime? to) => Ok(await _s.ArchiveAsync(from, to));
    [HttpGet("{receipt}")] public async Task<IActionResult> ByReceipt(string receipt)
    { var o = await _s.GetByReceiptAsync(receipt); return o == null ? NotFound() : Ok(o); }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SettingsController : ControllerBase
{
    private readonly SettingsService _s;
    public SettingsController(SettingsService s) => _s = s;
    [HttpGet] public async Task<IActionResult> Get() => Ok(await _s.GetAsync());
    [HttpPut][Authorize(Roles = "Owner")]
    public async Task<IActionResult> Update([FromBody] UpdateSettingsDto dto) { await _s.UpdateAsync(dto); return Ok(await _s.GetAsync()); }
    [HttpGet("users")][Authorize(Roles = "Owner")] public async Task<IActionResult> Users() => Ok(await _s.UsersAsync());
    [HttpPost("users")][Authorize(Roles = "Owner")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserDto dto)
    { try { await _s.CreateUserAsync(dto); return Ok(); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
    [HttpPost("users/{id}/toggle")][Authorize(Roles = "Owner")]
    public async Task<IActionResult> Toggle(int id)
    { try { await _s.ToggleUserAsync(id); return Ok(); } catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); } }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UploadsController : ControllerBase
{
    private readonly IWebHostEnvironment _env;
    private readonly SettingsService _settings;
    private readonly CatalogService _catalog;
    public UploadsController(IWebHostEnvironment env, SettingsService settings, CatalogService catalog)
    { _env = env; _settings = settings; _catalog = catalog; }

    [HttpPost("{type}")]
    public async Task<IActionResult> Upload(string type, IFormFile file)
    {
        if (file == null || file.Length == 0) return BadRequest(new { message = "لا يوجد ملف" });
        var dir = Path.Combine(_env.ContentRootPath, "wwwroot", "uploads");
        Directory.CreateDirectory(dir);
        var name = $"{type}_{DateTime.UtcNow:yyyyMMddHHmmss}{Path.GetExtension(file.FileName)}";
        var path = Path.Combine(dir, name);
        await using (var fs = System.IO.File.Create(path)) await file.CopyToAsync(fs);
        var rel = $"/uploads/{name}";
        if (type is "logo" or "loginBg" or "homeBg" or "menuBg") await _settings.SetMediaAsync(type, rel);
        return Ok(new { path = rel });
    }

    [HttpPost("product/{id}")]
    public async Task<IActionResult> ProductImage(int id, IFormFile file)
    {
        if (file == null || file.Length == 0) return BadRequest(new { message = "لا يوجد ملف" });
        var dir = Path.Combine(_env.ContentRootPath, "wwwroot", "uploads");
        Directory.CreateDirectory(dir);
        var name = $"product_{id}_{DateTime.UtcNow:yyyyMMddHHmmss}{Path.GetExtension(file.FileName)}";
        await using (var fs = System.IO.File.Create(Path.Combine(dir, name))) await file.CopyToAsync(fs);
        var rel = $"/uploads/{name}";
        await _catalog.SetProductImageAsync(id, rel);
        return Ok(new { path = rel });
    }

    [HttpPost("category/{id}")]
    public async Task<IActionResult> CategoryImage(int id, IFormFile file)
    {
        if (file == null || file.Length == 0) return BadRequest(new { message = "لا يوجد ملف" });
        var dir = Path.Combine(_env.ContentRootPath, "wwwroot", "uploads");
        Directory.CreateDirectory(dir);
        var name = $"cat_{id}_{DateTime.UtcNow:yyyyMMddHHmmss}{Path.GetExtension(file.FileName)}";
        await using (var fs = System.IO.File.Create(Path.Combine(dir, name))) await file.CopyToAsync(fs);
        var rel = $"/uploads/{name}";
        await _catalog.SetCategoryImageAsync(id, rel);
        return Ok(new { path = rel });
    }

    [HttpPost("subcategory/{id}")]
    public async Task<IActionResult> SubCategoryImage(int id, IFormFile file)
    {
        if (file == null || file.Length == 0) return BadRequest(new { message = "لا يوجد ملف" });
        var dir = Path.Combine(_env.ContentRootPath, "wwwroot", "uploads");
        Directory.CreateDirectory(dir);
        var name = $"sub_{id}_{DateTime.UtcNow:yyyyMMddHHmmss}{Path.GetExtension(file.FileName)}";
        await using (var fs = System.IO.File.Create(Path.Combine(dir, name))) await file.CopyToAsync(fs);
        var rel = $"/uploads/{name}";
        await _catalog.SetSubCategoryImageAsync(id, rel);
        return Ok(new { path = rel });
    }

    [HttpDelete("media/{type}")]
    public async Task<IActionResult> ClearMedia(string type)
    {
        if (type is not ("logo" or "loginBg" or "homeBg" or "menuBg"))
            return BadRequest(new { message = "نوع غير صالح" });
        await _settings.SetMediaAsync(type, null);
        return Ok();
    }

    [HttpDelete("product/{id}")]
    public async Task<IActionResult> ClearProductImage(int id)
    {
        await _catalog.SetProductImageAsync(id, null);
        return Ok();
    }

    [HttpDelete("category/{id}")]
    public async Task<IActionResult> ClearCategoryImage(int id)
    {
        await _catalog.SetCategoryImageAsync(id, null);
        return Ok();
    }

    [HttpDelete("subcategory/{id}")]
    public async Task<IActionResult> ClearSubCategoryImage(int id)
    {
        await _catalog.SetSubCategoryImageAsync(id, null);
        return Ok();
    }
}
