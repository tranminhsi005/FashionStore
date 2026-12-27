using FashionStore.API.DTOs.Catalog;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/kich-co")]
    public class KichCoController
        : PublicCatalogControllerBase<KichCoRequestDto, KichCoResponseDto, IKichCoService>
    {
        public KichCoController(IKichCoService service)
            : base(service)
        {
        }
    }
}
