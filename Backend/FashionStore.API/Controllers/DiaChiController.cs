using FashionStore.API.DTOs.Addresses;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/dia-chi")]
    [Authorize(Roles = "khach_hang")]
    public class DiaChiController : ApiControllerBase
    {
        private readonly IDiaChiService _service;

        public DiaChiController(IDiaChiService service)
        {
            _service = service;
        }

        private Task<IActionResult> ThucThiVoiNguoiDungAsync(
            Func<Guid, Task<IActionResult>> action)
        {
            if (!TryLayNguoiDungId(out Guid nguoiDungId))
            {
                return Task.FromResult<IActionResult>(Unauthorized());
            }

            return ThucThiMessageAsync(() => action(nguoiDungId));
        }

        // GET: api/v1/dia-chi
        [HttpGet]
        public Task<IActionResult> LayDanhSach(CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.LayDanhSachAsync(nguoiDungId, cancellationToken);
                return Ok(result);
            });
        }

        // POST: api/v1/dia-chi
        [HttpPost]
        public Task<IActionResult> Tao(
            [FromBody] DiaChiGiaoHangRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.TaoAsync(nguoiDungId, request, cancellationToken);

                return Ok(new
                {
                    message = "Thêm địa chỉ giao hàng thành công.",
                    data = result
                });
            });
        }

        // PUT: api/v1/dia-chi/{id}
        [HttpPut("{id:guid}")]
        public Task<IActionResult> CapNhat(
            Guid id,
            [FromBody] DiaChiGiaoHangRequestDto request,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                var result = await _service.CapNhatAsync(
                    nguoiDungId, id, request, cancellationToken);

                if (result == null)
                {
                    return NotFound(new { message = "Không tìm thấy địa chỉ." });
                }

                return Ok(new
                {
                    message = "Cập nhật địa chỉ thành công.",
                    data = result
                });
            });
        }

        // PUT: api/v1/dia-chi/{id}/mac-dinh
        [HttpPut("{id:guid}/mac-dinh")]
        public Task<IActionResult> DatMacDinh(
            Guid id,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                bool thanhCong = await _service.DatMacDinhAsync(
                    nguoiDungId, id, cancellationToken);

                if (!thanhCong)
                {
                    return NotFound(new { message = "Không tìm thấy địa chỉ." });
                }

                return Ok(new { message = "Đã đặt địa chỉ mặc định." });
            });
        }

        // DELETE: api/v1/dia-chi/{id}
        [HttpDelete("{id:guid}")]
        public Task<IActionResult> Xoa(
            Guid id,
            CancellationToken cancellationToken)
        {
            return ThucThiVoiNguoiDungAsync(async nguoiDungId =>
            {
                bool thanhCong = await _service.XoaAsync(
                    nguoiDungId, id, cancellationToken);

                if (!thanhCong)
                {
                    return NotFound(new { message = "Không tìm thấy địa chỉ." });
                }

                return Ok(new { message = "Đã xóa địa chỉ giao hàng." });
            });
        }
    }
}
