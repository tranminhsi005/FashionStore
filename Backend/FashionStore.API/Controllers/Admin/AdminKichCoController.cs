using FashionStore.API.DTOs.Catalog;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers.Admin
{
    [ApiController]
    [Route("api/v1/admin/kich-co")]
    public class AdminKichCoController
        : AdminCatalogControllerBase<KichCoRequestDto, KichCoResponseDto, IKichCoService>
    {
        public AdminKichCoController(IKichCoService service)
            : base(service, "kích cỡ")
        {
        }
    }
}
