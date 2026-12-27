using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    public abstract class PublicCatalogControllerBase<TRequest, TResponse, TService>
        : ApiControllerBase
        where TService : ICatalogCrudService<TRequest, TResponse>
    {
        protected TService Service { get; }

        protected PublicCatalogControllerBase(TService service)
        {
            Service = service;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> LayDanhSach(
            CancellationToken cancellationToken)
        {
            var ketQua = await Service.LayDanhSachAsync(false, cancellationToken);
            Response.Headers.CacheControl = PublicCatalogCacheControl;

            return Ok(new
            {
                success = true,
                data = ketQua
            });
        }
    }
}
