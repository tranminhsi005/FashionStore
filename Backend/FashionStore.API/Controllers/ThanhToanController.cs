using FashionStore.API.DTOs.Payments;
using FashionStore.API.Interfaces;
using FashionStore.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/thanh-toan")]
    public class ThanhToanController : ControllerBase
    {
        private readonly IMomoPaymentService _momoPaymentService;

        public ThanhToanController(IMomoPaymentService momoPaymentService)
        {
            _momoPaymentService = momoPaymentService;
        }

        [HttpPost("momo/tao-lien-ket/{donHangId:guid}")]
        [Authorize(Roles = "khach_hang")]
        public async Task<IActionResult> TaoLienKetMomo(
            Guid donHangId,
            CancellationToken cancellationToken)
        {
            string? sub = User.FindFirst("sub")?.Value;
            if (!Guid.TryParse(sub, out Guid nguoiDungId))
            {
                return Unauthorized();
            }

            try
            {
                var ketQua = await _momoPaymentService.TaoLienKetThanhToanAsync(
                    nguoiDungId,
                    donHangId,
                    cancellationToken
                );

                return Ok(ketQua);
            }
            catch (ThanhToanServiceException ex)
            {
                return Problem(
                    statusCode: ex.StatusCode,
                    title: "Không thể tạo liên kết thanh toán MoMo",
                    detail: ex.Message
                );
            }
        }

        [HttpPost("momo/xac-nhan-return")]
        [Authorize(Roles = "khach_hang")]
        public async Task<IActionResult> XacNhanReturnMomo(
            [FromBody] MomoReturnRequestDto request,
            CancellationToken cancellationToken)
        {
            string? sub = User.FindFirst("sub")?.Value;
            if (!Guid.TryParse(sub, out Guid nguoiDungId))
            {
                return Unauthorized();
            }

            try
            {
                var ketQua = await _momoPaymentService.XacNhanReturnAsync(
                    nguoiDungId,
                    request,
                    cancellationToken
                );

                return Ok(ketQua);
            }
            catch (ThanhToanServiceException ex)
            {
                return Problem(
                    statusCode: ex.StatusCode,
                    title: "Xác nhận thanh toán MoMo thất bại",
                    detail: ex.Message
                );
            }
        }

        [HttpPost("momo/ipn")]
        [AllowAnonymous]
        public async Task<IActionResult> NhanIpnMomo(
            [FromBody] MomoIpnRequestDto request,
            CancellationToken cancellationToken)
        {
            try
            {
                await _momoPaymentService.XuLyIpnAsync(request, cancellationToken);
                return NoContent();
            }
            catch (ThanhToanServiceException ex)
            {
                return Problem(
                    statusCode: ex.StatusCode,
                    title: "IPN MoMo không hợp lệ",
                    detail: ex.Message
                );
            }
        }
    }
}
