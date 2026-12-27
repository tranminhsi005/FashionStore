using FashionStore.API.DTOs.Images;
using FashionStore.API.Interfaces;
using FashionStore.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/admin")]
    [Authorize(Roles = "quan_tri_vien")]
    public class AdminAnhSanPhamController : ApiControllerBase
    {
        private readonly IAnhSanPhamService _service;

        public AdminAnhSanPhamController(IAnhSanPhamService service)
        {
            _service = service;
        }

        // GET: api/v1/admin/san-pham/{sanPhamId}/anh
        [HttpGet("san-pham/{sanPhamId:guid}/anh")]
        public Task<IActionResult> LayDanhSach(
            Guid sanPhamId,
            CancellationToken cancellationToken)
        {
            return ThucThiMessageAsync(async () =>
            {
                var result = await _service.LayDanhSachAsync(sanPhamId, cancellationToken);
                return Ok(result);
            });
        }

        // POST: api/v1/admin/san-pham/{sanPhamId}/anh
        [HttpPost("san-pham/{sanPhamId:guid}/anh")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(32 * 1024 * 1024)]
        [RequestFormLimits(MultipartBodyLengthLimit = 32 * 1024 * 1024)]
        public async Task<IActionResult> Upload(
            Guid sanPhamId,
            [FromForm] TaoAnhSanPhamRequestDto request,
            CancellationToken cancellationToken)
        {
            try
            {
                var result = await _service.UploadAsync(sanPhamId, request, cancellationToken);
                string message = result.LoaiMedia == "mo_hinh_3d"
                    ? "Upload mô hình 3D thành công."
                    : "Upload ảnh thành công.";

                return Ok(new
                {
                    message,
                    data = result
                });
            }
            catch (AnhSanPhamServiceException ex)
            {
                return StatusCode(ex.StatusCode, new { message = ex.Message });
            }
            catch (HttpRequestException ex)
            {
                return StatusCode(502, new
                {
                    message = "Không thể upload file lên Supabase Storage.",
                    detail = ex.Message
                });
            }
        }

        // DELETE: api/v1/admin/anh-san-pham/{anhId}
        [HttpDelete("anh-san-pham/{anhId:guid}")]
        public Task<IActionResult> Xoa(
            Guid anhId,
            CancellationToken cancellationToken)
        {
            return ThucThiMessageAsync(async () =>
            {
                await _service.XoaAsync(anhId, cancellationToken);
                return Ok(new { message = "Xóa ảnh thành công." });
            });
        }

        // PUT: api/v1/admin/anh-san-pham/{anhId}/anh-chinh
        [HttpPut("anh-san-pham/{anhId:guid}/anh-chinh")]
        public Task<IActionResult> DatAnhChinh(
            Guid anhId,
            CancellationToken cancellationToken)
        {
            return ThucThiMessageAsync(async () =>
            {
                await _service.DatAnhChinhAsync(anhId, cancellationToken);
                return Ok(new { message = "Đã cập nhật ảnh đại diện sản phẩm." });
            });
        }
    }
}
