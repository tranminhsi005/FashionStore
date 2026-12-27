using FashionStore.API.DTOs.Orders;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/don-hang")]
    [Authorize(Roles = "khach_hang")]
    public class DonHangController : ApiControllerBase
    {
        private readonly IDonHangService _donHangService;
        private readonly IHuyDonHangService _huyDonHangService;

        public DonHangController(
            IDonHangService donHangService,
            IHuyDonHangService huyDonHangService)
        {
            _donHangService = donHangService;
            _huyDonHangService = huyDonHangService;
        }

        private Task<IActionResult> ThucThiVoiNguoiDungAsync(
            string errorTitle,
            Func<Guid, Task<IActionResult>> action)
        {
            if (!TryLayNguoiDungId(out Guid nguoiDungId))
            {
                return Task.FromResult<IActionResult>(Unauthorized());
            }

            return ThucThiProblemAsync(() => action(nguoiDungId), errorTitle);
        }

        // PUT: api/v1/don-hang/{donHangId}/huy
        [HttpPut("{donHangId:guid}/huy")]
        public Task<IActionResult> KhachHangHuyDon(
            Guid donHangId,
            [FromBody] HuyDonHangRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync("Không thể hủy đơn hàng", async nguoiDungId =>
            {
                var ketQua = await _huyDonHangService.KhachHangHuyAsync(
                    nguoiDungId, donHangId, request, cancellationToken);
                return Ok(ketQua);
            });
        }

        // POST: api/v1/don-hang/checkout
        [HttpPost("checkout")]
        public Task<IActionResult> TaoDonHang(
            [FromBody] TaoDonHangRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync("Không thể tạo đơn hàng", async nguoiDungId =>
            {
                var ketQua = await _donHangService.TaoDonHangAsync(
                    nguoiDungId, request, cancellationToken);
                return StatusCode(StatusCodes.Status201Created, ketQua);
            });
        }

        // GET: api/v1/don-hang
        [HttpGet]
        public Task<IActionResult> LayDanhSachDonHang(
            [FromQuery] int trang = 1,
            [FromQuery] int kichThuocTrang = 10,
            [FromQuery] string? trangThai = null,
            CancellationToken cancellationToken = default)
        {
            return ThucThiVoiNguoiDungAsync("Không thể lấy danh sách đơn hàng", async nguoiDungId =>
            {
                var ketQua = await _donHangService.LayDanhSachCuaToiAsync(
                    nguoiDungId, trang, kichThuocTrang, trangThai, cancellationToken);
                return Ok(ketQua);
            });
        }

        // GET: api/v1/don-hang/{donHangId}
        [HttpGet("{donHangId:guid}")]
        public async Task<IActionResult> LayChiTietDonHang(
            Guid donHangId,
            CancellationToken cancellationToken)
        {
            if (!TryLayNguoiDungId(out Guid nguoiDungId))
            {
                return Unauthorized();
            }

            var ketQua = await _donHangService.LayChiTietCuaToiAsync(
                nguoiDungId, donHangId, cancellationToken);

            if (ketQua == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng." });
            }

            return Ok(ketQua);
        }
    }
}
