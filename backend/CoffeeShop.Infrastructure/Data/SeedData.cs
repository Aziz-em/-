using CoffeeShop.Domain.Entities;
using CoffeeShop.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CoffeeShop.Infrastructure.Data;

public static class SeedData
{
    public static async Task InitAsync(IServiceProvider sp)
    {
        using var scope = sp.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.EnsureCreatedAsync();
        if (await db.Users.AnyAsync()) return;

        db.Users.Add(new AppUser
        {
            Username = "owner",
            DisplayName = "المالك",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Owner@123"),
            Role = UserRole.Owner,
            IsActive = true
        });
        db.Users.Add(new AppUser
        {
            Username = "cashier",
            DisplayName = "كاشير",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Cashier@123"),
            Role = UserRole.Cashier,
            IsActive = true
        });

        db.SystemSettings.Add(new SystemSettings
        {
            Id = 1,
            CenterName = "Coffee Shop",
            CenterPhone = "01000000000",
            IconTheme = "classic",
            MenuBackgroundPath = null,
            SplitPaymentEnabled = false,
            QrOnReceipt = false
        });

        var drinks = new Category { Name = "مشروبات", SortOrder = 1 };
        var food = new Category { Name = "مأكولات", SortOrder = 2 };
        db.Categories.AddRange(drinks, food);
        await db.SaveChangesAsync();

        var hot = new SubCategory { CategoryId = drinks.Id, Name = "ساخنة", SortOrder = 1 };
        var cold = new SubCategory { CategoryId = drinks.Id, Name = "باردة", SortOrder = 2 };
        var snacks = new SubCategory { CategoryId = food.Id, Name = "سناكس", SortOrder = 1 };
        db.SubCategories.AddRange(hot, cold, snacks);
        await db.SaveChangesAsync();

        db.Products.AddRange(
            new Product { SubCategoryId = hot.Id, Name = "قهوة تركي", Price = 25, StockQty = 100, MinStock = 10 },
            new Product { SubCategoryId = hot.Id, Name = "كابتشينو", Price = 40, StockQty = 80, MinStock = 10 },
            new Product { SubCategoryId = cold.Id, Name = "عصير برتقال", Price = 30, StockQty = 50, MinStock = 5 },
            new Product { SubCategoryId = cold.Id, Name = "آيس تي", Price = 28, StockQty = 50, MinStock = 5 },
            new Product { SubCategoryId = snacks.Id, Name = "كرواسون", Price = 35, StockQty = 40, MinStock = 5 }
        );
        await db.SaveChangesAsync();
    }
}
