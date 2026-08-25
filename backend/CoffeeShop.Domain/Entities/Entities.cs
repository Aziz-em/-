using CoffeeShop.Domain.Enums;

namespace CoffeeShop.Domain.Entities;

public class AppUser : BaseEntity
{
    public string Username { get; set; } = "";
    public string DisplayName { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public UserRole Role { get; set; }
    public bool IsActive { get; set; } = true;
}

public class SystemSettings : BaseEntity
{
    public string CenterName { get; set; } = "Coffee Shop";
    public string? CenterPhone { get; set; }
    public string? LogoPath { get; set; }
    public string? LoginBackgroundPath { get; set; }
    public string? HomeBackgroundPath { get; set; }
    public string? MenuBackgroundPath { get; set; }
    public string IconTheme { get; set; } = "classic";
    public bool SplitPaymentEnabled { get; set; }
    public bool QrOnReceipt { get; set; }
}

public class Category : BaseEntity
{
    public string Name { get; set; } = "";
    public int SortOrder { get; set; }
    public string? ImagePath { get; set; }
    public bool IsActive { get; set; } = true;
    public ICollection<SubCategory> SubCategories { get; set; } = new List<SubCategory>();
}

public class SubCategory : BaseEntity
{
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    public string Name { get; set; } = "";
    public int SortOrder { get; set; }
    public string? ImagePath { get; set; }
    public bool IsActive { get; set; } = true;
    public ICollection<Product> Products { get; set; } = new List<Product>();
}

public class Product : BaseEntity
{
    public int SubCategoryId { get; set; }
    public SubCategory SubCategory { get; set; } = null!;
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int StockQty { get; set; }
    public int MinStock { get; set; }
    public string? ImagePath { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class CashShift : BaseEntity
{
    public int CashierId { get; set; }
    public AppUser Cashier { get; set; } = null!;
    public decimal OpeningBalance { get; set; }
    public DateTime OpenedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ClosedAt { get; set; }
    public decimal? ActualCash { get; set; }
    public string? Notes { get; set; }
    public string? EmergencyNotes { get; set; }
    public ShiftStatus Status { get; set; } = ShiftStatus.Open;
}

public class Order : BaseEntity
{
    public string ReceiptNumber { get; set; } = "";
    public int ShiftId { get; set; }
    public CashShift Shift { get; set; } = null!;
    public int CashierId { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidCash { get; set; }
    public decimal PaidInstaPay { get; set; }
    public decimal PaidOther { get; set; }
    public string? InstaPayReference { get; set; }
    public string? Notes { get; set; }
    public ICollection<OrderLine> Lines { get; set; } = new List<OrderLine>();
}

public class OrderLine : BaseEntity
{
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public int ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public int Qty { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
}
