namespace FashionStore.API.Models.Entities
{
    public class MaOtpXacThuc
    {
        public Guid Id { get; set; }

        public string Email { get; set; } = string.Empty;

        public string MucDich { get; set; } = string.Empty;

        public string MaOtpHash { get; set; } = string.Empty;

        public int SoLanThu { get; set; }

        public DateTimeOffset HetHanLuc { get; set; }

        public DateTimeOffset? DaSuDungLuc { get; set; }

        public DateTimeOffset NgayTao { get; set; }
    }
}
