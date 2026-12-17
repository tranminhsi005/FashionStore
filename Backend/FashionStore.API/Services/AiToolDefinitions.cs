namespace FashionStore.API.Services
{
    public static class AiToolDefinitions
    {
        public static object[] GetStorefrontTools()
        {
            return new object[]
            {
                new
                {
                    name = "lay_thong_tin_pho_bien_cua_hang",
                    description = "Lấy dữ liệu công khai được cache 5 phút từ database: sản phẩm bán chạy nhất, sản phẩm nổi bật/hot, sản phẩm mới nhất, sản phẩm đang giảm giá, sản phẩm có mô hình 3D, cùng danh sách danh mục, thương hiệu, màu sắc, kích cỡ đang bán.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["nhom"] = new
                            {
                                type = "STRING",
                                description = "Nhóm thông tin cần lấy: ban_chay, noi_bat, moi_nhat, giam_gia, co_3d, bo_loc_danh_muc, hoặc tat_ca."
                            }
                        },
                        required = new[] { "nhom" }
                    }
                },
                new
                {
                    name = "tim_kiem_san_pham",
                    description = "Tìm kiếm và lọc danh sách sản phẩm công khai đang bán trong database theo từ khóa, danh mục, thương hiệu, màu sắc, kích cỡ, khoảng giá, mô hình 3D và cách sắp xếp.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["tu_khoa"] = new { type = "STRING", description = "Từ khóa tên sản phẩm hoặc chất liệu." },
                            ["danh_muc"] = new { type = "STRING", description = "Tên hoặc slug danh mục." },
                            ["thuong_hieu"] = new { type = "STRING", description = "Tên hoặc slug thương hiệu." },
                            ["mau_sac"] = new { type = "STRING", description = "Tên màu sắc (ví dụ: Đen, Trắng, Xanh)." },
                            ["kich_co"] = new { type = "STRING", description = "Mã hoặc tên kích cỡ (ví dụ: S, M, L, XL)." },
                            ["gia_tu"] = new { type = "NUMBER", description = "Giá tối thiểu (VNĐ)." },
                            ["gia_den"] = new { type = "NUMBER", description = "Giá tối đa (VNĐ)." },
                            ["chi_co_3d"] = new { type = "BOOLEAN", description = "Chỉ lấy sản phẩm có mô hình 3D (.glb)." },
                            ["sap_xep"] = new { type = "STRING", description = "moi-nhat, gia-tang, gia-giam, hoặc ten-az." },
                            ["trang"] = new { type = "INTEGER", description = "Số trang (>= 1)." }
                        }
                    }
                },
                new
                {
                    name = "xem_chi_tiet_san_pham",
                    description = "Lấy thông tin chi tiết đầy đủ từ database của một sản phẩm đang bán (mô tả, chất liệu, giá, các biến thể màu sắc/kích cỡ, tình trạng còn hàng, hỗ trợ 3D) theo slug hoặc tên sản phẩm.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["slug_hoac_ten"] = new { type = "STRING", description = "Slug hoặc tên sản phẩm cần xem chi tiết." }
                        },
                        required = new[] { "slug_hoac_ten" }
                    }
                },
                new
                {
                    name = "xem_gio_hang_cua_toi",
                    description = "Đọc giỏ hàng hiện tại của khách hàng đang đăng nhập (danh sách sản phẩm, màu/size, số lượng, tổng tiền).",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>()
                    }
                },
                new
                {
                    name = "xem_dia_chi_cua_toi",
                    description = "Đọc sổ địa chỉ giao hàng của khách hàng đang đăng nhập.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>()
                    }
                },
                new
                {
                    name = "xem_don_hang_cua_toi",
                    description = "Đọc danh sách đơn hàng hoặc chi tiết một đơn hàng của khách hàng đang đăng nhập.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["trang_thai"] = new { type = "STRING", description = "Lọc trạng thái: cho_xac_nhan, da_xac_nhan, dang_chuan_bi, dang_giao, da_giao, da_huy." },
                            ["ma_don_hang"] = new { type = "STRING", description = "Mã đơn hàng hoặc ID đơn hàng để xem chi tiết." }
                        }
                    }
                },
                new
                {
                    name = "dieu_huong_khach_hang",
                    description = "Điều hướng trình duyệt của khách hàng đến đúng trang trong website bán hàng và áp dụng bộ lọc xem (nếu có).",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["trang"] = new
                            {
                                type = "STRING",
                                description = "Đích đến: trang_chu, san_pham, chi_tiet_san_pham, gio_hang, dia_chi, thanh_toan, don_hang, chi_tiet_don_hang, tai_khoan, dang_nhap, dang_ky, quen_mat_khau."
                            },
                            ["slug_san_pham"] = new { type = "STRING", description = "Slug sản phẩm khi trang = chi_tiet_san_pham." },
                            ["don_hang_id"] = new { type = "STRING", description = "UUID đơn hàng khi trang = chi_tiet_don_hang." },
                            ["tu_khoa"] = new { type = "STRING", description = "Từ khóa lọc khi trang = san_pham." },
                            ["danh_muc"] = new { type = "STRING", description = "Tên hoặc ID danh mục lọc khi trang = san_pham." },
                            ["thuong_hieu"] = new { type = "STRING", description = "Tên hoặc ID thương hiệu lọc khi trang = san_pham." },
                            ["mau_sac"] = new { type = "STRING", description = "Tên hoặc ID màu sắc lọc khi trang = san_pham." },
                            ["kich_co"] = new { type = "STRING", description = "Mã/tên hoặc ID kích cỡ lọc khi trang = san_pham." },
                            ["gia_tu"] = new { type = "NUMBER", description = "Giá tối thiểu khi trang = san_pham." },
                            ["gia_den"] = new { type = "NUMBER", description = "Giá tối đa khi trang = san_pham." },
                            ["sap_xep"] = new { type = "STRING", description = "moi-nhat, gia-tang, gia-giam, ten-az." },
                            ["co_mo_hinh_3d"] = new { type = "BOOLEAN", description = "Bật lọc chỉ xem sản phẩm có 3D." },
                            ["che_do_xem_3d"] = new { type = "BOOLEAN", description = "Mở tab xem 3D khi vào chi_tiet_san_pham." },
                            ["trang_thai_don"] = new { type = "STRING", description = "Lọc trạng thái khi trang = don_hang." }
                        },
                        required = new[] { "trang" }
                    }
                },
                new
                {
                    name = "dien_ban_nhap_khach_hang",
                    description = "Điều hướng đến trang tương ứng và điền sẵn BẢN NHÁP vào form/modal cho khách hàng kiểm tra và tự bấm xác nhận (KHÔNG tự lưu hay chốt đơn).",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["loai_form"] = new
                            {
                                type = "STRING",
                                description = "Loại bản nháp: them_vao_gio, them_dia_chi, sua_dia_chi, thanh_toan, huy_don_hang."
                            },
                            ["slug_san_pham"] = new { type = "STRING", description = "Slug sản phẩm (cho them_vao_gio)." },
                            ["mau_sac"] = new { type = "STRING", description = "Tên hoặc ID màu sắc (cho them_vao_gio)." },
                            ["kich_co"] = new { type = "STRING", description = "Mã/tên hoặc ID kích cỡ (cho them_vao_gio)." },
                            ["so_luong"] = new { type = "INTEGER", description = "Số lượng muốn đặt (cho them_vao_gio)." },
                            ["mua_ngay"] = new { type = "BOOLEAN", description = "true nếu mở hộp thoại Mua ngay, false nếu Thêm vào giỏ." },
                            ["dia_chi_id"] = new { type = "STRING", description = "UUID địa chỉ cần sửa hoặc chọn thanh toán." },
                            ["ten_nguoi_nhan"] = new { type = "STRING", description = "Tên người nhận (cho địa chỉ)." },
                            ["so_dien_thoai"] = new { type = "STRING", description = "Số điện thoại nhận hàng." },
                            ["tinh_thanh"] = new { type = "STRING", description = "Tỉnh/thành phố." },
                            ["quan_huyen"] = new { type = "STRING", description = "Quận/huyện." },
                            ["phuong_xa"] = new { type = "STRING", description = "Phường/xã." },
                            ["dia_chi_chi_tiet"] = new { type = "STRING", description = "Số nhà, tên đường chi tiết." },
                            ["la_mac_dinh"] = new { type = "BOOLEAN", description = "Đặt làm địa chỉ mặc định hay không." },
                            ["phuong_thuc_thanh_toan"] = new { type = "STRING", description = "cod hoặc chuyen_khoan (cho thanh_toan)." },
                            ["ghi_chu_khach_hang"] = new { type = "STRING", description = "Ghi chú cho đơn hàng (cho thanh_toan)." },
                            ["don_hang_id"] = new { type = "STRING", description = "UUID đơn hàng (cho huy_don_hang)." },
                            ["ly_do_huy"] = new { type = "STRING", description = "Lý do hủy đơn (>= 3 ký tự, cho huy_don_hang)." }
                        },
                        required = new[] { "loai_form" }
                    }
                }
            };
        }

        public static object[] GetAdminTools()
        {
            return new object[]
            {
                new
                {
                    name = "admin_xem_bao_cao_tong_quan",
                    description = "Đọc báo cáo tổng quan quản trị (đơn hàng, doanh thu, sản phẩm bán chạy, tồn kho, cảnh báo sắp hết hàng) theo tuần, tháng hoặc năm.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["ky"] = new { type = "STRING", description = "tuan, thang hoặc nam." },
                            ["nam"] = new { type = "INTEGER", description = "Năm báo cáo (ví dụ 2026)." },
                            ["thang"] = new { type = "INTEGER", description = "Tháng báo cáo (1-12)." },
                            ["ngay"] = new { type = "STRING", description = "Ngày tham chiếu yyyy-MM-dd (dùng khi ky = tuan)." }
                        }
                    }
                },
                new
                {
                    name = "admin_truy_van_san_pham",
                    description = "Truy vấn danh sách sản phẩm quản trị (kể cả nháp, ẩn, ngừng kinh doanh) hoặc chi tiết một sản phẩm theo ID để lấy thông tin và biến thể.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["tu_khoa"] = new { type = "STRING", description = "Từ khóa tìm theo tên hoặc slug." },
                            ["trang_thai"] = new { type = "STRING", description = "Lọc: nhap, dang_ban, an, ngung_kinh_doanh." },
                            ["san_pham_id"] = new { type = "STRING", description = "UUID sản phẩm để xem chi tiết biến thể." }
                        }
                    }
                },
                new
                {
                    name = "admin_truy_van_danh_muc_bo_tro",
                    description = "Truy vấn danh sách danh mục, thương hiệu, kích cỡ hoặc màu sắc trong trang quản trị (bao gồm cả mục đã ngừng hoạt động).",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["loai"] = new { type = "STRING", description = "danh_muc, thuong_hieu, kich_co, mau_sac hoặc tat_ca." }
                        },
                        required = new[] { "loai" }
                    }
                },
                new
                {
                    name = "admin_truy_van_ton_kho",
                    description = "Truy vấn tồn kho theo biến thể SKU, lọc còn hàng/hết hàng hoặc xem chi tiết & lịch sử nhập xuất của một biến thể.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["tu_khoa"] = new { type = "STRING", description = "Từ khóa tên sản phẩm hoặc SKU." },
                            ["con_hang"] = new { type = "BOOLEAN", description = "true: còn hàng (>0), false: hết hàng (=0)." },
                            ["bien_the_id"] = new { type = "STRING", description = "UUID biến thể cần xem chi tiết." },
                            ["xem_lich_su"] = new { type = "BOOLEAN", description = "true để kèm lịch sử giao dịch kho gần đây của biến thể." },
                            ["trang"] = new { type = "INTEGER", description = "Trang (>= 1)." }
                        }
                    }
                },
                new
                {
                    name = "admin_truy_van_don_hang",
                    description = "Truy vấn danh sách đơn hàng hoặc chi tiết đầy đủ một đơn hàng (thông tin khách, thanh toán, vận chuyển, chi tiết sản phẩm) để xử lý nghiệp vụ.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["tu_khoa"] = new { type = "STRING", description = "Mã đơn, tên khách, email hoặc SĐT." },
                            ["trang_thai"] = new { type = "STRING", description = "cho_xac_nhan, da_xac_nhan, dang_chuan_bi, dang_giao, da_giao, da_huy." },
                            ["don_hang_id"] = new { type = "STRING", description = "UUID đơn hàng cần xem chi tiết." },
                            ["trang"] = new { type = "INTEGER", description = "Trang (>= 1)." }
                        }
                    }
                },
                new
                {
                    name = "admin_truy_van_select_tong_hop",
                    description = "Thực hiện truy vấn SELECT tổng hợp an toàn trên DB theo nhu cầu phân tích của Admin: sản phẩm sắp hết hàng, đơn chờ xác nhận chuyển khoản, thống kê người dùng, nhật ký quản trị hoặc mã giảm giá.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["loai_truy_van"] = new
                            {
                                type = "STRING",
                                description = "san_pham_sap_het_hang, don_cho_xac_nhan_chuyen_khoan, thong_ke_nguoi_dung, nhat_ky_quan_tri, hoặc ma_giam_gia."
                            },
                            ["tu_khoa"] = new { type = "STRING", description = "Từ khóa lọc tùy chọn." },
                            ["gioi_han"] = new { type = "INTEGER", description = "Số dòng tối đa trả về (1-30)." }
                        },
                        required = new[] { "loai_truy_van" }
                    }
                },
                new
                {
                    name = "admin_dieu_huong_trang",
                    description = "Điều hướng trình duyệt của Admin tới bất kỳ trang quản trị nào và áp dụng sẵn bộ lọc / tab hiển thị.",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["trang"] = new
                            {
                                type = "STRING",
                                description = "tong_quan, san_pham, them_san_pham, chi_tiet_san_pham, sua_san_pham, danh_muc, thuong_hieu, kich_co, mau_sac, ton_kho, chi_tiet_ton_kho, don_hang, chi_tiet_don_hang, van_chuyen."
                            },
                            ["target_id"] = new { type = "STRING", description = "UUID sản phẩm, biến thể hoặc đơn hàng cho trang chi tiết / sửa." },
                            ["tu_khoa"] = new { type = "STRING", description = "Từ khóa lọc trên danh sách." },
                            ["trang_thai"] = new { type = "STRING", description = "Trạng thái lọc trên danh sách sản phẩm hoặc đơn hàng." },
                            ["con_hang"] = new { type = "STRING", description = "Lọc tồn kho: 'true', 'false', hoặc ''." },
                            ["ky"] = new { type = "STRING", description = "Kỳ báo cáo ở trang tong_quan: tuan, thang, nam." },
                            ["nam"] = new { type = "INTEGER", description = "Năm ở trang tong_quan." },
                            ["thang"] = new { type = "INTEGER", description = "Tháng ở trang tong_quan." },
                            ["ngay"] = new { type = "STRING", description = "Ngày yyyy-MM-dd ở trang tong_quan." },
                            ["nhom_bao_cao"] = new { type = "STRING", description = "Tab trụ cột ở tong_quan: all, orders, products, inventory." },
                            ["chi_so_bieu_do"] = new { type = "STRING", description = "Chỉ số biểu đồ đơn: doanhThu hoặc soDon." }
                        },
                        required = new[] { "trang" }
                    }
                },
                new
                {
                    name = "admin_dien_ban_nhap",
                    description = "Điều hướng đến đúng trang/modal quản trị và điền sẵn BẢN NHÁP vào form để Admin kiểm tra và tự bấm Lưu/Xác nhận (TUYỆT ĐỐI KHÔNG tự lưu hay xóa vào database).",
                    parameters = new
                    {
                        type = "OBJECT",
                        properties = new Dictionary<string, object>
                        {
                            ["loai_form"] = new
                            {
                                type = "STRING",
                                description = "tao_san_pham, sua_san_pham, doi_trang_thai_san_pham, them_bien_the, sua_bien_the, tao_danh_muc, sua_danh_muc, tao_thuong_hieu, sua_thuong_hieu, tao_kich_co, sua_kich_co, tao_mau_sac, sua_mau_sac, giao_dich_kho, xu_ly_don_hang."
                            },
                            ["target_id"] = new { type = "STRING", description = "UUID của sản phẩm, danh mục, thương hiệu, kích cỡ, màu sắc, biến thể hoặc đơn hàng cần thao tác." },
                            ["bien_the_id"] = new { type = "STRING", description = "UUID biến thể (dùng cho sua_bien_the hoặc giao_dich_kho)." },
                            ["ten"] = new { type = "STRING", description = "Tên sản phẩm / danh mục / thương hiệu / màu sắc." },
                            ["danh_muc"] = new { type = "STRING", description = "Tên hoặc UUID danh mục sản phẩm (hoặc danh mục cha)." },
                            ["thuong_hieu"] = new { type = "STRING", description = "Tên hoặc UUID thương hiệu." },
                            ["mo_ta"] = new { type = "STRING", description = "Mô tả sản phẩm / danh mục / thương hiệu." },
                            ["chat_lieu"] = new { type = "STRING", description = "Chất liệu sản phẩm." },
                            ["doi_tuong"] = new { type = "STRING", description = "nam, nu, unisex, tre_em, hoặc khac." },
                            ["noi_bat"] = new { type = "BOOLEAN", description = "Đánh dấu sản phẩm nổi bật." },
                            ["trang_thai_san_pham"] = new { type = "STRING", description = "nhap, dang_ban, an, ngung_kinh_doanh." },
                            ["kich_co"] = new { type = "STRING", description = "Mã/tên hoặc UUID kích cỡ." },
                            ["mau_sac"] = new { type = "STRING", description = "Tên hoặc UUID màu sắc." },
                            ["sku"] = new { type = "STRING", description = "Mã SKU biến thể." },
                            ["gia_ban"] = new { type = "NUMBER", description = "Giá bán biến thể (VNĐ)." },
                            ["gia_niem_yet"] = new { type = "NUMBER", description = "Giá niêm yết (VNĐ)." },
                            ["so_luong_ton"] = new { type = "INTEGER", description = "Số lượng tồn ban đầu khi thêm biến thể." },
                            ["dang_ban"] = new { type = "BOOLEAN", description = "Trạng thái đang bán của biến thể." },
                            ["ma"] = new { type = "STRING", description = "Mã kích cỡ (S, M, L...)." },
                            ["ten_hien_thi"] = new { type = "STRING", description = "Tên hiển thị kích cỡ (Size M...)." },
                            ["ma_hex"] = new { type = "STRING", description = "Mã màu HEX #RRGGBB." },
                            ["thu_tu_hien_thi"] = new { type = "INTEGER", description = "Thứ tự hiển thị." },
                            ["loai_giao_dich_kho"] = new { type = "STRING", description = "nhap, xuat, hoặc dieu_chinh." },
                            ["so_luong"] = new { type = "INTEGER", description = "Số lượng nhập/xuất hoặc tồn mới khi điều chỉnh." },
                            ["loai_hanh_dong_don"] = new { type = "STRING", description = "xac_nhan, chuan_bi, ban_giao, dang_giao, giao_that_bai, giao_lai, xac_nhan_da_giao, xac_nhan_da_giao_online, xac_nhan_chuyen_khoan, huy." },
                            ["ghi_chu"] = new { type = "STRING", description = "Ghi chú giao dịch kho hoặc xử lý đơn." },
                            ["ly_do_huy"] = new { type = "STRING", description = "Lý do hủy đơn (>= 3 ký tự)." },
                            ["don_vi_van_chuyen"] = new { type = "STRING", description = "Đơn vị vận chuyển (GHN, GHTK...)." },
                            ["ma_van_don"] = new { type = "STRING", description = "Mã vận đơn." },
                            ["da_thu_du_tien"] = new { type = "BOOLEAN", description = "Tick đã thu đủ tiền COD (cho xac_nhan_da_giao)." },
                            ["ma_giao_dich_ngan_hang"] = new { type = "STRING", description = "Mã giao dịch ngân hàng (cho xac_nhan_chuyen_khoan)." }
                        },
                        required = new[] { "loai_form" }
                    }
                }
            };
        }
    }
}
