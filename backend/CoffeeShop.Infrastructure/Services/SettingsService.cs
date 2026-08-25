using CoffeeShop.Application.DTOs;
using CoffeeShop.Domain.Entities;
using CoffeeShop.Domain.Enums;
using CoffeeShop.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace CoffeeShop.Infrastructure.Services;

public class SettingsService
{
    private readonly AppDbContext _db;
    public SettingsService(AppDbContext db) => _db = db;

    public async Task<SettingsDto> GetAsync()
    {
        var s = await _db.SystemSettings.FirstAsync(x => x.Id == 1);
        return new SettingsDto(s.CenterName, s.CenterPhone, s.LogoPath, s.LoginBackgroundPath, s.HomeBackgroundPath,
            s.IconTheme, s.SplitPaymentEnabled, s.QrOnReceipt);
    }

    public async Task UpdateAsync(UpdateSettingsDto dto)
    {
        var s = await _db.SystemSettings.FirstAsync(x => x.Id == 1);
        s.CenterName = dto.CenterName;
        s.CenterPhone = dto.CenterPhone;
        s.IconTheme = dto.IconTheme;
        s.SplitPaymentEnabled = dto.SplitPaymentEnabled;
        s.QrOnReceipt = dto.QrOnReceipt;
        s.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task SetMediaAsync(string type, string? path)
    {
        var s = await _db.SystemSettings.FirstAsync(x => x.Id == 1);
        if (type == "logo") s.LogoPath = path;
        else if (type == "loginBg") s.LoginBackgroundPath = path;
        else if (type == "homeBg") s.HomeBackgroundPath = path;
        s.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task<List<UserDto>> UsersAsync() =>
        await _db.Users.Where(u => !u.IsDeleted)
            .Select(u => new UserDto(u.Id, u.Username, u.DisplayName, u.Role.ToString(), u.IsActive)).ToListAsync();

    public async Task CreateUserAsync(CreateUserDto dto)
    {
        if (await _db.Users.AnyAsync(u => u.Username == dto.Username.Trim() && !u.IsDeleted))
            throw new InvalidOperationException("اسم المستخدم مستخدم");
        var role = dto.Role.Equals("Owner", StringComparison.OrdinalIgnoreCase) ? UserRole.Owner : UserRole.Cashier;
        _db.Users.Add(new AppUser
        {
            Username = dto.Username.Trim(),
            DisplayName = dto.DisplayName.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = role,
            IsActive = true
        });
        await _db.SaveChangesAsync();
    }

    public async Task ToggleUserAsync(int id)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted)
            ?? throw new InvalidOperationException("المستخدم غير موجود");
        if (u.Username == "owner") throw new InvalidOperationException("لا يمكن تعطيل المالك الأساسي");
        u.IsActive = !u.IsActive;
        u.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}
