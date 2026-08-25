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
        var s = new CashShift
        {
            CashierId = cashierId,
            OpeningBalance = dto.OpeningBalance,
            Notes = dto.Notes,
            Status = ShiftStatus.Open,
            OpenedAt = DateTime.UtcNow
        };
        _db.CashShifts.Add(s);
        await _db.SaveChangesAsync();
        var u = await _db.Users.FindAsync(cashierId);
        return new ShiftDto(s.Id, u?.DisplayName ?? "", s.OpeningBalance, s.OpenedAt, "Open");
    }

    public async Task<DayReportDto> CloseAsync(CloseShiftDto dto, int cashierId)
    {
        var s = await _db.CashShifts.Include(x => x.Cashier)
            .FirstOrDefaultAsync(x => x.Status == ShiftStatus.Open && !x.IsDeleted)
            ?? throw new InvalidOperationException("لا توجد وردية مفتوحة");

        var orders = await _db.Orders.Include(o => o.Lines).Where(o => o.ShiftId == s.Id && !o.IsDeleted).ToListAsync();
        var salesCash = orders.Sum(o => o.PaidCash);
        var salesInsta = orders.Sum(o => o.PaidInstaPay);
        var salesTotal = orders.Sum(o => o.TotalAmount);
        var settings = await _db.SystemSettings.FirstAsync(x => x.Id == 1);

        var top = orders.SelectMany(o => o.Lines)
            .GroupBy(l => l.ProductName)
            .Select(g => new ReportLineDto(g.Key, g.Sum(x => x.Qty), g.Sum(x => x.LineTotal)))
            .OrderByDescending(x => x.Amount).Take(20).ToList();

        s.Status = ShiftStatus.Closed;
        s.ClosedAt = DateTime.UtcNow;
        s.ActualCash = dto.ActualCash;
        s.EmergencyNotes = dto.EmergencyNotes;
        s.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return new DayReportDto(
            settings.CenterName, settings.CenterPhone, s.OpenedAt, s.ClosedAt, s.Cashier.DisplayName,
            s.OpeningBalance, salesCash, salesInsta, salesTotal, dto.ActualCash,
            dto.ActualCash - (s.OpeningBalance + salesCash),
            orders.Count, dto.EmergencyNotes, top);
    }

    public async Task<TreasuryDto> TreasuryAsync()
    {
        var s = await _db.CashShifts.FirstOrDefaultAsync(x => x.Status == ShiftStatus.Open && !x.IsDeleted)
            ?? throw new InvalidOperationException("لا توجد وردية مفتوحة");
        var orders = await _db.Orders.Where(o => o.ShiftId == s.Id && !o.IsDeleted).ToListAsync();
        var cash = orders.Sum(o => o.PaidCash);
        var insta = orders.Sum(o => o.PaidInstaPay);
        var total = orders.Sum(o => o.TotalAmount);
        return new TreasuryDto(s.OpeningBalance, cash, insta, total, s.OpeningBalance + cash, orders.Count);
    }
}
