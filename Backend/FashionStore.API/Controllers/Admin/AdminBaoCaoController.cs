using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers.Admin
{
    [ApiController]
    [Route("api/v1/admin/bao-cao")]
    [Authorize(Roles = "quan_tri_vien")]
    public class AdminBaoCaoController : ControllerBase
    {
        private readonly IBaoCaoAdminService _service;

        public AdminBaoCaoController(IBaoCaoAdminService service)
        {
            _service = service;
        }

        // GET: api/v1/admin/bao-cao/tong-quan?ky=thang&nam=2026&thang=12&ngay=2026-12-14
        [HttpGet("tong-quan")]
        public async Task<IActionResult> LayBaoCaoTongQuan(
            [FromQuery] string? ky,
            [FromQuery] int? nam,
            [FromQuery] int? thang,
            [FromQuery] string? ngay,
            CancellationToken cancellationToken = default)
        {
            var ketQua = await _service.LayBaoCaoTongQuanAsync(
                ky,
                nam,
                thang,
                ngay,
                cancellationToken
            );

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }
    }
}
