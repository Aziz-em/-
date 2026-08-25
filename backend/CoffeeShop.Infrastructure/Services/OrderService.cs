using CoffeeShop.Application.DTOs;
using CoffeeShop.Domain.Entities;
using CoffeeShop.Domain.Enums;
using CoffeeShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace CoffeeShop.Infrastructure.Services;

public class OrderService
{
    private readonly AppDbContext _db;
    public OrderService(AppDbContext db) => _db = db;

    private async Task<CashShift> RequireOpenShift()
    {
        var shift = await _db.CashShifts.FirstOrDefaultAsync(s => s.Status == ShiftStatus.Open && !s.IsDeleted);
        if (shift == null) throw new InvalidOperationException("يجب فتح وردية أولاً");
        return shift;
    }

    public async Task<OrderResultDto> PlaceAsync(PlaceOrderDto dto, int cashierId)
    {
        if (dto.Lines == null || dto.Lines.Count == 0)
            throw new InvalidOperationException("السلة فارغة");

        var shift = await RequireOpenShift();
        var productIds = dto.Lines.Select(l => l.ProductId).Distinct().ToList();
        var products = await _db.Products.Where(p => productIds.Contains(p.Id) && !p.IsDeleted && p.IsActive).ToListAsync();
        if (products.Count != productIds.Count)
            throw new InvalidOperationException("صنف غير متاح");

        decimal total = 0;
        var lines = new List<OrderLine>();
        foreach (var line in dto.Lines)
        {
            if (line.Qty < 1) throw new InvalidOperationException("كمية غير صحيحة");
            var p = products.First(x => x.Id == line.ProductId);
            if (p.StockQty < line.Qty)
                throw new InvalidOperationException($"المخزون غير كافٍ: {p.Name} (المتاح {p.StockQty})");
            var lt = Math.Round(p.Price * line.Qty, 2);
            total += lt;
            lines.Add(new OrderLine
            {
                ProductId = p.Id,
                ProductName = p.Name,
                Qty = line.Qty,
                UnitPrice = p.Price,
                LineTotal = lt
            });
            p.StockQty -= line.Qty;
            p.UpdatedAt = DateTime.UtcNow;
        }

        total = Math.Round(total, 2);
        var paid = dto.PaidCash + dto.PaidInstaPay + dto.PaidOther;
        if (Math.Round(paid, 2) < total)
            throw new InvalidOperationException($"المبلغ المدفوع ({paid}) أقل من المطلوب ({total})");

        var receipt = await NextReceiptAsync();
        var order = new Order
        {
            ReceiptNumber = receipt,
            ShiftId = shift.Id,
            CashierId = cashierId,
            TotalAmount = total,
            PaidCash = dto.PaidCash,
            PaidInstaPay = dto.PaidInstaPay,
            PaidOther = dto.PaidOther,
            InstaPayReference = dto.InstaPayReference,
            Notes = dto.Notes,
            Lines = lines
        };
        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        return new OrderResultDto(order.Id, order.ReceiptNumber, order.TotalAmount, order.PaidCash, order.PaidInstaPay, order.CreatedAt,
            lines.Select(l => new OrderLineResultDto(l.ProductName, l.Qty, l.UnitPrice, l.LineTotal)).ToList());
    }

    public async Task<List<OrderResultDto>> ArchiveAsync(DateTime? from, DateTime? to)
    {
        var q = _db.Orders.Include(o => o.Lines).Where(o => !o.IsDeleted);
        if (from.HasValue) q = q.Where(o => o.CreatedAt >= from.Value.ToUniversalTime());
        if (to.HasValue) q = q.Where(o => o.CreatedAt < to.Value.ToUniversalTime().AddDays(1));
        var list = await q.OrderByDescending(o => o.CreatedAt).Take(500).ToListAsync();
        return list.Select(o => new OrderResultDto(o.Id, o.ReceiptNumber, o.TotalAmount, o.PaidCash, o.PaidInstaPay, o.CreatedAt,
            o.Lines.Select(l => new OrderLineResultDto(l.ProductName, l.Qty, l.UnitPrice, l.LineTotal)).ToList())).ToList();
    }

    public async Task<OrderResultDto?> GetByReceiptAsync(string receipt)
    {
        var o = await _db.Orders.Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.ReceiptNumber == receipt.Trim() && !x.IsDeleted);
        if (o == null) return null;
        return new OrderResultDto(o.Id, o.ReceiptNumber, o.TotalAmount, o.PaidCash, o.PaidInstaPay, o.CreatedAt,
            o.Lines.Select(l => new OrderLineResultDto(l.ProductName, l.Qty, l.UnitPrice, l.LineTotal)).ToList());
    }

    private async Task<string> NextReceiptAsync()
    {
        var prefix = "CSF-" + DateTime.UtcNow.ToString("yyyyMMdd") + "-";
        var last = await _db.Orders.Where(o => o.ReceiptNumber.StartsWith(prefix))
            .OrderByDescending(o => o.ReceiptNumber).Select(o => o.ReceiptNumber).FirstOrDefaultAsync();
        int n = 1;
        if (last != null && last.Length > prefix.Length && int.TryParse(last[prefix.Length..], out var x)) n = x + 1;
        return prefix + n.ToString("D4");
    }
}
