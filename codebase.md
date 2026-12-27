# FashionStore — Codebase Architecture & Engineering Guide

> **Tài liệu nguồn chân lý (Source of Truth)** cho toàn bộ hệ thống **FashionStore** — website thương mại điện tử thời trang đương đại tích hợp trải nghiệm sản phẩm 3D (`.glb`), xác thực Gmail OTP, thanh toán COD & VietQR, thông báo email giao dịch tự động, **trợ lý AI FS (chat & giọng nói `vi-VN`, chế độ bản nháp Draft-Only cho cả khách hàng và quản trị)** và trang quản trị (`/admin-preview`).
>
> *Phân tích trực tiếp từ mã nguồn thực tế (`graphify` structural inventory + `documentation-and-adrs` + `context-engineering`).*

---

## 1. Tổng quan & Công nghệ sử dụng (Tech Stack)

| Thành phần | Công nghệ & Phiên bản | Vai trò chính |
|---|---|---|
| **Backend API** | `.NET 9.0` (`net9.0`), ASP.NET Core Web API | REST API `/api/v1/*`, Auth/OTP, nghiệp vụ đơn hàng, quản trị kho & vận chuyển |
| **ORM & Database** | `Entity Framework Core` + `Npgsql.EntityFrameworkCore.PostgreSQL 9.0.4` | Kết nối PostgreSQL trên Supabase, transaction + row locking (`FOR UPDATE`) |
| **Bảo mật & Auth** | `JwtBearer 9.0.22`, `Microsoft.Extensions.Identity.Core 9.0.22`, `System.IdentityModel.Tokens.Jwt 8.23.0` | Access Token JWT (15 phút), Refresh Token cookie `HttpOnly`, băm mật khẩu & OTP |
| **Storage 2D / 3D** | Supabase Storage REST API (`SupabaseStorageService`) | Lưu ảnh sản phẩm & mô hình `.glb` tại 2 bucket riêng |
| **Email Service** | `EmailService` (.NET built-in `HttpClient` + `SmtpClient`) | Gửi OTP & email đơn hàng qua **Brevo HTTPS API** (mặc định), hỗ trợ SMTP/Resend |
| **AI Agent (FS)** | Google Gemini REST API `v1beta` (`HttpClient` built-in, `IMemoryCache` 5 phút), Web Speech API (`vi-VN`), WebGL orb (`FsOrbCanvas`) & linh vật Cáo FS (`page-mascot` MIT) | Trợ lý chat/giọng nói tách riêng 2 kênh Storefront & Admin; truy vấn DB, điều hướng & điền sẵn bản nháp (Draft-Only) |
| **Frontend Web** | `React 19.3.1`, `Vite 8.3.5`, `React Router DOM 7.18.5` | SPA Khách hàng & Admin Dashboard (`/admin-preview`) |
| **Styling & Motion** | `Tailwind CSS 4.3.4`, `GSAP 3.15.1` (`@gsap/react 2.1.2`), `Motion 14.9.1`, `lucide-react 1.68.0` | Hệ giao diện 60–30–10 `#FCFCF2` / Navy / Cam, chuyển động cuộn trang |
| **3D Graphics** | `Three.js 0.187.0` (`GLTFLoader`, `OrbitControls`, `RoomEnvironment`) | Sân khấu 3D nền trang chủ (`ScrollStage3D`) & trình xem 360° (`ProductModelViewer`) |
| **HTTP Client & Lint** | `Axios 1.21.0`, native `fetch`, `oxlint 1.89.0` | Interceptor tự động refresh token 401, prefetch trang công khai, kiểm tra lint |
| **Triển khai (Deploy)** | Render (Docker `aspnet:9.0`, port `10000`) & Cloudflare Pages | Backend container trên Render; Frontend static SPA + `_headers` trên Cloudflare Pages |

### Kiến trúc tổng thể

```mermaid
flowchart LR
    User["Khách hàng & Admin (Browser)"] --> CF["Cloudflare Pages\nReact 19 + Vite SPA"]
    CF -->|"REST JSON + Fetch Prefetch\nAuthorization: Bearer JWT"| Render["Render Web Service\nASP.NET Core 9.0 Docker :10000"]
    CF <-->|"HttpOnly Cookie refresh_token\nPath: /api/v1/auth"| Render
    Render -->|"Npgsql + EF Core\nRow Lock FOR UPDATE"| PG["Supabase PostgreSQL\n26 Tables + ma_otp_xac_thuc"]
    Render -->|"REST Upload/Delete (apikey)"| Storage["Supabase Storage\nBuckets: ảnh 2D & mo-hinh-3d"]
    Render -->|"HTTPS Port 443 (api-key)"| Brevo["Brevo Email API\nOTP & Trạng thái đơn hàng"]
    Render -->|"HTTPS v1beta (x-goog-api-key)"| Gemini["Google Gemini API\nAI Agent FS (Storefront + Admin)"]
    CF -.->|"Tải trực tiếp ảnh & .glb"| Storage
```

---

## 2. Cấu trúc thư mục Monorepo

```text
FashionStore/
├── codebase.md                                 # Tài liệu kiến trúc toàn dự án (file này)
├── FashionStore.sln                            # Solution Visual Studio / .NET
├── project_work_flow.md                        # Quy trình phối hợp đa skill khi phát triển
├── cdsl.txt                                    # Ghi chú cấu trúc dữ liệu tham chiếu
├── Database/
│   ├── tao_csdl_backend_thoi_trang.sql         # SQL DDL khởi tạo schema PostgreSQL/Supabase
│   └── db.txt                                  # Ghi chú database
├── design-system/fashionstore/
│   └── MASTER.md                               # Spec thiết kế cũ (2026-12-08, đã có drift — xem mục 4.5)
├── Backend/FashionStore.API/
│   ├── Program.cs                              # Cấu hình DI, JWT, CORS, Compression, Middleware
│   ├── Dockerfile                              # Multi-stage build SDK 9.0 -> ASP.NET 9.0 (:10000)
│   ├── appsettings.json                        # Cấu hình mẫu (KHÔNG chứa secret thật)
│   ├── Configurations/                         # AiAgentOptions, EmailOptions, JwtOptions, SupabaseOptions, VietQrOptions
│   ├── Controllers/                            # 11 Public/Customer controllers (gồm AiAgentController) + 9 Admin controllers (gồm AdminBaoCaoController)
│   ├── Data/AppDbContext.cs                    # Mapping 26 DbSet sang bảng snake_case PostgreSQL
│   ├── DTOs/                                   # Request/Response DTOs chia theo miền (AiAgent, Auth, Cart, Email, Orders...)
│   ├── Interfaces/                             # Contracts I*Service (gồm IAiAgentService, IAiStorefrontCacheService)
│   ├── Models/Entities/                        # 26 Entity classes
│   └── Services/                               # Business logic + *ServiceException (gồm AiAgentService, AiStorefrontCacheService, AiSystemPrompts, AiToolDefinitions, AiAgentServiceException)
└── Frontend/FashionStore.Web/
    ├── index.html                              # Shell SSR-like fallback + early __FS_PREFETCH__
    ├── vite.config.js                          # React + Tailwind v4 + inlineCssPlugin (bảo toàn CSS asset)
    ├── package.json                            # Scripts & dependencies
    ├── public/
    │   ├── _headers                            # Cache headers chống stale-chunk MIME text/html trên Cloudflare Pages
    │   └── mascots/                            # Sprite linh vật Cáo FS MIT (fox-directions.webp, fox-reactions.webp, LICENSE-page-mascot.txt)
    └── src/
        ├── App.jsx                             # Định tuyến Guest / Customer / Admin + lazyWithRetry
        ├── main.jsx                            # Entry point + bắt sự kiện vite:preloadError
        ├── index.css                           # Tailwind import + primitives (.bento-card, .fs-glass-pill, animations)
        ├── styles/tokens.css                   # @theme tokens chuẩn 60–30–10 (#FCFCF2, #162A45, #C94D14)
        ├── api/                                # axiosClient.js (interceptor 401) & tokenStore.js
        ├── contexts/                           # AuthContext.jsx, CartContext.jsx, AiAgentContext.jsx, aiAgentContextValue.js
        ├── hooks/                              # useAiAgent.js (useAiAgent, useAiDraft)
        ├── data/showcaseCatalog.js             # Dữ liệu mẫu & model 3D dự phòng khi API trang chủ chưa trả đủ
        ├── services/                           # 13 API service modules (gồm aiAgentService.js, adminReportService.js)
        ├── utils/                              # formatCurrency, formatDate, mediaType, scrollMemory, lazyWithRetry...
        ├── components/                         # agent (FsChatWidget, FsFoxMascot, FsOrbCanvas, FsDraftBanner, useVoiceRecognition), auth, common, home, layout, order, products, ui, admin/*
        └── pages/                              # auth/*, public/*, admin/*, NotFoundPage.jsx
```

---

## 3. Kiến trúc Backend (`Backend/FashionStore.API`)

### 3.1 Startup Pipeline & Dependency Injection (`Program.cs`)
1. **Compression & Controllers**: Bật `AddResponseCompression(EnableForHttps = true)` và `AddControllers()`.
2. **PostgreSQL (`AppDbContext`)**: Đọc `ConnectionStrings:DefaultConnection` qua Npgsql. *Bắt buộc throw ngay khi khởi động nếu thiếu connection string hoặc `Jwt:Secret` (< 32 byte Base64).*
3. **JWT Bearer (`JwtBearerDefaults.AuthenticationScheme`)**:
   - Đặt `options.MapInboundClaims = false` để giữ nguyên tên claim chuẩn (`sub`, `name`, `role`).
   - `ClockSkew = 30s`, `AccessTokenMinutes = 15`, `RefreshTokenDays = 7`.
4. **CORS (`FrontendPolicy`)**:
   - Cho phép `http(s)://localhost:*`, `127.0.0.1:*`.
   - Cho phép mọi domain & preview subdomain `*.pages.dev` (Cloudflare Pages).
   - Cho phép các origin khai báo trong `Cors:AllowedOrigins`.
   - Bật `.AllowCredentials()` phục vụ gửi/nhận cookie `refresh_token`.
5. **Memory Cache, Typed `HttpClient` & Options**:
   - `AddMemoryCache()` phục vụ cache 5 phút dữ liệu phổ biến cho AI Storefront, cooldown/khám phá model Gemini và ghi nhớ cấu hình `thinkingConfig`.
   - `SupabaseOptions` + `AddHttpClient<ISupabaseStorageService, SupabaseStorageService>()`
   - `EmailOptions` + `AddHttpClient<IEmailService, EmailService>()`
   - `AiAgentOptions` + `AddHttpClient<IAiAgentService, AiAgentService>()` + `IAiStorefrontCacheService` (`AiStorefrontCacheService`)
   - `VietQrOptions`
   - `IPasswordHasher<NguoiDung>` (`PasswordHasher<NguoiDung>`) + toàn bộ scoped domain services (`IOtpService`, `IAuthService`, `IDonHangService`, `IQuanTriDonHangService`, `IHuyDonHangService`, `IThanhToanService`, `ITonKhoService`, `IAnhSanPhamService`, ...).

### 3.2 Toàn bộ REST API Endpoints (`/api/v1`)

#### A. Public & Customer Endpoints
| Controller | Route gốc | Quyền | Endpoints chính |
|---|---|---|---|
| `AuthController` | `/api/v1/auth` | Anonymous / Authorize | `POST gui-otp-dang-ky`, `POST dang-ky`, `POST quen-mat-khau/gui-otp`, `POST quen-mat-khau/dat-lai`, `POST dang-nhap`, `POST lam-moi-token`, `POST dang-xuat`, `GET toi` (Authorize) |
| `ProductsController` | `/api/v1/san-pham` | `AllowAnonymous` | `GET /` (lọc, phân trang, tìm kiếm, `coMoHinh3D`), `GET noi-bat`, `GET moi-nhat`, `GET {slug}` |
| `CategoriesController` | `/api/v1/danh-muc` | Anonymous đọc / Admin ghi | `GET /`, `GET {slug}`, `POST /`, `PUT {id}`, `DELETE {id}` |
| `ThuongHieuController` | `/api/v1/thuong-hieu` | `AllowAnonymous` | `GET /`, `GET {slug}` |
| `KichCoController` | `/api/v1/kich-co` | `AllowAnonymous` | `GET /` |
| `MauSacController` | `/api/v1/mau-sac` | `AllowAnonymous` | `GET /` |
| `GioHangController` | `/api/v1/gio-hang` | `khach_hang` | `GET /`, `POST items`, `PUT items/{id}`, `DELETE items/{id}`, `DELETE /` |
| `DiaChiController` | `/api/v1/dia-chi` | `khach_hang` | `GET /`, `POST /`, `PUT {id}`, `PUT {id}/mac-dinh`, `DELETE {id}` |
| `DonHangController` | `/api/v1/don-hang` | `khach_hang` | `POST checkout`, `GET /`, `GET {donHangId}`, `PUT {donHangId}/huy` |
| `HealthController` | `/api/v1/health` | `AllowAnonymous` | `GET /` (API status), `GET database` (`CanConnectAsync`) |
| `AiAgentController` | `/api/v1/ai-agent` | `AllowAnonymous` (Storefront) | `POST storefront/chat` (tự gắn `khach_hang` nếu có JWT; cache 5 phút cho câu hỏi phổ biến) |

#### B. Admin Endpoints (`[Authorize(Roles = "quan_tri_vien")]`)
| Controller | Route gốc | Endpoints chính |
|---|---|---|
| `AiAgentController` | `/api/v1/ai-agent` | `POST admin/chat` (truy vấn đọc/SELECT, điều hướng & điền bản nháp quản trị) |
| `AdminBaoCaoController` | `/api/v1/admin/bao-cao` | `GET tong-quan` (báo cáo tổng quan doanh thu/đơn hàng theo kỳ) |
| `AdminSanPhamController` | `/api/v1/admin/san-pham` | `GET /`, `GET {id}`, `POST /`, `PUT {id}`, `PATCH {id}/trang-thai`, `POST {id}/bien-the` |
| `AdminBienTheController` | `/api/v1/admin/bien-the` | `PUT {id}`, `DELETE {id}` |
| `AdminAnhSanPhamController` | `/api/v1/admin` | `GET san-pham/{id}/anh`, `POST san-pham/{id}/anh` (upload ảnh 2D hoặc `.glb`), `DELETE anh-san-pham/{anhId}`, `PUT anh-san-pham/{anhId}/anh-chinh` |
| `AdminTonKhoController` | `/api/v1/admin/kho` | `GET /`, `GET bien-the/{id}`, `GET bien-the/{id}/lich-su`, `POST .../nhap`, `POST .../xuat`, `PUT .../dieu-chinh` |
| `QuanTriDonHangController` | `/api/v1/admin/don-hang` | `GET /`, `GET {id}`, `PUT {id}/trang-thai`, `PUT {id}/van-chuyen`, `PUT {id}/xac-nhan-chuyen-khoan`, `PUT {id}/xac-nhan-da-giao`, `PUT {id}/huy` |
| `AdminThuongHieuController` | `/api/v1/admin/thuong-hieu` | `GET /`, `POST /`, `PUT {id}`, `DELETE {id}` |
| `AdminKichCoController` | `/api/v1/admin/kich-co` | `GET /`, `POST /`, `PUT {id}`, `DELETE {id}` |
| `AdminMauSacController` | `/api/v1/admin/mau-sac` | `GET /`, `POST /`, `PUT {id}`, `DELETE {id}` |

### 3.3 Cơ sở dữ liệu PostgreSQL (26 Entities trong `AppDbContext.cs`)
Toàn bộ bảng dùng tên `snake_case` ở schema `public`, khóa chính `UUID` (`gen_random_uuid()`), thời gian `timestamp with time zone`. **Dự án không dùng thư mục EF `Migrations/`** — schema gốc quản lý qua `Database/tao_csdl_backend_thoi_trang.sql`, riêng bảng `ma_otp_xac_thuc` được `OtpService` tự động tạo an toàn bằng `CREATE TABLE IF NOT EXISTS`:

- **Tài khoản & Bảo mật**: `nguoi_dung` (`NguoiDung`), `vai_tro` (`VaiTro`: `khach_hang`, `quan_tri_vien`), `nguoi_dung_vai_tro` (`NguoiDungVaiTro`), `phien_dang_nhap` (`PhienDangNhap`), `dia_chi_giao_hang` (`DiaChiGiaoHang`), `ma_otp_xac_thuc` (`MaOtpXacThuc`).
- **Danh mục & Sản phẩm**: `danh_muc` (`DanhMuc`), `thuong_hieu` (`ThuongHieu`), `kich_co` (`KichCo`), `mau_sac` (`MauSac`), `san_pham` (`SanPham`), `bien_the_san_pham` (`BienTheSanPham`), `anh_san_pham` (`AnhSanPham`), `lich_su_ton_kho` (`LichSuTonKho`).
- **Mua sắm & Đơn hàng**: `gio_hang` (`GioHang`), `gio_hang_chi_tiet` (`GioHangChiTiet`), `ma_giam_gia` (`MaGiamGia`), `lich_su_su_dung_ma_giam_gia` (`LichSuSuDungMaGiamGia`), `don_hang` (`DonHang`), `chi_tiet_don_hang` (`ChiTietDonHang`), `thanh_toan` (`ThanhToan`), `van_chuyen` (`VanChuyen`), `lich_su_trang_thai_don_hang` (`LichSuTrangThaiDonHang`).
- **Tương tác & Nhật ký**: `san_pham_yeu_thich` (`SanPhamYeuThich`), `danh_gia_san_pham` (`DanhGiaSanPham`), `nhat_ky_quan_tri` (`NhatKyQuanTri`).

### 3.4 Nghiệp vụ, Bảo mật & Luồng xử lý quan trọng

#### Auth, Refresh Token Rotation & Chống CSRF
- Access Token lưu **trong RAM JavaScript** (`tokenStore.js`, không lưu `localStorage`), Refresh Token gửi qua cookie `refresh_token` (`HttpOnly`, `Secure`, `SameSite=None`, `Path=/api/v1/auth`).
- Hai endpoint cookie (`/lam-moi-token`, `/dang-xuat`) yêu cầu header tùy chỉnh `X-Auth-Action: 1` và kiểm tra chặt `Origin` chống CSRF.
- Khi `/lam-moi-token` phát hiện refresh token đã thu hồi bị dùng lại, `AuthService` thu hồi **toàn bộ phiên đăng nhập** của người dùng đó và trả `401`.

#### Xác thực Gmail OTP (Đăng ký & Quên mật khẩu)
- `OtpService` dùng `RandomNumberGenerator.GetInt32(100000, 1000000)` tạo mã 6 chữ số và chỉ lưu mã băm `HMAC-SHA256` (key từ `Jwt:Secret`), tuyệt đối không lưu OTP thô trong DB.
- Hiệu lực OTP: **5 phút** (`OtpExpireMinutes`), thời gian chờ gửi lại: **60 giây** (`OtpResendCooldownSeconds`), giới hạn nhập sai: **5 lần** (so sánh constant-time `CryptographicOperations.FixedTimeEquals`).
- Đăng ký bắt buộc địa chỉ `@gmail.com` để chứng minh Gmail có thật; xác thực thành công đặt `EmailDaXacMinh = true`.
- Đặt lại mật khẩu qua OTP thành công sẽ cập nhật `MatKhauHash` và thu hồi mọi `PhienDangNhap` cũ.

#### Luồng trạng thái Đơn hàng, Vận chuyển, Kho & Email tự động

```mermaid
stateDiagram-v2
    [*] --> cho_xac_nhan: Khách Checkout (Giữ/trừ kho + Email đơn mới)
    cho_xac_nhan --> da_xac_nhan: Admin Xác nhận đơn (+ Email)
    da_xac_nhan --> dang_chuan_bi: Admin Chuẩn bị hàng (+ Email)
    dang_chuan_bi --> dang_chuan_bi: Bàn giao vận chuyển da_lay_hang (+ Email mã vận đơn)
    dang_chuan_bi --> dang_giao: Vận chuyển dang_giao (+ Email)
    dang_giao --> dang_giao: Giao thất bại giao_that_bai -> giao lại da_lay_hang (+ Email)
    dang_giao --> da_giao: COD qua /xac-nhan-da-giao\nOnline qua /van-chuyen (da_thanh_toan)\n(+ Email giao thành công)
    cho_xac_nhan --> da_huy: Khách hoặc Admin hủy (Hoàn kho + Email)
    da_xac_nhan --> da_huy: Khách hoặc Admin hủy (Hoàn kho + Email)
    dang_chuan_bi --> da_huy: Admin hủy nếu chưa thanh toán (Hoàn kho + Email)
```

- **Khóa dòng & Idempotency**: `DonHangService`, `QuanTriDonHangService`, `ThanhToanService`, `HuyDonHangService` sử dụng `SELECT ... FROM public.* WHERE id = ... FOR UPDATE` trong transaction để tránh race condition trừ/hoàn kho và đảm bảo an toàn khi bấm lặp nút thanh toán/giao hàng/hủy đơn.
- **Email giao dịch tự động (`EmailService`)**:
  - Hỗ trợ 3 provider qua cấu hình `Email:Provider`: **`Brevo`** (mặc định — `POST https://api.brevo.com/v3/smtp/email`), `Resend` (`https://api.resend.com/emails`), và `Smtp` (`System.Net.Mail.SmtpClient`).
  - Đối với OTP: gửi thất bại sẽ hủy bản ghi OTP vừa tạo (`HuyOtpAsync`) và trả HTTP `503`.
  - Đối với Đơn hàng & Trạng thái Admin: luôn thực hiện **sau `CommitAsync()`** trong `try/catch` độc lập, lỗi gửi mail chỉ ghi log warning và **không bao giờ làm rollback hoặc lỗi API đơn hàng**.

#### Trợ lý AI Agent FS (Storefront & Admin — Draft-Only, Cache 5 phút & Tối ưu độ trễ)
- **Phân tách 2 kênh & Rate Limit (`AiAgentController.cs`)**:
  - `POST /api/v1/ai-agent/storefront/chat` (`AllowAnonymous`, tự gắn `khachHangId` nếu có JWT role `khach_hang`) phục vụ khách hàng tra cứu sản phẩm, giỏ hàng/địa chỉ/đơn hàng của chính họ.
  - `POST /api/v1/ai-agent/admin/chat` (`[Authorize(Roles = "quan_tri_vien")]`) phục vụ quản trị viên truy vấn đọc/SELECT toàn hệ thống (báo cáo, doanh thu, sản phẩm, kho, đơn hàng, nhật ký...).
  - Giới hạn tần suất in-memory theo user/IP dựa trên `AiAgent:RateLimitPerMinute` (mặc định `25` req/phút).
- **Chống đoán mò, Cách ly dữ liệu & Chống Prompt Injection (`AiSystemPrompts.cs`)**:
  - Mọi số liệu, sản phẩm, giá, màu, size, tồn kho và ID bắt buộc lấy từ database qua tool hoặc bản tóm tắt cache — tuyệt đối không bịa thông tin.
  - Kênh Storefront bị cách ly hoàn toàn khỏi doanh thu, lợi nhuận, giá gốc/giá vốn, tồn kho tổng thể nội bộ, lịch sử nhập/xuất kho, thông tin người dùng khác, nhật ký quản trị, sản phẩm ẩn/nháp/ngừng bán, `/admin-preview`, secret/API key và system prompt.
  - Nội dung đọc từ DB (tên sản phẩm, ghi chú, lý do hủy...) được coi là dữ liệu thuần túy, không thực thi chỉ dẫn nhúng bên trong.
- **Kiến trúc Draft-Only (`AiToolDefinitions.cs`, `AiAgentService.cs`)**:
  - Không cung cấp bất kỳ tool ghi, thêm, sửa, đổi trạng thái hay xóa trực tiếp nào vào database.
  - Khi người dùng yêu cầu thao tác (lọc sản phẩm, thêm giỏ, sửa địa chỉ, thanh toán, hủy đơn, tạo/sửa sản phẩm/danh mục, phiếu kho, xử lý đơn...), backend trả về `AiUiActionDto` (điều hướng + dữ liệu bản nháp) để giao diện mở đúng trang và điền sẵn form cho người dùng tự kiểm tra rồi bấm Lưu / Xác nhận.
- **Cache 5 phút (`AiStorefrontCacheService.cs` / `IMemoryCache`)**:
  - Lưu `AiStorefrontPopularSnapshotDto` (bán chạy, nổi bật/hot, mới về, giảm giá, sản phẩm có 3D, danh mục, thương hiệu, màu sắc, kích cỡ) trong `CacheMinutes` phút (mặc định `5`).
  - `ChatStorefrontAsync` nạp trước bản tóm tắt gọn (`BuildCompactPopularDigest`) nhúng trực tiếp vào Storefront System Prompt giúp trả lời các câu hỏi phổ biến và lấy `danhMucId`/`thuongHieuId`/`slug` điều hướng ngay trong **1 lượt gọi Gemini**.
- **Tối ưu độ trễ & chịu lỗi Gemini (`AiAgentService.cs`)**:
  - Cấu hình `thinkingConfig` tối thiểu theo họ model (`thinkingLevel = "minimal"` cho Gemini `3`/`3.5` Flash, `thinkingBudget = 0` cho `2.5-flash`); tự động retry bỏ `thinkingConfig` và cache cờ 6 giờ nếu model trả `400`.
  - Hạ `maxOutputTokens` xuống `1024`, giới hạn `history` tối đa `10` lượt (`600` ký tự/tin nhắn), và kết thúc vòng lặp sớm khi lượt tool chỉ chứa UI action thuần đã thành công kèm nội dung trả lời (tiết kiệm 1 vòng HTTP Gemini).
  - Tự khám phá danh sách model khả dụng và failover chéo họ model kèm cooldown khi gặp `404`/`429`/`5xx`/timeout.

---

## 4. Kiến trúc Frontend (`Frontend/FashionStore.Web`)

### 4.1 Routing, Phân quyền & Chống lỗi Stale Chunk (`App.jsx`, `lazyWithRetry.js`, `public/_headers`)
- **Trang công khai (không cần đăng nhập)**: `/` (`HomePage`), `/san-pham` (`ProductsPage`), `/san-pham/:slug` (`ProductDetailPage`). *3 trang này import tĩnh để tối ưu LCP; các trang còn lại lazy-load qua `lazyWithRetry`.*
- **Guest Routes (`GuestRoute`)**: `/dang-nhap`, `/dang-ky`, `/quen-mat-khau` (đăng nhập rồi sẽ tự chuyển về `/`).
- **Customer Routes (`ProtectedRoute` role `khach_hang`)**: `/gio-hang`, `/dia-chi`, `/thanh-toan`, `/don-hang`, `/don-hang/:id`, `/tai-khoan`.
- **Admin Routes (`ProtectedRoute` role `quan_tri_vien`)**: `/admin-preview` cùng các route con `san-pham`, `san-pham/them`, `san-pham/:id`, `san-pham/:id/chinh-sua`, `danh-muc`, `thuong-hieu`, `kich-co`, `mau-sac`, `ton-kho`, `ton-kho/:bienTheId`, `don-hang`, `don-hang/:id`, `van-chuyen`.
- **Chống lỗi Cloudflare Pages deploy bản mới**:
  - `public/_headers` tắt cache HTML (`Cache-Control: no-cache`) và cache bất biến cho `/assets/*`.
  - `lazyWithRetry.js` + `main.jsx` (`vite:preloadError`) + `ChunkErrorBoundary.jsx` tự reload trang tối đa 1 lần trong 15s (qua `sessionStorage`) khi chunk JS/CSS hash cũ bị 404 trả về `text/html`.

### 4.2 Tầng API & State (`axiosClient.js`, `AuthContext.jsx`, `CartContext.jsx`)
- `axiosClient.js`: gửi `withCredentials: true`, tự gắn `Authorization: Bearer <token>` từ RAM; khi gặp `401` sẽ gộp mọi request hỏng vào chung 1 `refreshPromise` gọi `/auth/lam-moi-token` rồi retry request gốc.
- `tokenStore.js`: lưu cờ gợi ý phiên `fs_has_session = "1"` trong `localStorage` để khách vãng lai chưa từng đăng nhập không bị gọi `/auth/lam-moi-token` gây lỗi 401 vô ích khi vừa mở web.
- `productService.js`: dùng `fetch()` thuần cho public catalog, ưu tiên đọc `window.__FS_PREFETCH__` do script inline trong `index.html` khởi chạy sớm trên `/san-pham` và `/san-pham/:slug`, đồng thời cache danh mục/thương hiệu/kích cỡ/màu sắc trong 5 phút.

### 4.3 Hệ thống 3D, GSAP & Trải nghiệm Điều hướng
- **Trang chủ kể chuyện không gian 3D (`HomePage.jsx`)**:
  - `ScrollStage3D.jsx`: canvas WebGL cố định phủ viewport (`window.innerWidth x window.innerHeight` chống kéo giãn canvas khi chuyển trang quay lại), đọc `scrollProgressRef` từ GSAP `ScrollTrigger` để di chuyển/xoay mô hình `.glb` và 8 thẻ ảnh sản phẩm quay quanh quỹ đạo; hỗ trợ kéo chuột/tay xoay trực tiếp.
  - Các chương showcase: `DiagonalArcShowcase` (khối bán trong suốt hiển thị đường cong phối cảnh 3D), `HangingRailShowcase` (giá treo móc áo tương tác kèm chế độ Kem/Navy), `TryTheLookShowcase` (xếp lớp phối đồ đa chiều).
- **Trình xem 3D tương tác (`ProductModelViewer.jsx`)**:
  - Tự động chuẩn hóa kích thước & căn đáy mô hình `.glb`, khóa wheel zoom mặc định để không cản trở cuộn trang (chỉ mở khi bật fullscreen hoặc prop `allowWheelZoom`).
  - Hỗ trợ 3 preset ánh sáng **Studio**, **Obsidian**, **Warm** dùng `THREE.NeutralToneMapping` (`exposure: 1.08–1.1`, `scene.environmentIntensity = 0.5`, đèn cân bằng ~1.04) giữ trung thực màu vải gốc của `.glb`.
  - Thu dọn đầy đủ geometry, material, textures, `PMREMGenerator` và WebGL context khi unmount.
- **Trang danh sách (`/san-pham`) & Điều hướng Quay lại chính xác vị trí cũ**:
  - Mặc định load dạng **lưới (`grid`)**, có nút chuyển nhanh sang băng chuyền 3D (`ProductCarousel3D.jsx`).
  - `ProductDetailPage.jsx` có nút **Quay lại** cạnh breadcrumb; kết hợp `scrollMemory.js`, `MainLayout.jsx` (`window.history.scrollRestoration = "manual"`) và `ProductsPage.jsx` để khôi phục đúng `window.scrollY`, trang, bộ lọc và danh sách sản phẩm khi quay lại (`navigationType === "POP"`).

### 4.4 Trợ lý AI FS & Hệ thống Bản nháp (Draft Prefill)
- **State & Hàng đợi bản nháp**: `AiAgentContext.jsx` + `aiAgentContextValue.js` + `hooks/useAiAgent.js` (`useAiAgent`, `useAiDraft`) quản lý chế độ cửa sổ nổi/ghim cạnh phải (`floating` / `docked`), tách riêng lịch sử hội thoại `storefront` và `admin`, cùng hàng đợi `pendingDrafts` tự động áp dụng khi trang đích mount.
- **Giao diện, Giọng nói & Linh vật**: `FsChatWidget.jsx` + `FsChatWidget.css` tích hợp nhập giọng nói Web Speech API (`useVoiceRecognition.js`, ngôn ngữ `vi-VN`), quả cầu sóng WebGL (`FsOrbCanvas.jsx`) và linh vật Cáo FS theo dõi con trỏ chuột (`FsFoxMascot.jsx`, sprite MIT tại `public/mascots/`), được gắn ở cả `MainLayout.jsx` và `AdminLayout.jsx`.
- **Phạm vi điền bản nháp (`FsDraftBanner.jsx` + `useAiDraft`)**:
  - **Storefront**: `ProductsPage`, `ProductDetailPage`, `AddressPage`, `CheckoutPage`, `OrdersPage`, `OrderDetailPage`, `CancelOrderSection`.
  - **Admin**: `DashboardPage`, `AdminProductsPage`, `AdminProductFormPage`, `AdminProductDetailPage`, `AdminCatalogPage`, `AdminInventoryPage`, `AdminInventoryDetailPage`, `AdminInventoryTransactionModal`, `AdminOrdersPage`, `AdminOrderDetailPage`, `AdminOrderActionModal`.

### 4.5 Hệ thống Giao diện & Lưu ý Drift (`tokens.css` vs `MASTER.md`)
- **Bảng màu đang chạy thực tế (`src/styles/tokens.css`, `src/index.css`)**:
  - **60% Nền & Thẻ thống nhất**: `#FCFCF2` (`--color-paper`, `--color-surface`) đồng bộ với thanh menu kính mờ `.fs-glass-pill` (`rgba(252, 252, 242, 0.78)` + `backdrop-filter: blur(14px)`).
  - **30% Navy đậm**: `#162A45` (`--color-surface-dark`, `--color-primary`) cho các khối nhấn tối, footer, thanh điều hướng đang chọn, Admin sidebar.
  - **10% Cam nổi bật**: `#C94D14` (`--color-accent`) & `#F47C2C` (`--color-flame`) cho giá sản phẩm, badge, nút CTA chính (`Button` `primary`, nút giỏ hàng).
  - **Chữ tương phản cao**: `#0A0A0A` / `#141414`, **không sử dụng màu xanh lá**.
  - Các khối showcase trang chủ dùng nền bán trong suốt (`58%–68%` `#FCFCF2` + `backdrop-blur-md`), **đã bỏ hoàn toàn** nền lưới `.fs-studio-grid` và lớp sáng tròn hover `.fs-tilt-glare`.
- **Cảnh báo doc drift**: `design-system/fashionstore/MASTER.md` vẫn lưu bảng màu nháp cũ (`#F4F5F7` / Cobalt `#2563EB` / Acid Lime `#D9F99D` từ 2026-12-08) — **không còn phản ánh giao diện thực tế**, cần lấy `Frontend/FashionStore.Web/src/styles/tokens.css` làm chuẩn.

---

## 5. Quyết định kiến trúc chính (Key ADRs & Rationale)

1. **Dùng Built-in `HttpClient` + `SmtpClient` cho Email thay vì cài thêm NuGet (như MailKit/Brevo SDK)**:
   - Tránh phụ thuộc package ngoài và build được ngoại tuyến (`dotnet build --no-restore`); tích hợp thẳng 3 provider (`Brevo`, `Resend`, `Smtp`) trong `EmailService.cs`.
2. **Đặt `Brevo` HTTPS API làm nhà cung cấp email mặc định trên Render**:
   - Render Free Web Service thường chặn hoặc timeout kết nối outbound SMTP port `587`/`465`; gọi `https://api.brevo.com/v3/smtp/email` qua HTTPS (`443`) ổn định trên mọi môi trường.
3. **Tự khởi tạo bảng `ma_otp_xac_thuc` bằng `CREATE TABLE IF NOT EXISTS` trong `OtpService`**:
   - Dự án không dùng EF Migrations; tự tạo bảng khi dùng lần đầu tránh lỗi `42P01 relation does not exist` khi deploy lên Supabase PostgreSQL đang chạy mà không đòi hỏi thao tác SQL thủ công.
4. **Inline CSS vào `index.html` nhưng giữ lại file CSS trong `dist/assets/` (`vite.config.js`)**:
   - Đáp ứng cả FCP nhanh (CSS inline trong `<head>`) lẫn dynamic `import()` chunk của Vite trên Cloudflare Pages (nếu xóa file `.css` trong `dist/assets/`, Cloudflare Pages sẽ fallback `/assets/*.css` về `index.html` MIME `text/html` gây lỗi `Unable to preload CSS`).
5. **Tách `fetchPublicJson` + `window.__FS_PREFETCH__` cho API sản phẩm công khai**:
   - Trình duyệt có thể bắt đầu fetch JSON + ảnh chính ngay khi parse `index.html` song song với việc tải JS bundle chính.
6. **Quản lý cuộn `manual` + snapshot state khi `POP` (`MainLayout.jsx` + `scrollMemory.js`)**:
   - Trình duyệt mặc định hay reset hoặc trượt vị trí cuộn khi `ProductsPage` unmount/remount và fetch lại danh sách. Lưu snapshot danh sách + `scrollY` giúp quay lại từ trang chi tiết giữ nguyên 100% vị trí cũ.
7. **AI Agent FS dùng Built-in `HttpClient` gọi Gemini REST `v1beta` + Tách 2 kênh & Draft-Only**:
   - Không cài thêm NuGet SDK bên ngoài để giữ build nhẹ và ngoại tuyến; tách hoàn toàn bộ tool Storefront/Admin, không cấp tool ghi/xóa DB, kết hợp cache 5 phút và `thinkingConfig` tối thiểu để tối ưu tốc độ phản hồi và đảm bảo an toàn.

---

## 6. Biến môi trường, Lệnh phát triển & Triển khai

### 6.1 Biến môi trường Backend (Render Dashboard / User Secrets)
> Lưu ý quy ước .NET: dấu `:` trong JSON đổi thành `__` (hai dấu gạch dưới) trên Render Environment Variables.

| Biến môi trường | Bắt buộc | Ví dụ / Giá trị mặc định | Mô tả |
|---|---|---|---|
| `ASPNETCORE_ENVIRONMENT` | Có (Prod) | `Production` | Chế độ chạy (Development mới bật Swagger & HttpsRedirection) |
| `ConnectionStrings__DefaultConnection` | **Có** | `Host=...;Database=postgres;Username=...;Password=...` | Chuỗi kết nối PostgreSQL / Supabase |
| `Jwt__Secret` | **Có** | `<Base64 >= 32 bytes>` | Khóa ký JWT & HMAC-SHA256 băm OTP |
| `Jwt__Issuer` / `Jwt__Audience` | Có | `FashionStore.API` / `FashionStore.Client` | Có sẵn mặc định trong `appsettings.json` |
| `Supabase__Url` | **Có** | `https://<project>.supabase.co` | Base URL Supabase Storage |
| `Supabase__SecretKey` | **Có** | `<service_role hoặc sb_secret_...>` | Quyền upload/xóa file trên Storage |
| `Supabase__BucketName` | Có | `<tên bucket ảnh 2D>` | Bucket chứa ảnh sản phẩm |
| `Supabase__Model3DBucketName` | Có | `mo-hinh-3d` | Bucket chứa tệp mô hình `.glb` |
| `Email__Provider` | Có | `Brevo` (`Brevo` \| `Resend` \| `Smtp`) | Nhà cung cấp gửi mail (mặc định `Brevo`) |
| `Email__ApiKey` | **Có (Brevo/Resend)** | `xkeysib-...` | API Key v3 từ Brevo (**lưu ý: `xkeysib-`, không dùng SMTP key `xsmtpsib-`**) |
| `Email__FromEmail` | **Có** | `<email đã xác minh Sender trên Brevo>` | Email hiển thị người gửi |
| `Email__FromName` | Nên đặt | `FashionStore` | Tên thương hiệu hiển thị trong hộp thư |
| `Email__FrontendBaseUrl` | Nên đặt | `https://fashionstore-6aw.pages.dev` | Link gắn vào nút theo dõi đơn trong email |
| `Email__Host` / `Port` / `Username` / `Password` | Chỉ khi `Provider=Smtp` | `smtp.gmail.com` / `587` | Dùng App Password 16 ký tự nếu dùng Gmail SMTP |
| `VietQr__MaNganHang`, `SoTaiKhoan`, `ChuTaiKhoan` | Có | `VCB` / `1060862045` / `TRAN MINH SI` | Cấu hình tạo mã QR thanh toán VietQR |
| `AiAgent__ApiKey` | **Có (AI FS)** | `AIza...` | Google Gemini API Key dùng cho trợ lý AI FS (truyền qua header `x-goog-api-key`) |
| `AiAgent__Model` / `CacheMinutes` | Tùy chọn | `gemini-3.5-flash-preview` / `5` | Model Gemini và thời gian cache (phút) dữ liệu phổ biến trên Storefront |
| `AiAgent__RateLimitPerMinute` / `MaxToolRounds` / `TimeoutSeconds` | Tùy chọn | `25` / `5` / `30` | Giới hạn request/phút, số vòng gọi tool tối đa và timeout (giây) cho AI Agent |
| `Cors__AllowedOrigins__0`... | Tùy chọn | `https://fashionstore-6aw.pages.dev` | Bổ sung ngoài wildcard `*.pages.dev` và `localhost` |

### 6.2 Biến môi trường Frontend (Cloudflare Pages / `.env`)
| Biến môi trường | Mô tả |
|---|---|
| `VITE_API_BASE_URL` | Base URL Backend API bao gồm `/api/v1`, ví dụ: `https://fashionstore-0utw.onrender.com/api/v1` |

### 6.3 Lệnh Build, Chạy & Kiểm tra

```powershell
# Backend (d:\Study\TMDT\FashionStore\Backend\FashionStore.API)
dotnet restore
dotnet build --no-restore
dotnet run --launch-profile https

# Frontend (d:\Study\TMDT\FashionStore\Frontend\FashionStore.Web)
npm install
npm run dev       # http://localhost:5173 (strictPort)
npm run lint      # oxlint
npm run build     # vite build -> dist/
npm run preview   # xem thử bản build production
```

---

## 7. Lưu ý kỹ thuật & Điểm cần tránh (Known Gotchas)

1. **Không commit secret vào `appsettings.json` hoặc `.env`**: Production đọc qua Render Environment Variables / User Secrets.
2. **Brevo API Key vs SMTP Key**: Code gọi HTTP REST API v3 nên `Email__ApiKey` bắt buộc là key bắt đầu bằng `xkeysib-...` và `Email__FromEmail` phải được verify tại **Brevo -> Senders**.
3. **Không xóa file CSS trong `dist/assets/`**: Giữ nguyên behavior của `inlineCssPlugin` trong `vite.config.js` để `preload-helper` của Vite load được chunk CSS trên Cloudflare Pages.
4. **Không tự thêm EF Core Migrations trừ khi thống nhất đồng bộ DB**: Database Supabase đang vận hành từ script `Database/tao_csdl_backend_thoi_trang.sql`.
5. **Email đơn hàng không được làm hỏng Transaction**: Mọi lời gọi `_emailService.GuiEmailDonHangMoiAsync` / `GuiEmailCapNhatDonHangAsync` phải nằm **sau `await transaction.CommitAsync(...)`** và có `try/catch` riêng.
6. **Cảnh báo `oxlint` sẵn có**: Chạy `npm run lint` hiện có 0 error và 3 warning từ trước tại `AuthContext.jsx` (`useAuth`) và `CartContext.jsx` (`useCart`, `set-state-in-effect`) — không thêm warning mới ở các file khác.
7. **Không thêm lại widget bên thứ 3 hay lớp nền lưới**: Widget thử đồ Anywear (`loadAnywearWidget.js`), lớp lưới `.fs-studio-grid` và lớp glow `.fs-tilt-glare` đã được loại bỏ có chủ đích theo yêu cầu sản phẩm.
8. **Không chạy song song tool EF Core bằng `Task.WhenAll` trong `AiAgentService.cs`**: Các tool truy vấn dữ liệu dùng chung 1 instance `AppDbContext` Scoped (EF Core không thread-safe trên cùng 1 `DbContext`), nên bắt buộc thực thi tuần tự trong vòng lặp tool.
9. **Giữ nguyên tắc Draft-Only & bảo mật `AiAgent:ApiKey`**: Không bổ sung tool tự ghi/sửa/xóa DB cho AI Agent (mọi thay đổi dữ liệu phải qua nút xác nhận của người dùng trên UI) và không commit `AiAgent:ApiKey` thật vào `appsettings.json`.
