using FashionStore.API.DTOs.Catalog;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers.Admin
{
    [ApiController]
    [Route("api/v1/admin/mau-sac")]
    public class AdminMauSacController
        : AdminCatalogControllerBase<MauSacRequestDto, MauSacResponseDto, IMauSacService>
    {
        public AdminMauSacController(IMauSacService service)
            : base(service, "màu sắc")
        {
        }
    }
}
