using FashionStore.API.DTOs.Products;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/san-pham")]
    [AllowAnonymous]
    public class ProductsController : ApiControllerBase
    {
        private const string ProductListCacheControl =
            "public, max-age=30, stale-while-revalidate=120";

        private readonly ISanPhamService _service;

        public ProductsController(ISanPhamService service)
        {
            _service = service;
        }

        // GET: api/v1/san-pham
        [HttpGet]
        public Task<IActionResult> LayDanhSach(
            [FromQuery] SanPhamQueryDto query,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _service.LayDanhSachCongKhaiAsync(
                    query, cancellationToken);
                Response.Headers.CacheControl = ProductListCacheControl;

                return Ok(new
                {
                    success = true,
                    data = ketQua
                });
            });
        }

        // GET: api/v1/san-pham/noi-bat
        [HttpGet("noi-bat")]
        public async Task<IActionResult> LayNoiBat(
            [FromQuery] int soLuong = 8,
            CancellationToken cancellationToken = default)
        {
            var ketQua = await _service.LaySanPhamNoiBatAsync(soLuong, cancellationToken);
            Response.Headers.CacheControl = ProductListCacheControl;

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }

        // GET: api/v1/san-pham/moi-nhat
        [HttpGet("moi-nhat")]
        public async Task<IActionResult> LayMoiNhat(
            [FromQuery] int soLuong = 8,
            CancellationToken cancellationToken = default)
        {
            var ketQua = await _service.LaySanPhamMoiNhatAsync(soLuong, cancellationToken);
            Response.Headers.CacheControl = ProductListCacheControl;

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }

        // GET: api/v1/san-pham/{slug}
        [HttpGet("{slug}")]
        public async Task<IActionResult> LayChiTiet(
            string slug,
            CancellationToken cancellationToken)
        {
            var ketQua = await _service.LayChiTietCongKhaiAsync(slug, cancellationToken);

            if (ketQua == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Không tìm thấy sản phẩm."
                });
            }

            Response.Headers.CacheControl = "public, max-age=15, stale-while-revalidate=60";

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }
    }
}
