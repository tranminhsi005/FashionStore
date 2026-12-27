using FashionStore.API.DTOs.Catalog;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/thuong-hieu")]
    public class ThuongHieuController
        : PublicCatalogControllerBase<ThuongHieuRequestDto, ThuongHieuResponseDto, IThuongHieuService>
    {
        public ThuongHieuController(IThuongHieuService service)
            : base(service)
        {
        }

        [HttpGet("{slug}")]
        [AllowAnonymous]
        public async Task<IActionResult> LayTheoSlug(
            string slug,
            CancellationToken cancellationToken)
        {
            var ketQua = await Service.LayTheoSlugAsync(slug, cancellationToken);

            if (ketQua == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Không tìm thấy thương hiệu."
                });
            }

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }
    }
}
