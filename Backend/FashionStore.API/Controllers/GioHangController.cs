using FashionStore.API.DTOs.Cart;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/gio-hang")]
    [Authorize(Roles = "khach_hang")]
    public class GioHangController : ApiControllerBase
    {
        private readonly IGioHangService _service;

        public GioHangController(IGioHangService service)
        {
            _service = service;
        }

        private Task<IActionResult> ThucThiVoiNguoiDungAsync(
            Func<Guid, Task<IActionResult>> action)
        {
            if (!TryLayNguoiDungId(out Guid nguoiDungId))
            {
                return Task.FromResult<IActionResult>(Unauthorized(new
                {
                    message = "Không xác định được người dùng."
                }));
            }

            return ThucThiMessageAsync(() => action(nguoiDungId));
        }

        // GET: api/v1/gio-hang
        [HttpGet]
        public Task<IActionResult> LayGioHang(CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.LayGioHangAsync(nguoiDungId, cancellationToken);
                return Ok(result);
            });
        }

        // POST: api/v1/gio-hang/items
        [HttpPost("items")]
        public Task<IActionResult> ThemVaoGioHang(
            [FromBody] ThemVaoGioHangRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.ThemVaoGioHangAsync(
                    nguoiDungId, request, cancellationToken);

                return Ok(new
                {
                    message = "Đã thêm sản phẩm vào giỏ hàng.",
                    data = result
                });
            });
        }

        // PUT: api/v1/gio-hang/items/{id}
        [HttpPut("items/{id:guid}")]
        public Task<IActionResult> CapNhatSoLuong(
            Guid id,
            [FromBody] CapNhatGioHangRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.CapNhatSoLuongAsync(
                    nguoiDungId, id, request, cancellationToken);

                return Ok(new
                {
                    message = "Cập nhật giỏ hàng thành công.",
                    data = result
                });
            });
        }

        // DELETE: api/v1/gio-hang/items/{id}
        [HttpDelete("items/{id:guid}")]
        public Task<IActionResult> XoaSanPham(
            Guid id,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.XoaSanPhamAsync(
                    nguoiDungId, id, cancellationToken);

                return Ok(new
                {
                    message = "Đã xóa sản phẩm khỏi giỏ hàng.",
                    data = result
                });
            });
        }

        // DELETE: api/v1/gio-hang
        [HttpDelete]
        public Task<IActionResult> XoaTatCa(CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.XoaTatCaAsync(nguoiDungId, cancellationToken);

                return Ok(new
                {
                    message = "Đã xóa toàn bộ giỏ hàng.",
                    data = result
                });
            });
        }
    }
}
