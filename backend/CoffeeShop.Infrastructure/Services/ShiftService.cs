using CoffeeShop.Application.DTOs;
using CoffeeShop.Domain.Entities;
using CoffeeShop.Domain.Enums;
using CoffeeShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace CoffeeShop.Infrastructure.Services;

public class ShiftService
{
    private readonly AppDbContext _db;
    public ShiftService(AppDbContext db) => _db = db;

    public async Task<ShiftDto?> CurrentAsync()
    {
        var s = await _db.CashShifts.Include(x => x.Cashier)
            .FirstOrDefaultAsync(x => x.Status == ShiftStatus.Open && !x.IsDeleted);
        if (s == null) return null;
        return new ShiftDto(s.Id, s.Cashier.DisplayName, s.OpeningBalance, s.OpenedAt, s.Status.ToString());
    }

    public async Task<ShiftDto> OpenAsync(OpenShiftDto dto, int cashierId)
    {
        if (await _db.CashShifts.AnyAsync(x => x.Status == ShiftStatus.Open && !x.IsDeleted))
            throw new InvalidOperationException("توجد وردية مفتوحة — أقفلها أولاً");
        var s = new CashShift { CashierId = cashierId, OpeningBalance = dto.OpeningBalance, Notes = dto.Notes, Status = ShiftStatus.Open, OpenedAt = DateTime.UtcNow };
        _db.CashShifts.Add(s); await _db.SaveChangesAsync();
        var u = await _db.Users.FindAsync(cashierId);
        return new ShiftDto(s.Id, u?.DisplayName ?? "", s.OpeningBalance, s.OpenedAt, "Open");
    }

    public async Task<DayReportDto> CloseAsync(CloseShiftDto dto, int cashierId)
    {
        var s = await _db.CashShifts.Include(x => x.Cashier).FirstOrDefaultAsync(x => x.Status == ShiftStatus.Open && !x.IsDeleted)
            ?? throw new InvalidOperationException("لا توجد وردية مفتوحة");
        var orders = await _db.Orders.Include(o => o.Lines).Where(o => o.ShiftId == s.Id && !o.IsDeleted).ToListAsync();
        var salesCash = orders.Sum(o => o.PaidCash);
        var salesInsta = orders.Sum(o => o.PaidInstaPay);
        var salesTotal = orders.Sum(o => o.TotalAmount);
        var settings = await _db.SystemSettings.FirstAsync(x => x.Id == 1);
        var sold = orders.SelectMany(o => o.Lines).GroupBy(l => new { l.ProductId, l.ProductName })
            .Select(g => new { g.Key.ProductId, g.Key.ProductName, Qty = g.Sum(x => x.Qty), Amount = g.Sum(x => x.LineTotal) }).ToList();
        var productIds = sold.Select(x => x.ProductId).ToList();
        var stocks = await _db.Products.Where(p => productIds.Contains(p.Id)).ToDictionaryAsync(p => p.Id, p => new { p.StockQty, p.MinStock });
        var lines = sold
            .OrderBy(x => stocks.ContainsKey(x.ProductId) && stocks[x.ProductId].StockQty <= stocks[x.ProductId].MinStock ? 0 : 1)
            .ThenBy(x => x.ProductName)
            .Select(x => {
                var st = stocks.ContainsKey(x.ProductId) ? stocks[x.ProductId] : null;
                return new ReportLineDto(x.ProductName, x.Qty, x.Amount, st?.StockQty ?? 0, st != null && st.StockQty <= st.MinStock);
            }).ToList();
        var top = sold.OrderByDescending(x => x.Qty).FirstOrDefault();
        var bottom = sold.OrderBy(x => x.Qty).FirstOrDefault();
        s.Status = ShiftStatus.Closed; s.ClosedAt = DateTime.UtcNow; s.ActualCash = dto.ActualCash; s.EmergencyNotes = dto.EmergencyNotes; s.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return new DayReportDto(settings.CenterName, settings.CenterPhone, settings.LogoPath, s.OpenedAt, s.ClosedAt, s.Cashier.DisplayName,
            s.OpeningBalance, salesCash, salesInsta, salesTotal, dto.ActualCash, dto.ActualCash - (s.OpeningBalance + salesCash),
            orders.Count, dto.EmergencyNotes, top?.ProductName, top?.Qty ?? 0, bottom?.ProductName, bottom?.Qty ?? 0, lines);
    }

    public async Task<TreasuryDto> TreasuryAsync()
    {
        var s = await _db.CashShifts.FirstOrDefaultAsync(x => x.Status == ShiftStatus.Open && !x.IsDeleted)
            ?? throw new InvalidOperationException("لا توجد وردية مفتوحة");
        var orders = await _db.Orders.Where(o => o.ShiftId == s.Id && !o.IsDeleted).ToListAsync();
        return new TreasuryDto(s.OpeningBalance, orders.Sum(o => o.PaidCash), orders.Sum(o => o.PaidInstaPay), orders.Sum(o => o.TotalAmount), s.OpeningBalance + orders.Sum(o => o.PaidCash), orders.Count);
    }
}
