namespace CoffeeShop.Application.DTOs;

public record LoginDto(string Username, string Password);
public record LoginResultDto(string Token, string DisplayName, string Role, int UserId);

public record OpenShiftDto(decimal OpeningBalance, string? Notes);
public record CloseShiftDto(decimal ActualCash, string? EmergencyNotes);

public record CategoryDto(int Id, string Name, int SortOrder, bool IsActive);
public record SubCategoryDto(int Id, int CategoryId, string Name, int SortOrder, bool IsActive);
public record ProductDto(int Id, int SubCategoryId, int CategoryId, string Name, decimal Price, int StockQty, int MinStock, string? ImagePath, bool IsActive, string? SubCategoryName, string? CategoryName);

public record CreateCategoryDto(string Name, int SortOrder);
public record CreateSubCategoryDto(int CategoryId, string Name, int SortOrder);
public record CreateProductDto(int SubCategoryId, string Name, decimal Price, int StockQty, int MinStock, bool IsActive);
public record UpdateProductDto(string Name, decimal Price, int StockQty, int MinStock, bool IsActive, int SubCategoryId);

public record CartLineDto(int ProductId, int Qty);
public record PlaceOrderDto(List<CartLineDto> Lines, decimal PaidCash, decimal PaidInstaPay, decimal PaidOther, string? InstaPayReference, string? Notes);
public record OrderLineResultDto(string ProductName, int Qty, decimal UnitPrice, decimal LineTotal);
public record OrderResultDto(int Id, string ReceiptNumber, decimal TotalAmount, decimal PaidCash, decimal PaidInstaPay, DateTime CreatedAt, List<OrderLineResultDto> Lines);

public record SettingsDto(
    string CenterName, string? CenterPhone, string? LogoPath, string? LoginBackgroundPath, string? HomeBackgroundPath,
    string IconTheme, bool SplitPaymentEnabled, bool QrOnReceipt);
public record UpdateSettingsDto(
    string CenterName, string? CenterPhone, string IconTheme, bool SplitPaymentEnabled, bool QrOnReceipt);

public record CreateUserDto(string Username, string DisplayName, string Password, string Role);
public record UserDto(int Id, string Username, string DisplayName, string Role, bool IsActive);

public record ShiftDto(int Id, string CashierName, decimal OpeningBalance, DateTime OpenedAt, string Status);
public record TreasuryDto(decimal OpeningBalance, decimal SalesCash, decimal SalesInsta, decimal SalesTotal, decimal ExpectedCash, int OrdersCount);

public record DayReportDto(
    string CenterName, string? CenterPhone, DateTime OpenedAt, DateTime? ClosedAt, string CashierName,
    decimal OpeningBalance, decimal SalesCash, decimal SalesInsta, decimal SalesTotal, decimal ActualCash, decimal Difference,
    int OrdersCount, string? EmergencyNotes, List<ReportLineDto> TopProducts);

public record ReportLineDto(string Label, int Count, decimal Amount);
