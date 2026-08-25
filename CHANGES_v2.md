# Coffee Shop v2 — الملفات المعدّلة

## Backend
- Domain/Entities/Entities.cs (ImagePath للتصنيفات، MenuBackgroundPath، SortOrder للصنف)
- Application/DTOs/Dtos.cs
- Infrastructure/Services/CatalogService.cs (CRUD كامل + صور + ترتيب)
- Infrastructure/Services/ShiftService.cs (تقرير جديد)
- Infrastructure/Services/SettingsService.cs (menuBg)
- Api/Controllers/Controllers.cs

## Frontend
- pages/InventoryPage.tsx (مركز الأصناف)
- pages/MenuPage.tsx (المنيو + فلترة مطوية + طباعة)
- pages/HomePage.tsx
- pages/SettingsPage.tsx (صور فقط، بدون أصناف)
- pages/CloseShiftPage.tsx (تقرير منظّم)
- layouts/Layout.tsx

## ملاحظة قاعدة البيانات
عند أول تشغيل بعد التحديث، احذف coffeeshop.db إن فشل EnsureCreated بسبب أعمدة جديدة، أو أعد إنشاء القاعدة.
