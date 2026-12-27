using FashionStore.API.DTOs.Orders;
using FashionStore.API.DTOs.Payments;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/admin/don-hang")]
    [Authorize(Roles = "quan_tri_vien")]
    public class QuanTriDonHangController : ApiControllerBase
    {
        private readonly IQuanTriDonHangService _service;
        private readonly IHuyDonHangService _huyDonHangService;
        private readonly IThanhToanService _thanhToanService;

        public QuanTriDonHangController(
            IQuanTriDonHangService service,
            IHuyDonHangService huyDonHangService,
            IThanhToanService thanhToanService)
        {
            _service = service;
            _huyDonHangService = huyDonHangService;
            _thanhToanService = thanhToanService;
        }

        private Task<IActionResult> ThucThiVoiAdminAsync(
            string? errorTitle,
            Func<Guid, Task<IActionResult>> action)
        {
            if (!TryLayNguoiDungId(out Guid adminId))
            {
                return Task.FromResult<IActionResult>(Unauthorized());
            }

            return ThucThiProblemAsync(() => action(adminId), errorTitle);
        }

        // PUT: api/v1/admin/don-hang/{donHangId}/xac-nhan-da-giao
        [HttpPut("{donHangId:guid}/xac-nhan-da-giao")]
        public Task<IActionResult> XacNhanDaGiaoCOD(
            Guid donHangId,
            [FromBody] XacNhanDaGiaoCODRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiAdminAsync("Không thể xác nhận giao hàng và thanh toán", async adminId =>
            {
                var ketQua = await _thanhToanService.XacNhanDaGiaoCODAsync(
                    adminId, donHangId, request, cancellationToken);
                return Ok(ketQua);
            });
        }

        // PUT: api/v1/admin/don-hang/{donHangId}/xac-nhan-chuyen-khoan
        [HttpPut("{donHangId:guid}/xac-nhan-chuyen-khoan")]
        public Task<IActionResult> XacNhanChuyenKhoan(
            Guid donHangId,
            [FromBody] XacNhanChuyenKhoanRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiAdminAsync("Không thể xác nhận thanh toán chuyển khoản", async adminId =>
            {
                var ketQua = await _thanhToanService.XacNhanChuyenKhoanAsync(
                    adminId, donHangId, request, cancellationToken);
                return Ok(ketQua);
            });
        }

        // PUT: api/v1/admin/don-hang/{donHangId}/huy
        [HttpPut("{donHangId:guid}/huy")]
        public Task<IActionResult> AdminHuyDon(
            Guid donHangId,
            [FromBody] HuyDonHangRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiAdminAsync("Không thể hủy đơn hàng", async adminId =>
            {
                var ketQua = await _huyDonHangService.AdminHuyAsync(
                    adminId, donHangId, request, cancellationToken);
                return Ok(ketQua);
            });
        }

        // GET: api/v1/admin/don-hang
        [HttpGet]
        public Task<IActionResult> LayDanhSach(
            [FromQuery] int trang = 1,
            [FromQuery] int kichThuocTrang = 10,
            [FromQuery] string? trangThai = null,
            [FromQuery] string? tuKhoa = null,
            CancellationToken cancellationToken = default)
        {
            return ThucThiProblemAsync(async () =>
            {
                var ketQua = await _service.LayDanhSachAsync(
                    trang, kichThuocTrang, trangThai, tuKhoa, cancellationToken);
                return Ok(ketQua);
            }, "Không thể lấy danh sách đơn hàng");
        }

        // GET: api/v1/admin/don-hang/{donHangId}
        [HttpGet("{donHangId:guid}")]
        public async Task<IActionResult> LayChiTiet(
            Guid donHangId,
            CancellationToken cancellationToken)
        {
            var ketQua = await _service.LayChiTietAsync(donHangId, cancellationToken);

            if (ketQua == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng." });
            }

            return Ok(ketQua);
        }

        // PUT: api/v1/admin/don-hang/{donHangId}/trang-thai
        [HttpPut("{donHangId:guid}/trang-thai")]
        public Task<IActionResult> CapNhatTrangThai(
            Guid donHangId,
            [FromBody] CapNhatTrangThaiDonHangAdminRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiAdminAsync("Không thể cập nhật trạng thái đơn hàng", async adminId =>
            {
                var ketQua = await _service.CapNhatTrangThaiAsync(
                    adminId, donHangId, request, cancellationToken);
                return Ok(ketQua);
            });
        }

        // PUT: api/v1/admin/don-hang/{donHangId}/van-chuyen
        [HttpPut("{donHangId:guid}/van-chuyen")]
        public Task<IActionResult> CapNhatVanChuyen(
            Guid donHangId,
            [FromBody] CapNhatVanChuyenAdminRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiAdminAsync(null, async adminId =>
            {
                var ketQua = await _service.CapNhatVanChuyenAsync(
                    adminId, donHangId, request, cancellationToken);
                return Ok(ketQua);
            });
        }
    }
}
