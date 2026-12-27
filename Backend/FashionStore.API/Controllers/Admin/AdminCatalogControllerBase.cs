using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers.Admin
{
    [ApiController]
    [Authorize(Roles = "quan_tri_vien")]
    public abstract class AdminCatalogControllerBase<TRequest, TResponse, TService>
        : ApiControllerBase
        where TService : ICatalogCrudService<TRequest, TResponse>
    {
        private readonly TService _service;
        private readonly string _tenHienThi;

        protected AdminCatalogControllerBase(TService service, string tenHienThi)
        {
            _service = service;
            _tenHienThi = tenHienThi;
        }

        [HttpGet]
        public async Task<IActionResult> LayDanhSach(
            CancellationToken cancellationToken)
        {
            var ketQua = await _service.LayDanhSachAsync(true, cancellationToken);

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }

        [HttpPost]
        public Task<IActionResult> Tao(
            TRequest dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _service.TaoAsync(dto, cancellationToken);

                return StatusCode(201, new
                {
                    success = true,
                    message = $"Tạo {_tenHienThi} thành công.",
                    data = ketQua
                });
            });
        }

        [HttpPut("{id:guid}")]
        public Task<IActionResult> CapNhat(
            Guid id,
            TRequest dto,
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
                        message = $"Không tìm thấy {_tenHienThi}."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = $"Cập nhật {_tenHienThi} thành công.",
                    data = ketQua
                });
            });
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> NgungHoatDong(
            Guid id,
            CancellationToken cancellationToken)
        {
            bool ketQua = await _service.NgungHoatDongAsync(id, cancellationToken);

            if (!ketQua)
            {
                return NotFound(new
                {
                    success = false,
                    message = $"Không tìm thấy {_tenHienThi}."
                });
            }

            return Ok(new
            {
                success = true,
                message = $"Đã ngừng hoạt động {_tenHienThi}."
            });
        }
    }
}
