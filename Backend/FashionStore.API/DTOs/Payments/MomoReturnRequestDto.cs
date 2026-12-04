using System.ComponentModel.DataAnnotations;

namespace FashionStore.API.DTOs.Payments
{
    public class MomoReturnRequestDto
    {
        [Required]
        public string PartnerCode { get; set; } = string.Empty;

        [Required]
        public string OrderId { get; set; } = string.Empty;

        [Required]
        public string RequestId { get; set; } = string.Empty;

        public long Amount { get; set; }

        public string OrderInfo { get; set; } = string.Empty;

        public string OrderType { get; set; } = string.Empty;

        public long TransId { get; set; }

        public int ResultCode { get; set; }

        public string Message { get; set; } = string.Empty;

        public string PayType { get; set; } = string.Empty;

        public long ResponseTime { get; set; }

        public string ExtraData { get; set; } = string.Empty;

        [Required]
        public string Signature { get; set; } = string.Empty;
    }
}
