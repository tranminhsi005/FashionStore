using FashionStore.API.DTOs.Products;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers.Admin
{
    [ApiController]
    [Route("api/v1/admin/bien-the")]
    [Authorize(Roles = "quan_tri_vien")]
    public class AdminBienTheController : ApiControllerBase
    {
        private readonly ISanPhamService _service;

        public AdminBienTheController(ISanPhamService service)
        {
            _service = service;
        }

        // PUT: api/v1/admin/bien-the/{id}
        [HttpPut("{id:guid}")]
        public Task<IActionResult> CapNhat(
            Guid id,
            [FromBody] CapNhatBienTheRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _service.CapNhatBienTheAsync(id, dto, cancellationToken);

                if (ketQua == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Không tìm thấy biến thể."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Cập nhật biến thể thành công.",
                    data = ketQua
                });
            });
        }

        // DELETE: api/v1/admin/bien-the/{id}
        [HttpDelete("{id:guid}")]
        public Task<IActionResult> NgungBan(
            Guid id,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                bool ketQua = await _service.NgungBienTheAsync(id, cancellationToken);

                if (!ketQua)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Không tìm thấy biến thể."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Đã ngừng kinh doanh biến thể."
                });
            });
        }
    }
}
