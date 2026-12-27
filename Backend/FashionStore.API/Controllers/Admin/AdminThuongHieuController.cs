using FashionStore.API.DTOs.Catalog;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers.Admin
{
    [ApiController]
    [Route("api/v1/admin/thuong-hieu")]
    public class AdminThuongHieuController
        : AdminCatalogControllerBase<ThuongHieuRequestDto, ThuongHieuResponseDto, IThuongHieuService>
    {
        public AdminThuongHieuController(IThuongHieuService service)
            : base(service, "thương hiệu")
        {
        }
    }
}
