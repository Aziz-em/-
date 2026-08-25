using CoffeeShop.Application.DTOs;
using CoffeeShop.Domain.Entities;
using CoffeeShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace CoffeeShop.Infrastructure.Services;

public class CatalogService
{
    private readonly AppDbContext _db;
    public CatalogService(AppDbContext db) => _db = db;

    public async Task<List<CategoryDto>> CategoriesAsync(bool activeOnly = true)
    {
        var q = _db.Categories.Where(x => !x.IsDeleted);
        if (activeOnly) q = q.Where(x => x.IsActive);
        return await q.OrderBy(x => x.SortOrder).ThenBy(x => x.Name)
            .Select(x => new CategoryDto(x.Id, x.Name, x.SortOrder, x.IsActive, x.ImagePath)).ToListAsync();
    }

    public async Task<List<SubCategoryDto>> SubCategoriesAsync(int? categoryId = null, bool activeOnly = true)
    {
        var q = _db.SubCategories.Where(x => !x.IsDeleted);
        if (categoryId.HasValue) q = q.Where(x => x.CategoryId == categoryId);
        if (activeOnly) q = q.Where(x => x.IsActive);
        return await q.OrderBy(x => x.SortOrder).ThenBy(x => x.Name)
            .Select(x => new SubCategoryDto(x.Id, x.CategoryId, x.Name, x.SortOrder, x.IsActive, x.ImagePath)).ToListAsync();
    }

    public async Task<List<ProductDto>> ProductsAsync(int? categoryId = null, int? subCategoryId = null, string? search = null, bool activeOnly = true)
    {
        var q = _db.Products.Include(p => p.SubCategory).ThenInclude(s => s.Category).Where(p => !p.IsDeleted);
        if (activeOnly) q = q.Where(p => p.IsActive && p.SubCategory.IsActive && p.SubCategory.Category.IsActive);
        if (subCategoryId.HasValue) q = q.Where(p => p.SubCategoryId == subCategoryId);
        if (categoryId.HasValue) q = q.Where(p => p.SubCategory.CategoryId == categoryId);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim();
            q = q.Where(p => p.Name.Contains(s));
        }
        return await q.OrderBy(p => p.SortOrder).ThenBy(p => p.Name).Select(p => new ProductDto(
            p.Id, p.SubCategoryId, p.SubCategory.CategoryId, p.Name, p.Price, p.StockQty, p.MinStock,
            p.ImagePath, p.IsActive, p.SubCategory.Name, p.SubCategory.Category.Name, p.SortOrder)).ToListAsync();
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto)
    {
        var e = new Category { Name = dto.Name.Trim(), SortOrder = dto.SortOrder };
        _db.Categories.Add(e); await _db.SaveChangesAsync();
        return new CategoryDto(e.Id, e.Name, e.SortOrder, e.IsActive, e.ImagePath);
    }

    public async Task UpdateCategoryAsync(int id, UpdateCategoryDto dto)
    {
        var e = await _db.Categories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted) ?? throw new InvalidOperationException("التصنيف غير موجود");
        e.Name = dto.Name.Trim(); e.SortOrder = dto.SortOrder; e.IsActive = dto.IsActive; e.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteCategoryAsync(int id)
    {
        var e = await _db.Categories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted) ?? throw new InvalidOperationException("التصنيف غير موجود");
        e.IsDeleted = true; e.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync();
    }

    public async Task SetCategoryImageAsync(int id, string? path)
    {
        var e = await _db.Categories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted) ?? throw new InvalidOperationException("التصنيف غير موجود");
        e.ImagePath = path; e.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync();
    }

    public async Task<SubCategoryDto> CreateSubCategoryAsync(CreateSubCategoryDto dto)
    {
        if (!await _db.Categories.AnyAsync(c => c.Id == dto.CategoryId && !c.IsDeleted)) throw new InvalidOperationException("التصنيف غير موجود");
        var e = new SubCategory { CategoryId = dto.CategoryId, Name = dto.Name.Trim(), SortOrder = dto.SortOrder };
        _db.SubCategories.Add(e); await _db.SaveChangesAsync();
        return new SubCategoryDto(e.Id, e.CategoryId, e.Name, e.SortOrder, e.IsActive, e.ImagePath);
    }

    public async Task UpdateSubCategoryAsync(int id, UpdateSubCategoryDto dto)
    {
        var e = await _db.SubCategories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted) ?? throw new InvalidOperationException("التصنيف الفرعي غير موجود");
        e.Name = dto.Name.Trim(); e.SortOrder = dto.SortOrder; e.IsActive = dto.IsActive; e.CategoryId = dto.CategoryId; e.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteSubCategoryAsync(int id)
    {
        var e = await _db.SubCategories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted) ?? throw new InvalidOperationException("التصنيف الفرعي غير موجود");
        e.IsDeleted = true; e.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync();
    }

    public async Task SetSubCategoryImageAsync(int id, string? path)
    {
        var e = await _db.SubCategories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted) ?? throw new InvalidOperationException("التصنيف الفرعي غير موجود");
        e.ImagePath = path; e.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync();
    }

    public async Task<ProductDto> CreateProductAsync(CreateProductDto dto)
    {
        var sub = await _db.SubCategories.Include(s => s.Category).FirstOrDefaultAsync(s => s.Id == dto.SubCategoryId && !s.IsDeleted)
            ?? throw new InvalidOperationException("التصنيف الفرعي غير موجود");
        var e = new Product { SubCategoryId = dto.SubCategoryId, Name = dto.Name.Trim(), Price = dto.Price, StockQty = dto.StockQty, MinStock = dto.MinStock, IsActive = dto.IsActive, SortOrder = dto.SortOrder };
        _db.Products.Add(e); await _db.SaveChangesAsync();
        return new ProductDto(e.Id, e.SubCategoryId, sub.CategoryId, e.Name, e.Price, e.StockQty, e.MinStock, e.ImagePath, e.IsActive, sub.Name, sub.Category.Name, e.SortOrder);
    }

    public async Task<ProductDto> UpdateProductAsync(int id, UpdateProductDto dto)
    {
        var e = await _db.Products.Include(p => p.SubCategory).ThenInclude(s => s.Category).FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted)
            ?? throw new InvalidOperationException("الصنف غير موجود");
        e.Name = dto.Name.Trim(); e.Price = dto.Price; e.StockQty = dto.StockQty; e.MinStock = dto.MinStock; e.IsActive = dto.IsActive;
        e.SubCategoryId = dto.SubCategoryId; e.SortOrder = dto.SortOrder; e.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return new ProductDto(e.Id, e.SubCategoryId, e.SubCategory.CategoryId, e.Name, e.Price, e.StockQty, e.MinStock, e.ImagePath, e.IsActive, e.SubCategory.Name, e.SubCategory.Category.Name, e.SortOrder);
    }

    public async Task DeleteProductAsync(int id)
    {
        var e = await _db.Products.FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted) ?? throw new InvalidOperationException("الصنف غير موجود");
        e.IsDeleted = true; e.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync();
    }

    public async Task SetProductImageAsync(int id, string? path)
    {
        var e = await _db.Products.FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted) ?? throw new InvalidOperationException("الصنف غير موجود");
        e.ImagePath = path; e.UpdatedAt = DateTime.UtcNow; await _db.SaveChangesAsync();
    }

    public async Task ReorderProductsAsync(ReorderDto dto)
    {
        var ids = dto.Items.Select(x => x.Id).ToList();
        var products = await _db.Products.Where(p => ids.Contains(p.Id) && !p.IsDeleted).ToListAsync();
        foreach (var item in dto.Items)
        {
            var p = products.FirstOrDefault(x => x.Id == item.Id);
            if (p != null) { p.SortOrder = item.SortOrder; p.UpdatedAt = DateTime.UtcNow; }
        }
        await _db.SaveChangesAsync();
    }

    public async Task<List<ProductDto>> LowStockAsync()
    {
        return await _db.Products.Include(p => p.SubCategory).ThenInclude(s => s.Category)
            .Where(p => !p.IsDeleted && p.IsActive && p.StockQty <= p.MinStock)
            .Select(p => new ProductDto(p.Id, p.SubCategoryId, p.SubCategory.CategoryId, p.Name, p.Price, p.StockQty, p.MinStock, p.ImagePath, p.IsActive, p.SubCategory.Name, p.SubCategory.Category.Name, p.SortOrder))
            .ToListAsync();
    }
}
