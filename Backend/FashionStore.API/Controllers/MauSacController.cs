using FashionStore.API.DTOs.Catalog;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/mau-sac")]
    public class MauSacController
        : PublicCatalogControllerBase<MauSacRequestDto, MauSacResponseDto, IMauSacService>
    {
        public MauSacController(IMauSacService service)
            : base(service)
        {
        }
    }
}
