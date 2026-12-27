using FashionStore.API.DTOs.Products;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers.Admin
{
    [ApiController]
    [Route("api/v1/admin/san-pham")]
    [Authorize(Roles = "quan_tri_vien")]
    public class AdminSanPhamController : ApiControllerBase
    {
        private readonly ISanPhamService _service;

        public AdminSanPhamController(ISanPhamService service)
        {
            _service = service;
        }

        // GET: api/v1/admin/san-pham
        [HttpGet]
        public async Task<IActionResult> LayDanhSach(
            [FromQuery] string? tuKhoa,
            CancellationToken cancellationToken)
        {
            var ketQua = await _service.LayDanhSachAdminAsync(tuKhoa, cancellationToken);

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }

        // GET: api/v1/admin/san-pham/{id}
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> LayChiTiet(
            Guid id,
            CancellationToken cancellationToken)
        {
            var ketQua = await _service.LayChiTietAdminAsync(id, cancellationToken);

            if (ketQua == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Không tìm thấy sản phẩm."
                });
            }

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }

        // POST: api/v1/admin/san-pham
        [HttpPost]
        public Task<IActionResult> Tao(
            [FromBody] TaoSanPhamRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _service.TaoAsync(dto, cancellationToken);

                return StatusCode(201, new
                {
                    success = true,
                    message = "Tạo sản phẩm và biến thể thành công.",
                    data = ketQua
                });
            });
        }

        // PUT: api/v1/admin/san-pham/{id}
        [HttpPut("{id:guid}")]
        public Task<IActionResult> CapNhat(
            Guid id,
            [FromBody] CapNhatSanPhamRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _service.CapNhatAsync(id, dto, cancellationToken);

                if (ketQua == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Không tìm thấy sản phẩm."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Cập nhật sản phẩm thành công.",
                    data = ketQua
                });
            });
        }

        // PATCH: api/v1/admin/san-pham/{id}/trang-thai
        [HttpPatch("{id:guid}/trang-thai")]
        public Task<IActionResult> CapNhatTrangThai(
            Guid id,
            [FromBody] CapNhatTrangThaiSanPhamRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _service.CapNhatTrangThaiAsync(
                    id, dto, cancellationToken);

                if (ketQua == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Không tìm thấy sản phẩm."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Cập nhật trạng thái sản phẩm thành công.",
                    data = ketQua
                });
            });
        }

        // POST: api/v1/admin/san-pham/{id}/bien-the
        [HttpPost("{id:guid}/bien-the")]
        public Task<IActionResult> ThemBienThe(
            Guid id,
            [FromBody] TaoBienTheSanPhamRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _service.ThemBienTheAsync(id, dto, cancellationToken);

                return StatusCode(201, new
                {
                    success = true,
                    message = "Thêm biến thể thành công.",
                    data = ketQua
                });
            });
        }
    }
}
