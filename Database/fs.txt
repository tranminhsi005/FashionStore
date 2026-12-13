--
-- PostgreSQL database dump
--

\restrict rbWl7rF2UZiUsbXiijG4MdWpIDRYjXOTMrAH0exaoTXP1gzIdlolMSfenso9V8j

-- Dumped from database version 17.11
-- Dumped by pg_dump version 18.3

-- Started on 2026-12-12 08:02:25

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 387 (class 1259 OID 17802)
-- Name: anh_san_pham; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.anh_san_pham (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    san_pham_id uuid NOT NULL,
    bien_the_san_pham_id uuid,
    duong_dan_luu_tru character varying(800) NOT NULL,
    mo_ta_anh character varying(300),
    la_anh_chinh boolean DEFAULT false NOT NULL,
    thu_tu_hien_thi integer DEFAULT 0 NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.anh_san_pham OWNER TO postgres;

--
-- TOC entry 386 (class 1259 OID 17765)
-- Name: bien_the_san_pham; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bien_the_san_pham (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    san_pham_id uuid NOT NULL,
    kich_co_id uuid,
    mau_sac_id uuid,
    sku character varying(100) NOT NULL,
    gia_ban numeric(18,2) NOT NULL,
    gia_niem_yet numeric(18,2),
    so_luong_ton integer DEFAULT 0 NOT NULL,
    dang_ban boolean DEFAULT true NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_bien_the_gia_ban CHECK ((gia_ban >= (0)::numeric)),
    CONSTRAINT ck_bien_the_gia_niem_yet CHECK (((gia_niem_yet IS NULL) OR (gia_niem_yet >= gia_ban))),
    CONSTRAINT ck_bien_the_ton_kho CHECK ((so_luong_ton >= 0))
);


ALTER TABLE public.bien_the_san_pham OWNER TO postgres;

--
-- TOC entry 392 (class 1259 OID 17920)
-- Name: chi_tiet_don_hang; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chi_tiet_don_hang (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    don_hang_id uuid NOT NULL,
    san_pham_id uuid,
    bien_the_san_pham_id uuid,
    ten_san_pham character varying(250) NOT NULL,
    sku character varying(100) NOT NULL,
    ten_kich_co character varying(50),
    ten_mau_sac character varying(80),
    so_luong integer NOT NULL,
    don_gia numeric(18,2) NOT NULL,
    tien_giam_gia numeric(18,2) DEFAULT 0 NOT NULL,
    thanh_tien numeric(18,2) NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_chi_tiet_don_hang_so_luong CHECK ((so_luong > 0)),
    CONSTRAINT ck_chi_tiet_don_hang_tien CHECK (((don_gia >= (0)::numeric) AND (tien_giam_gia >= (0)::numeric) AND (tien_giam_gia <= ((so_luong)::numeric * don_gia)) AND (thanh_tien = (((so_luong)::numeric * don_gia) - tien_giam_gia))))
);


ALTER TABLE public.chi_tiet_don_hang OWNER TO postgres;

--
-- TOC entry 398 (class 1259 OID 18053)
-- Name: danh_gia_san_pham; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.danh_gia_san_pham (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nguoi_dung_id uuid NOT NULL,
    san_pham_id uuid NOT NULL,
    chi_tiet_don_hang_id uuid NOT NULL,
    so_sao smallint NOT NULL,
    noi_dung text,
    trang_thai character varying(20) DEFAULT 'cho_duyet'::character varying NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_danh_gia_so_sao CHECK (((so_sao >= 1) AND (so_sao <= 5))),
    CONSTRAINT ck_danh_gia_trang_thai CHECK (((trang_thai)::text = ANY ((ARRAY['cho_duyet'::character varying, 'hien_thi'::character varying, 'an'::character varying])::text[])))
);


ALTER TABLE public.danh_gia_san_pham OWNER TO postgres;

--
-- TOC entry 381 (class 1259 OID 17681)
-- Name: danh_muc; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.danh_muc (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    danh_muc_cha_id uuid,
    ten character varying(150) NOT NULL,
    slug character varying(180) NOT NULL,
    mo_ta text,
    thu_tu_hien_thi integer DEFAULT 0 NOT NULL,
    dang_hoat_dong boolean DEFAULT true NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_danh_muc_khong_tu_lam_cha CHECK (((danh_muc_cha_id IS NULL) OR (danh_muc_cha_id <> id)))
);


ALTER TABLE public.danh_muc OWNER TO postgres;

--
-- TOC entry 380 (class 1259 OID 17663)
-- Name: dia_chi_giao_hang; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dia_chi_giao_hang (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nguoi_dung_id uuid NOT NULL,
    ten_nguoi_nhan character varying(150) NOT NULL,
    so_dien_thoai character varying(30) NOT NULL,
    tinh_thanh character varying(150) NOT NULL,
    quan_huyen character varying(150),
    phuong_xa character varying(150) NOT NULL,
    dia_chi_chi_tiet character varying(300) NOT NULL,
    la_mac_dinh boolean DEFAULT false NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.dia_chi_giao_hang OWNER TO postgres;

--
-- TOC entry 391 (class 1259 OID 17884)
-- Name: don_hang; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.don_hang (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ma_don_hang character varying(60) NOT NULL,
    nguoi_dung_id uuid NOT NULL,
    ma_giam_gia_id uuid,
    ma_giam_gia_da_ap_dung character varying(80),
    trang_thai character varying(30) DEFAULT 'cho_xac_nhan'::character varying NOT NULL,
    trang_thai_thanh_toan character varying(30) DEFAULT 'cho_thanh_toan'::character varying NOT NULL,
    phuong_thuc_thanh_toan character varying(30) DEFAULT 'cod'::character varying NOT NULL,
    tong_tien_hang numeric(18,2) NOT NULL,
    tien_giam_gia numeric(18,2) DEFAULT 0 NOT NULL,
    phi_van_chuyen numeric(18,2) DEFAULT 0 NOT NULL,
    tong_thanh_toan numeric(18,2) NOT NULL,
    tien_te character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    ten_nguoi_nhan character varying(150) NOT NULL,
    so_dien_thoai_nhan character varying(30) NOT NULL,
    tinh_thanh_nhan character varying(150) NOT NULL,
    quan_huyen_nhan character varying(150),
    phuong_xa_nhan character varying(150) NOT NULL,
    dia_chi_chi_tiet_nhan character varying(300) NOT NULL,
    ghi_chu_khach_hang text,
    ly_do_huy text,
    khoa_idempotent uuid,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_don_hang_phuong_thuc CHECK (((phuong_thuc_thanh_toan)::text = ANY ((ARRAY['cod'::character varying, 'chuyen_khoan'::character varying, 'cong_thanh_toan'::character varying])::text[]))),
    CONSTRAINT ck_don_hang_thanh_toan CHECK (((trang_thai_thanh_toan)::text = ANY ((ARRAY['cho_thanh_toan'::character varying, 'da_thanh_toan'::character varying, 'that_bai'::character varying, 'da_hoan_tien'::character varying, 'hoan_tien_mot_phan'::character varying])::text[]))),
    CONSTRAINT ck_don_hang_tien CHECK (((tong_tien_hang >= (0)::numeric) AND (tien_giam_gia >= (0)::numeric) AND (tien_giam_gia <= tong_tien_hang) AND (phi_van_chuyen >= (0)::numeric) AND (tong_thanh_toan = ((tong_tien_hang - tien_giam_gia) + phi_van_chuyen)))),
    CONSTRAINT ck_don_hang_tien_te CHECK (((tien_te)::text = 'VND'::text)),
    CONSTRAINT ck_don_hang_trang_thai CHECK (((trang_thai)::text = ANY ((ARRAY['cho_xac_nhan'::character varying, 'da_xac_nhan'::character varying, 'dang_chuan_bi'::character varying, 'dang_giao'::character varying, 'da_giao'::character varying, 'da_huy'::character varying])::text[])))
);


ALTER TABLE public.don_hang OWNER TO postgres;

--
-- TOC entry 388 (class 1259 OID 17827)
-- Name: gio_hang; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.gio_hang (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nguoi_dung_id uuid NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.gio_hang OWNER TO postgres;

--
-- TOC entry 389 (class 1259 OID 17842)
-- Name: gio_hang_chi_tiet; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.gio_hang_chi_tiet (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    gio_hang_id uuid NOT NULL,
    bien_the_san_pham_id uuid NOT NULL,
    so_luong integer NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_gio_hang_so_luong CHECK ((so_luong > 0))
);


ALTER TABLE public.gio_hang_chi_tiet OWNER TO postgres;

--
-- TOC entry 383 (class 1259 OID 17715)
-- Name: kich_co; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.kich_co (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ma character varying(30) NOT NULL,
    ten_hien_thi character varying(50) NOT NULL,
    thu_tu_hien_thi integer DEFAULT 0 NOT NULL,
    dang_hoat_dong boolean DEFAULT true NOT NULL
);


ALTER TABLE public.kich_co OWNER TO postgres;

--
-- TOC entry 399 (class 1259 OID 18086)
-- Name: lich_su_su_dung_ma_giam_gia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lich_su_su_dung_ma_giam_gia (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ma_giam_gia_id uuid NOT NULL,
    don_hang_id uuid NOT NULL,
    nguoi_dung_id uuid NOT NULL,
    so_tien_duoc_giam numeric(18,2) NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_lich_su_ma_giam_gia_tien CHECK ((so_tien_duoc_giam >= (0)::numeric))
);


ALTER TABLE public.lich_su_su_dung_ma_giam_gia OWNER TO postgres;

--
-- TOC entry 396 (class 1259 OID 18009)
-- Name: lich_su_ton_kho; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lich_su_ton_kho (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bien_the_san_pham_id uuid NOT NULL,
    don_hang_id uuid,
    nguoi_thuc_hien_id uuid,
    so_luong_thay_doi integer NOT NULL,
    loai_giao_dich character varying(30) NOT NULL,
    ghi_chu text,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_lich_su_ton_kho_loai CHECK (((loai_giao_dich)::text = ANY ((ARRAY['nhap_hang'::character varying, 'xuat_hang'::character varying, 'dat_hang'::character varying, 'huy_don'::character varying, 'dieu_chinh'::character varying, 'hoan_hang'::character varying, 'khac'::character varying])::text[]))),
    CONSTRAINT ck_lich_su_ton_kho_so_luong CHECK ((so_luong_thay_doi <> 0))
);


ALTER TABLE public.lich_su_ton_kho OWNER TO postgres;

--
-- TOC entry 395 (class 1259 OID 17989)
-- Name: lich_su_trang_thai_don_hang; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lich_su_trang_thai_don_hang (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    don_hang_id uuid NOT NULL,
    trang_thai_cu character varying(30),
    trang_thai_moi character varying(30) NOT NULL,
    nguoi_thuc_hien_id uuid,
    ghi_chu text,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.lich_su_trang_thai_don_hang OWNER TO postgres;

--
-- TOC entry 390 (class 1259 OID 17864)
-- Name: ma_giam_gia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ma_giam_gia (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ma character varying(80) NOT NULL,
    ten character varying(200) NOT NULL,
    loai_giam_gia character varying(20) NOT NULL,
    gia_tri numeric(18,2) NOT NULL,
    don_hang_toi_thieu numeric(18,2) DEFAULT 0 NOT NULL,
    tien_giam_toi_da numeric(18,2),
    so_luot_su_dung_toi_da integer,
    so_luot_da_su_dung integer DEFAULT 0 NOT NULL,
    moi_nguoi_su_dung_toi_da integer DEFAULT 1 NOT NULL,
    bat_dau_luc timestamp with time zone NOT NULL,
    ket_thuc_luc timestamp with time zone NOT NULL,
    dang_hoat_dong boolean DEFAULT true NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_ma_giam_gia_gia_tri CHECK ((gia_tri > (0)::numeric)),
    CONSTRAINT ck_ma_giam_gia_loai CHECK (((loai_giam_gia)::text = ANY ((ARRAY['phan_tram'::character varying, 'so_tien'::character varying])::text[]))),
    CONSTRAINT ck_ma_giam_gia_phan_tram CHECK ((((loai_giam_gia)::text <> 'phan_tram'::text) OR (gia_tri <= (100)::numeric))),
    CONSTRAINT ck_ma_giam_gia_so_luot CHECK ((((so_luot_su_dung_toi_da IS NULL) OR (so_luot_su_dung_toi_da > 0)) AND (so_luot_da_su_dung >= 0) AND (moi_nguoi_su_dung_toi_da > 0))),
    CONSTRAINT ck_ma_giam_gia_thoi_gian CHECK ((ket_thuc_luc > bat_dau_luc)),
    CONSTRAINT ck_ma_giam_gia_toi_da CHECK (((tien_giam_toi_da IS NULL) OR (tien_giam_toi_da >= (0)::numeric))),
    CONSTRAINT ck_ma_giam_gia_toi_thieu CHECK ((don_hang_toi_thieu >= (0)::numeric))
);


ALTER TABLE public.ma_giam_gia OWNER TO postgres;

--
-- TOC entry 403 (class 1259 OID 18538)
-- Name: ma_otp_xac_thuc; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ma_otp_xac_thuc (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email character varying(320) NOT NULL,
    muc_dich character varying(40) NOT NULL,
    ma_otp_hash character varying(128) NOT NULL,
    so_lan_thu integer DEFAULT 0 NOT NULL,
    het_han_luc timestamp with time zone NOT NULL,
    da_su_dung_luc timestamp with time zone,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.ma_otp_xac_thuc OWNER TO postgres;

--
-- TOC entry 384 (class 1259 OID 17725)
-- Name: mau_sac; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.mau_sac (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ten character varying(80) NOT NULL,
    ma_hex character varying(7),
    thu_tu_hien_thi integer DEFAULT 0 NOT NULL,
    dang_hoat_dong boolean DEFAULT true NOT NULL,
    CONSTRAINT ck_mau_sac_ma_hex CHECK (((ma_hex IS NULL) OR ((ma_hex)::text ~ '^#[0-9A-Fa-f]{6}$'::text)))
);


ALTER TABLE public.mau_sac OWNER TO postgres;

--
-- TOC entry 377 (class 1259 OID 17617)
-- Name: nguoi_dung; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.nguoi_dung (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ho_ten character varying(150) NOT NULL,
    email character varying(320) NOT NULL,
    mat_khau_hash text NOT NULL,
    so_dien_thoai character varying(30),
    email_da_xac_minh boolean DEFAULT false NOT NULL,
    dang_hoat_dong boolean DEFAULT true NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.nguoi_dung OWNER TO postgres;

--
-- TOC entry 378 (class 1259 OID 17630)
-- Name: nguoi_dung_vai_tro; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.nguoi_dung_vai_tro (
    nguoi_dung_id uuid NOT NULL,
    vai_tro_id uuid NOT NULL,
    ngay_gan timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.nguoi_dung_vai_tro OWNER TO postgres;

--
-- TOC entry 400 (class 1259 OID 18112)
-- Name: nhat_ky_quan_tri; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.nhat_ky_quan_tri (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nguoi_thuc_hien_id uuid,
    hanh_dong character varying(100) NOT NULL,
    doi_tuong character varying(100) NOT NULL,
    doi_tuong_id uuid,
    du_lieu_truoc jsonb,
    du_lieu_sau jsonb,
    dia_chi_ip inet,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.nhat_ky_quan_tri OWNER TO postgres;

--
-- TOC entry 379 (class 1259 OID 17646)
-- Name: phien_dang_nhap; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phien_dang_nhap (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nguoi_dung_id uuid NOT NULL,
    refresh_token_hash character(64) NOT NULL,
    thay_the_boi_hash character(64),
    thiet_bi character varying(250),
    dia_chi_ip inet,
    het_han_luc timestamp with time zone NOT NULL,
    da_thu_hoi_luc timestamp with time zone,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.phien_dang_nhap OWNER TO postgres;

--
-- TOC entry 385 (class 1259 OID 17735)
-- Name: san_pham; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.san_pham (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    danh_muc_id uuid NOT NULL,
    thuong_hieu_id uuid,
    ten character varying(250) NOT NULL,
    slug character varying(280) NOT NULL,
    mo_ta text,
    chat_lieu character varying(200),
    doi_tuong character varying(30),
    trang_thai character varying(30) DEFAULT 'nhap'::character varying NOT NULL,
    noi_bat boolean DEFAULT false NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_san_pham_doi_tuong CHECK (((doi_tuong IS NULL) OR ((doi_tuong)::text = ANY ((ARRAY['nam'::character varying, 'nu'::character varying, 'unisex'::character varying, 'tre_em'::character varying, 'khac'::character varying])::text[])))),
    CONSTRAINT ck_san_pham_trang_thai CHECK (((trang_thai)::text = ANY ((ARRAY['nhap'::character varying, 'dang_ban'::character varying, 'an'::character varying, 'ngung_kinh_doanh'::character varying])::text[])))
);


ALTER TABLE public.san_pham OWNER TO postgres;

--
-- TOC entry 397 (class 1259 OID 18037)
-- Name: san_pham_yeu_thich; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.san_pham_yeu_thich (
    nguoi_dung_id uuid NOT NULL,
    san_pham_id uuid NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.san_pham_yeu_thich OWNER TO postgres;

--
-- TOC entry 393 (class 1259 OID 17948)
-- Name: thanh_toan; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.thanh_toan (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    don_hang_id uuid NOT NULL,
    cong_thanh_toan character varying(80),
    phuong_thuc character varying(30) NOT NULL,
    so_tien numeric(18,2) NOT NULL,
    tien_te character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    trang_thai character varying(30) DEFAULT 'cho_thanh_toan'::character varying NOT NULL,
    ma_giao_dich_nha_cung_cap character varying(200),
    khoa_idempotent character varying(200),
    thoi_diem_thanh_toan timestamp with time zone,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_thanh_toan_so_tien CHECK ((so_tien >= (0)::numeric)),
    CONSTRAINT ck_thanh_toan_trang_thai CHECK (((trang_thai)::text = ANY ((ARRAY['cho_thanh_toan'::character varying, 'dang_xu_ly'::character varying, 'thanh_cong'::character varying, 'that_bai'::character varying, 'da_hoan_tien'::character varying])::text[])))
);


ALTER TABLE public.thanh_toan OWNER TO postgres;

--
-- TOC entry 382 (class 1259 OID 17702)
-- Name: thuong_hieu; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.thuong_hieu (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ten character varying(150) NOT NULL,
    slug character varying(180) NOT NULL,
    mo_ta text,
    duong_dan_logo character varying(800),
    dang_hoat_dong boolean DEFAULT true NOT NULL,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.thuong_hieu OWNER TO postgres;

--
-- TOC entry 376 (class 1259 OID 17606)
-- Name: vai_tro; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vai_tro (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ma character varying(50) NOT NULL,
    ten character varying(100) NOT NULL,
    mo_ta text,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.vai_tro OWNER TO postgres;

--
-- TOC entry 394 (class 1259 OID 17970)
-- Name: van_chuyen; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.van_chuyen (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    don_hang_id uuid NOT NULL,
    don_vi_van_chuyen character varying(150),
    ma_van_don character varying(150),
    trang_thai character varying(30) DEFAULT 'cho_xu_ly'::character varying NOT NULL,
    thoi_diem_gui_hang timestamp with time zone,
    thoi_diem_giao_hang timestamp with time zone,
    ghi_chu text,
    ngay_tao timestamp with time zone DEFAULT now() NOT NULL,
    ngay_cap_nhat timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_van_chuyen_trang_thai CHECK (((trang_thai)::text = ANY ((ARRAY['cho_xu_ly'::character varying, 'da_lay_hang'::character varying, 'dang_giao'::character varying, 'da_giao'::character varying, 'giao_that_bai'::character varying, 'da_huy'::character varying])::text[])))
);


ALTER TABLE public.van_chuyen OWNER TO postgres;

--
-- TOC entry 3925 (class 2606 OID 17814)
-- Name: anh_san_pham anh_san_pham_duong_dan_luu_tru_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_duong_dan_luu_tru_key UNIQUE (duong_dan_luu_tru);


--
-- TOC entry 3927 (class 2606 OID 17812)
-- Name: anh_san_pham anh_san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3914 (class 2606 OID 17777)
-- Name: bien_the_san_pham bien_the_san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3950 (class 2606 OID 17931)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3971 (class 2606 OID 18067)
-- Name: danh_gia_san_pham danh_gia_san_pham_chi_tiet_don_hang_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_chi_tiet_don_hang_id_key UNIQUE (chi_tiet_don_hang_id);


--
-- TOC entry 3973 (class 2606 OID 18065)
-- Name: danh_gia_san_pham danh_gia_san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3890 (class 2606 OID 17693)
-- Name: danh_muc danh_muc_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_pkey PRIMARY KEY (id);


--
-- TOC entry 3892 (class 2606 OID 17695)
-- Name: danh_muc danh_muc_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_slug_key UNIQUE (slug);


--
-- TOC entry 3886 (class 2606 OID 17673)
-- Name: dia_chi_giao_hang dia_chi_giao_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dia_chi_giao_hang
    ADD CONSTRAINT dia_chi_giao_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3943 (class 2606 OID 17906)
-- Name: don_hang don_hang_ma_don_hang_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_ma_don_hang_key UNIQUE (ma_don_hang);


--
-- TOC entry 3945 (class 2606 OID 17904)
-- Name: don_hang don_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3935 (class 2606 OID 17850)
-- Name: gio_hang_chi_tiet gio_hang_chi_tiet_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT gio_hang_chi_tiet_pkey PRIMARY KEY (id);


--
-- TOC entry 3931 (class 2606 OID 17836)
-- Name: gio_hang gio_hang_nguoi_dung_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang
    ADD CONSTRAINT gio_hang_nguoi_dung_id_key UNIQUE (nguoi_dung_id);


--
-- TOC entry 3933 (class 2606 OID 17834)
-- Name: gio_hang gio_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang
    ADD CONSTRAINT gio_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3899 (class 2606 OID 17724)
-- Name: kich_co kich_co_ma_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kich_co
    ADD CONSTRAINT kich_co_ma_key UNIQUE (ma);


--
-- TOC entry 3901 (class 2606 OID 17722)
-- Name: kich_co kich_co_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kich_co
    ADD CONSTRAINT kich_co_pkey PRIMARY KEY (id);


--
-- TOC entry 3979 (class 2606 OID 18093)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_pkey PRIMARY KEY (id);


--
-- TOC entry 3967 (class 2606 OID 18019)
-- Name: lich_su_ton_kho lich_su_ton_kho_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_pkey PRIMARY KEY (id);


--
-- TOC entry 3963 (class 2606 OID 17997)
-- Name: lich_su_trang_thai_don_hang lich_su_trang_thai_don_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_trang_thai_don_hang
    ADD CONSTRAINT lich_su_trang_thai_don_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3940 (class 2606 OID 17882)
-- Name: ma_giam_gia ma_giam_gia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ma_giam_gia
    ADD CONSTRAINT ma_giam_gia_pkey PRIMARY KEY (id);


--
-- TOC entry 3987 (class 2606 OID 18545)
-- Name: ma_otp_xac_thuc ma_otp_xac_thuc_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ma_otp_xac_thuc
    ADD CONSTRAINT ma_otp_xac_thuc_pkey PRIMARY KEY (id);


--
-- TOC entry 3903 (class 2606 OID 17733)
-- Name: mau_sac mau_sac_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mau_sac
    ADD CONSTRAINT mau_sac_pkey PRIMARY KEY (id);


--
-- TOC entry 3876 (class 2606 OID 17628)
-- Name: nguoi_dung nguoi_dung_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung
    ADD CONSTRAINT nguoi_dung_pkey PRIMARY KEY (id);


--
-- TOC entry 3879 (class 2606 OID 17635)
-- Name: nguoi_dung_vai_tro nguoi_dung_vai_tro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung_vai_tro
    ADD CONSTRAINT nguoi_dung_vai_tro_pkey PRIMARY KEY (nguoi_dung_id, vai_tro_id);


--
-- TOC entry 3984 (class 2606 OID 18120)
-- Name: nhat_ky_quan_tri nhat_ky_quan_tri_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhat_ky_quan_tri
    ADD CONSTRAINT nhat_ky_quan_tri_pkey PRIMARY KEY (id);


--
-- TOC entry 3882 (class 2606 OID 17654)
-- Name: phien_dang_nhap phien_dang_nhap_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phien_dang_nhap
    ADD CONSTRAINT phien_dang_nhap_pkey PRIMARY KEY (id);


--
-- TOC entry 3884 (class 2606 OID 17656)
-- Name: phien_dang_nhap phien_dang_nhap_refresh_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phien_dang_nhap
    ADD CONSTRAINT phien_dang_nhap_refresh_token_hash_key UNIQUE (refresh_token_hash);


--
-- TOC entry 3910 (class 2606 OID 17748)
-- Name: san_pham san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3912 (class 2606 OID 17750)
-- Name: san_pham san_pham_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_slug_key UNIQUE (slug);


--
-- TOC entry 3969 (class 2606 OID 18042)
-- Name: san_pham_yeu_thich san_pham_yeu_thich_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham_yeu_thich
    ADD CONSTRAINT san_pham_yeu_thich_pkey PRIMARY KEY (nguoi_dung_id, san_pham_id);


--
-- TOC entry 3954 (class 2606 OID 17961)
-- Name: thanh_toan thanh_toan_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thanh_toan
    ADD CONSTRAINT thanh_toan_pkey PRIMARY KEY (id);


--
-- TOC entry 3895 (class 2606 OID 17712)
-- Name: thuong_hieu thuong_hieu_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thuong_hieu
    ADD CONSTRAINT thuong_hieu_pkey PRIMARY KEY (id);


--
-- TOC entry 3897 (class 2606 OID 17714)
-- Name: thuong_hieu thuong_hieu_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thuong_hieu
    ADD CONSTRAINT thuong_hieu_slug_key UNIQUE (slug);


--
-- TOC entry 3918 (class 2606 OID 17779)
-- Name: bien_the_san_pham uq_bien_the_id_san_pham; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT uq_bien_the_id_san_pham UNIQUE (id, san_pham_id);


--
-- TOC entry 3976 (class 2606 OID 18069)
-- Name: danh_gia_san_pham uq_danh_gia_nguoi_dung_san_pham; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT uq_danh_gia_nguoi_dung_san_pham UNIQUE (nguoi_dung_id, san_pham_id);


--
-- TOC entry 3938 (class 2606 OID 17852)
-- Name: gio_hang_chi_tiet uq_gio_hang_bien_the; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT uq_gio_hang_bien_the UNIQUE (gio_hang_id, bien_the_san_pham_id);


--
-- TOC entry 3981 (class 2606 OID 18095)
-- Name: lich_su_su_dung_ma_giam_gia uq_ma_giam_gia_don_hang; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT uq_ma_giam_gia_don_hang UNIQUE (ma_giam_gia_id, don_hang_id);


--
-- TOC entry 3872 (class 2606 OID 17616)
-- Name: vai_tro vai_tro_ma_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vai_tro
    ADD CONSTRAINT vai_tro_ma_key UNIQUE (ma);


--
-- TOC entry 3874 (class 2606 OID 17614)
-- Name: vai_tro vai_tro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vai_tro
    ADD CONSTRAINT vai_tro_pkey PRIMARY KEY (id);


--
-- TOC entry 3958 (class 2606 OID 17983)
-- Name: van_chuyen van_chuyen_don_hang_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.van_chuyen
    ADD CONSTRAINT van_chuyen_don_hang_id_key UNIQUE (don_hang_id);


--
-- TOC entry 3960 (class 2606 OID 17981)
-- Name: van_chuyen van_chuyen_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.van_chuyen
    ADD CONSTRAINT van_chuyen_pkey PRIMARY KEY (id);


--
-- TOC entry 3985 (class 1259 OID 18546)
-- Name: idx_ma_otp_email_muc_dich; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ma_otp_email_muc_dich ON public.ma_otp_xac_thuc USING btree (email, muc_dich, ngay_tao DESC);


--
-- TOC entry 3928 (class 1259 OID 17826)
-- Name: ix_anh_san_pham_sap_xep; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_anh_san_pham_sap_xep ON public.anh_san_pham USING btree (san_pham_id, thu_tu_hien_thi);


--
-- TOC entry 3915 (class 1259 OID 17801)
-- Name: ix_bien_the_loc_gia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bien_the_loc_gia ON public.bien_the_san_pham USING btree (gia_ban) WHERE (dang_ban = true);


--
-- TOC entry 3916 (class 1259 OID 17800)
-- Name: ix_bien_the_san_pham; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bien_the_san_pham ON public.bien_the_san_pham USING btree (san_pham_id);


--
-- TOC entry 3951 (class 1259 OID 17947)
-- Name: ix_chi_tiet_don_hang_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_chi_tiet_don_hang_don_hang ON public.chi_tiet_don_hang USING btree (don_hang_id);


--
-- TOC entry 3974 (class 1259 OID 18085)
-- Name: ix_danh_gia_san_pham; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_danh_gia_san_pham ON public.danh_gia_san_pham USING btree (san_pham_id, trang_thai, ngay_tao DESC);


--
-- TOC entry 3893 (class 1259 OID 17701)
-- Name: ix_danh_muc_cha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_danh_muc_cha ON public.danh_muc USING btree (danh_muc_cha_id);


--
-- TOC entry 3887 (class 1259 OID 17680)
-- Name: ix_dia_chi_nguoi_dung; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_dia_chi_nguoi_dung ON public.dia_chi_giao_hang USING btree (nguoi_dung_id);


--
-- TOC entry 3946 (class 1259 OID 17918)
-- Name: ix_don_hang_nguoi_dung_ngay_tao; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_don_hang_nguoi_dung_ngay_tao ON public.don_hang USING btree (nguoi_dung_id, ngay_tao DESC);


--
-- TOC entry 3947 (class 1259 OID 17919)
-- Name: ix_don_hang_trang_thai_ngay_tao; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_don_hang_trang_thai_ngay_tao ON public.don_hang USING btree (trang_thai, ngay_tao DESC);


--
-- TOC entry 3936 (class 1259 OID 17863)
-- Name: ix_gio_hang_chi_tiet_gio_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_gio_hang_chi_tiet_gio_hang ON public.gio_hang_chi_tiet USING btree (gio_hang_id);


--
-- TOC entry 3977 (class 1259 OID 18111)
-- Name: ix_lich_su_ma_giam_gia_nguoi_dung; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_ma_giam_gia_nguoi_dung ON public.lich_su_su_dung_ma_giam_gia USING btree (ma_giam_gia_id, nguoi_dung_id);


--
-- TOC entry 3964 (class 1259 OID 18035)
-- Name: ix_lich_su_ton_kho_bien_the; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_ton_kho_bien_the ON public.lich_su_ton_kho USING btree (bien_the_san_pham_id, ngay_tao DESC);


--
-- TOC entry 3965 (class 1259 OID 18036)
-- Name: ix_lich_su_ton_kho_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_ton_kho_don_hang ON public.lich_su_ton_kho USING btree (don_hang_id) WHERE (don_hang_id IS NOT NULL);


--
-- TOC entry 3961 (class 1259 OID 18008)
-- Name: ix_lich_su_trang_thai_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_trang_thai_don_hang ON public.lich_su_trang_thai_don_hang USING btree (don_hang_id, ngay_tao DESC);


--
-- TOC entry 3982 (class 1259 OID 18126)
-- Name: ix_nhat_ky_quan_tri_nguoi_thuc_hien; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_nhat_ky_quan_tri_nguoi_thuc_hien ON public.nhat_ky_quan_tri USING btree (nguoi_thuc_hien_id, ngay_tao DESC);


--
-- TOC entry 3880 (class 1259 OID 17662)
-- Name: ix_phien_dang_nhap_nguoi_dung; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_phien_dang_nhap_nguoi_dung ON public.phien_dang_nhap USING btree (nguoi_dung_id, het_han_luc DESC);


--
-- TOC entry 3905 (class 1259 OID 17761)
-- Name: ix_san_pham_danh_muc_trang_thai; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_danh_muc_trang_thai ON public.san_pham USING btree (danh_muc_id, trang_thai);


--
-- TOC entry 3906 (class 1259 OID 17763)
-- Name: ix_san_pham_ngay_tao; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_ngay_tao ON public.san_pham USING btree (ngay_tao DESC);


--
-- TOC entry 3907 (class 1259 OID 17764)
-- Name: ix_san_pham_noi_bat; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_noi_bat ON public.san_pham USING btree (noi_bat) WHERE ((noi_bat = true) AND ((trang_thai)::text = 'dang_ban'::text));


--
-- TOC entry 3908 (class 1259 OID 17762)
-- Name: ix_san_pham_thuong_hieu; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_thuong_hieu ON public.san_pham USING btree (thuong_hieu_id);


--
-- TOC entry 3952 (class 1259 OID 17969)
-- Name: ix_thanh_toan_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_thanh_toan_don_hang ON public.thanh_toan USING btree (don_hang_id);


--
-- TOC entry 3929 (class 1259 OID 17825)
-- Name: ux_anh_san_pham_anh_chinh; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_anh_san_pham_anh_chinh ON public.anh_san_pham USING btree (san_pham_id) WHERE (la_anh_chinh = true);


--
-- TOC entry 3919 (class 1259 OID 17798)
-- Name: ux_bien_the_chi_mau; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_chi_mau ON public.bien_the_san_pham USING btree (san_pham_id, mau_sac_id) WHERE ((kich_co_id IS NULL) AND (mau_sac_id IS NOT NULL));


--
-- TOC entry 3920 (class 1259 OID 17797)
-- Name: ux_bien_the_chi_size; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_chi_size ON public.bien_the_san_pham USING btree (san_pham_id, kich_co_id) WHERE ((kich_co_id IS NOT NULL) AND (mau_sac_id IS NULL));


--
-- TOC entry 3921 (class 1259 OID 17799)
-- Name: ux_bien_the_khong_phan_loai; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_khong_phan_loai ON public.bien_the_san_pham USING btree (san_pham_id) WHERE ((kich_co_id IS NULL) AND (mau_sac_id IS NULL));


--
-- TOC entry 3922 (class 1259 OID 17796)
-- Name: ux_bien_the_size_mau; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_size_mau ON public.bien_the_san_pham USING btree (san_pham_id, kich_co_id, mau_sac_id) WHERE ((kich_co_id IS NOT NULL) AND (mau_sac_id IS NOT NULL));


--
-- TOC entry 3923 (class 1259 OID 17795)
-- Name: ux_bien_the_sku; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_sku ON public.bien_the_san_pham USING btree (lower((sku)::text));


--
-- TOC entry 3888 (class 1259 OID 17679)
-- Name: ux_dia_chi_mac_dinh; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_dia_chi_mac_dinh ON public.dia_chi_giao_hang USING btree (nguoi_dung_id) WHERE (la_mac_dinh = true);


--
-- TOC entry 3948 (class 1259 OID 17917)
-- Name: ux_don_hang_idempotent; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_don_hang_idempotent ON public.don_hang USING btree (nguoi_dung_id, khoa_idempotent) WHERE (khoa_idempotent IS NOT NULL);


--
-- TOC entry 3941 (class 1259 OID 17883)
-- Name: ux_ma_giam_gia_ma; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_ma_giam_gia_ma ON public.ma_giam_gia USING btree (lower((ma)::text));


--
-- TOC entry 3904 (class 1259 OID 17734)
-- Name: ux_mau_sac_ten; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_mau_sac_ten ON public.mau_sac USING btree (lower((ten)::text));


--
-- TOC entry 3877 (class 1259 OID 17629)
-- Name: ux_nguoi_dung_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_nguoi_dung_email ON public.nguoi_dung USING btree (lower((email)::text));


--
-- TOC entry 3955 (class 1259 OID 17967)
-- Name: ux_thanh_toan_idempotent; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_thanh_toan_idempotent ON public.thanh_toan USING btree (khoa_idempotent) WHERE (khoa_idempotent IS NOT NULL);


--
-- TOC entry 3956 (class 1259 OID 17968)
-- Name: ux_thanh_toan_ma_giao_dich; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_thanh_toan_ma_giao_dich ON public.thanh_toan USING btree (cong_thanh_toan, ma_giao_dich_nha_cung_cap) WHERE (ma_giao_dich_nha_cung_cap IS NOT NULL);


--
-- TOC entry 3998 (class 2606 OID 17820)
-- Name: anh_san_pham anh_san_pham_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE SET NULL;


--
-- TOC entry 3999 (class 2606 OID 17815)
-- Name: anh_san_pham anh_san_pham_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE CASCADE;


--
-- TOC entry 3995 (class 2606 OID 17785)
-- Name: bien_the_san_pham bien_the_san_pham_kich_co_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_kich_co_id_fkey FOREIGN KEY (kich_co_id) REFERENCES public.kich_co(id) ON DELETE RESTRICT;


--
-- TOC entry 3996 (class 2606 OID 17790)
-- Name: bien_the_san_pham bien_the_san_pham_mau_sac_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_mau_sac_id_fkey FOREIGN KEY (mau_sac_id) REFERENCES public.mau_sac(id) ON DELETE RESTRICT;


--
-- TOC entry 3997 (class 2606 OID 17780)
-- Name: bien_the_san_pham bien_the_san_pham_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 4005 (class 2606 OID 17942)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE SET NULL;


--
-- TOC entry 4006 (class 2606 OID 17932)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE CASCADE;


--
-- TOC entry 4007 (class 2606 OID 17937)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE SET NULL;


--
-- TOC entry 4017 (class 2606 OID 18080)
-- Name: danh_gia_san_pham danh_gia_san_pham_chi_tiet_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_chi_tiet_don_hang_id_fkey FOREIGN KEY (chi_tiet_don_hang_id) REFERENCES public.chi_tiet_don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4018 (class 2606 OID 18070)
-- Name: danh_gia_san_pham danh_gia_san_pham_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE RESTRICT;


--
-- TOC entry 4019 (class 2606 OID 18075)
-- Name: danh_gia_san_pham danh_gia_san_pham_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 3992 (class 2606 OID 17696)
-- Name: danh_muc danh_muc_danh_muc_cha_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_danh_muc_cha_id_fkey FOREIGN KEY (danh_muc_cha_id) REFERENCES public.danh_muc(id) ON DELETE SET NULL;


--
-- TOC entry 3991 (class 2606 OID 17674)
-- Name: dia_chi_giao_hang dia_chi_giao_hang_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dia_chi_giao_hang
    ADD CONSTRAINT dia_chi_giao_hang_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 4003 (class 2606 OID 17912)
-- Name: don_hang don_hang_ma_giam_gia_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_ma_giam_gia_id_fkey FOREIGN KEY (ma_giam_gia_id) REFERENCES public.ma_giam_gia(id) ON DELETE SET NULL;


--
-- TOC entry 4004 (class 2606 OID 17907)
-- Name: don_hang don_hang_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE RESTRICT;


--
-- TOC entry 4001 (class 2606 OID 17858)
-- Name: gio_hang_chi_tiet gio_hang_chi_tiet_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT gio_hang_chi_tiet_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 4002 (class 2606 OID 17853)
-- Name: gio_hang_chi_tiet gio_hang_chi_tiet_gio_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT gio_hang_chi_tiet_gio_hang_id_fkey FOREIGN KEY (gio_hang_id) REFERENCES public.gio_hang(id) ON DELETE CASCADE;


--
-- TOC entry 4000 (class 2606 OID 17837)
-- Name: gio_hang gio_hang_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang
    ADD CONSTRAINT gio_hang_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 4020 (class 2606 OID 18101)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4021 (class 2606 OID 18096)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_ma_giam_gia_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_ma_giam_gia_id_fkey FOREIGN KEY (ma_giam_gia_id) REFERENCES public.ma_giam_gia(id) ON DELETE RESTRICT;


--
-- TOC entry 4022 (class 2606 OID 18106)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE RESTRICT;


--
-- TOC entry 4012 (class 2606 OID 18020)
-- Name: lich_su_ton_kho lich_su_ton_kho_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 4013 (class 2606 OID 18025)
-- Name: lich_su_ton_kho lich_su_ton_kho_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE SET NULL;


--
-- TOC entry 4014 (class 2606 OID 18030)
-- Name: lich_su_ton_kho lich_su_ton_kho_nguoi_thuc_hien_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_nguoi_thuc_hien_id_fkey FOREIGN KEY (nguoi_thuc_hien_id) REFERENCES public.nguoi_dung(id) ON DELETE SET NULL;


--
-- TOC entry 4010 (class 2606 OID 17998)
-- Name: lich_su_trang_thai_don_hang lich_su_trang_thai_don_hang_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_trang_thai_don_hang
    ADD CONSTRAINT lich_su_trang_thai_don_hang_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4011 (class 2606 OID 18003)
-- Name: lich_su_trang_thai_don_hang lich_su_trang_thai_don_hang_nguoi_thuc_hien_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_trang_thai_don_hang
    ADD CONSTRAINT lich_su_trang_thai_don_hang_nguoi_thuc_hien_id_fkey FOREIGN KEY (nguoi_thuc_hien_id) REFERENCES public.nguoi_dung(id) ON DELETE SET NULL;


--
-- TOC entry 3988 (class 2606 OID 17636)
-- Name: nguoi_dung_vai_tro nguoi_dung_vai_tro_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung_vai_tro
    ADD CONSTRAINT nguoi_dung_vai_tro_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 3989 (class 2606 OID 17641)
-- Name: nguoi_dung_vai_tro nguoi_dung_vai_tro_vai_tro_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung_vai_tro
    ADD CONSTRAINT nguoi_dung_vai_tro_vai_tro_id_fkey FOREIGN KEY (vai_tro_id) REFERENCES public.vai_tro(id) ON DELETE RESTRICT;


--
-- TOC entry 4023 (class 2606 OID 18121)
-- Name: nhat_ky_quan_tri nhat_ky_quan_tri_nguoi_thuc_hien_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhat_ky_quan_tri
    ADD CONSTRAINT nhat_ky_quan_tri_nguoi_thuc_hien_id_fkey FOREIGN KEY (nguoi_thuc_hien_id) REFERENCES public.nguoi_dung(id) ON DELETE SET NULL;


--
-- TOC entry 3990 (class 2606 OID 17657)
-- Name: phien_dang_nhap phien_dang_nhap_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phien_dang_nhap
    ADD CONSTRAINT phien_dang_nhap_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 3993 (class 2606 OID 17751)
-- Name: san_pham san_pham_danh_muc_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_danh_muc_id_fkey FOREIGN KEY (danh_muc_id) REFERENCES public.danh_muc(id) ON DELETE RESTRICT;


--
-- TOC entry 3994 (class 2606 OID 17756)
-- Name: san_pham san_pham_thuong_hieu_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_thuong_hieu_id_fkey FOREIGN KEY (thuong_hieu_id) REFERENCES public.thuong_hieu(id) ON DELETE SET NULL;


--
-- TOC entry 4015 (class 2606 OID 18043)
-- Name: san_pham_yeu_thich san_pham_yeu_thich_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham_yeu_thich
    ADD CONSTRAINT san_pham_yeu_thich_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 4016 (class 2606 OID 18048)
-- Name: san_pham_yeu_thich san_pham_yeu_thich_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham_yeu_thich
    ADD CONSTRAINT san_pham_yeu_thich_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE CASCADE;


--
-- TOC entry 4008 (class 2606 OID 17962)
-- Name: thanh_toan thanh_toan_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thanh_toan
    ADD CONSTRAINT thanh_toan_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4009 (class 2606 OID 17984)
-- Name: van_chuyen van_chuyen_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.van_chuyen
    ADD CONSTRAINT van_chuyen_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4183 (class 0 OID 17802)
-- Dependencies: 387
-- Name: anh_san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.anh_san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4182 (class 0 OID 17765)
-- Dependencies: 386
-- Name: bien_the_san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.bien_the_san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4188 (class 0 OID 17920)
-- Dependencies: 392
-- Name: chi_tiet_don_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.chi_tiet_don_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4194 (class 0 OID 18053)
-- Dependencies: 398
-- Name: danh_gia_san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.danh_gia_san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4177 (class 0 OID 17681)
-- Dependencies: 381
-- Name: danh_muc; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.danh_muc ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4176 (class 0 OID 17663)
-- Dependencies: 380
-- Name: dia_chi_giao_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.dia_chi_giao_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4187 (class 0 OID 17884)
-- Dependencies: 391
-- Name: don_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.don_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4184 (class 0 OID 17827)
-- Dependencies: 388
-- Name: gio_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.gio_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4185 (class 0 OID 17842)
-- Dependencies: 389
-- Name: gio_hang_chi_tiet; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.gio_hang_chi_tiet ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4179 (class 0 OID 17715)
-- Dependencies: 383
-- Name: kich_co; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.kich_co ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4195 (class 0 OID 18086)
-- Dependencies: 399
-- Name: lich_su_su_dung_ma_giam_gia; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.lich_su_su_dung_ma_giam_gia ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4192 (class 0 OID 18009)
-- Dependencies: 396
-- Name: lich_su_ton_kho; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.lich_su_ton_kho ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4191 (class 0 OID 17989)
-- Dependencies: 395
-- Name: lich_su_trang_thai_don_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.lich_su_trang_thai_don_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4186 (class 0 OID 17864)
-- Dependencies: 390
-- Name: ma_giam_gia; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.ma_giam_gia ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4180 (class 0 OID 17725)
-- Dependencies: 384
-- Name: mau_sac; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.mau_sac ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4173 (class 0 OID 17617)
-- Dependencies: 377
-- Name: nguoi_dung; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.nguoi_dung ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4174 (class 0 OID 17630)
-- Dependencies: 378
-- Name: nguoi_dung_vai_tro; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.nguoi_dung_vai_tro ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4196 (class 0 OID 18112)
-- Dependencies: 400
-- Name: nhat_ky_quan_tri; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.nhat_ky_quan_tri ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4175 (class 0 OID 17646)
-- Dependencies: 379
-- Name: phien_dang_nhap; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.phien_dang_nhap ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4181 (class 0 OID 17735)
-- Dependencies: 385
-- Name: san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4193 (class 0 OID 18037)
-- Dependencies: 397
-- Name: san_pham_yeu_thich; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.san_pham_yeu_thich ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4189 (class 0 OID 17948)
-- Dependencies: 393
-- Name: thanh_toan; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.thanh_toan ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4178 (class 0 OID 17702)
-- Dependencies: 382
-- Name: thuong_hieu; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.thuong_hieu ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4172 (class 0 OID 17606)
-- Dependencies: 376
-- Name: vai_tro; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.vai_tro ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4190 (class 0 OID 17970)
-- Dependencies: 394
-- Name: van_chuyen; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.van_chuyen ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4203 (class 0 OID 0)
-- Dependencies: 387
-- Name: TABLE anh_san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.anh_san_pham TO anon;
GRANT ALL ON TABLE public.anh_san_pham TO authenticated;
GRANT ALL ON TABLE public.anh_san_pham TO service_role;


--
-- TOC entry 4204 (class 0 OID 0)
-- Dependencies: 386
-- Name: TABLE bien_the_san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.bien_the_san_pham TO anon;
GRANT ALL ON TABLE public.bien_the_san_pham TO authenticated;
GRANT ALL ON TABLE public.bien_the_san_pham TO service_role;


--
-- TOC entry 4205 (class 0 OID 0)
-- Dependencies: 392
-- Name: TABLE chi_tiet_don_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.chi_tiet_don_hang TO anon;
GRANT ALL ON TABLE public.chi_tiet_don_hang TO authenticated;
GRANT ALL ON TABLE public.chi_tiet_don_hang TO service_role;


--
-- TOC entry 4206 (class 0 OID 0)
-- Dependencies: 398
-- Name: TABLE danh_gia_san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.danh_gia_san_pham TO anon;
GRANT ALL ON TABLE public.danh_gia_san_pham TO authenticated;
GRANT ALL ON TABLE public.danh_gia_san_pham TO service_role;


--
-- TOC entry 4207 (class 0 OID 0)
-- Dependencies: 381
-- Name: TABLE danh_muc; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.danh_muc TO anon;
GRANT ALL ON TABLE public.danh_muc TO authenticated;
GRANT ALL ON TABLE public.danh_muc TO service_role;


--
-- TOC entry 4208 (class 0 OID 0)
-- Dependencies: 380
-- Name: TABLE dia_chi_giao_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.dia_chi_giao_hang TO anon;
GRANT ALL ON TABLE public.dia_chi_giao_hang TO authenticated;
GRANT ALL ON TABLE public.dia_chi_giao_hang TO service_role;


--
-- TOC entry 4209 (class 0 OID 0)
-- Dependencies: 391
-- Name: TABLE don_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.don_hang TO anon;
GRANT ALL ON TABLE public.don_hang TO authenticated;
GRANT ALL ON TABLE public.don_hang TO service_role;


--
-- TOC entry 4210 (class 0 OID 0)
-- Dependencies: 388
-- Name: TABLE gio_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.gio_hang TO anon;
GRANT ALL ON TABLE public.gio_hang TO authenticated;
GRANT ALL ON TABLE public.gio_hang TO service_role;


--
-- TOC entry 4211 (class 0 OID 0)
-- Dependencies: 389
-- Name: TABLE gio_hang_chi_tiet; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.gio_hang_chi_tiet TO anon;
GRANT ALL ON TABLE public.gio_hang_chi_tiet TO authenticated;
GRANT ALL ON TABLE public.gio_hang_chi_tiet TO service_role;


--
-- TOC entry 4212 (class 0 OID 0)
-- Dependencies: 383
-- Name: TABLE kich_co; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.kich_co TO anon;
GRANT ALL ON TABLE public.kich_co TO authenticated;
GRANT ALL ON TABLE public.kich_co TO service_role;


--
-- TOC entry 4213 (class 0 OID 0)
-- Dependencies: 399
-- Name: TABLE lich_su_su_dung_ma_giam_gia; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.lich_su_su_dung_ma_giam_gia TO anon;
GRANT ALL ON TABLE public.lich_su_su_dung_ma_giam_gia TO authenticated;
GRANT ALL ON TABLE public.lich_su_su_dung_ma_giam_gia TO service_role;


--
-- TOC entry 4214 (class 0 OID 0)
-- Dependencies: 396
-- Name: TABLE lich_su_ton_kho; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.lich_su_ton_kho TO anon;
GRANT ALL ON TABLE public.lich_su_ton_kho TO authenticated;
GRANT ALL ON TABLE public.lich_su_ton_kho TO service_role;


--
-- TOC entry 4215 (class 0 OID 0)
-- Dependencies: 395
-- Name: TABLE lich_su_trang_thai_don_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.lich_su_trang_thai_don_hang TO anon;
GRANT ALL ON TABLE public.lich_su_trang_thai_don_hang TO authenticated;
GRANT ALL ON TABLE public.lich_su_trang_thai_don_hang TO service_role;


--
-- TOC entry 4216 (class 0 OID 0)
-- Dependencies: 390
-- Name: TABLE ma_giam_gia; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.ma_giam_gia TO anon;
GRANT ALL ON TABLE public.ma_giam_gia TO authenticated;
GRANT ALL ON TABLE public.ma_giam_gia TO service_role;


--
-- TOC entry 4217 (class 0 OID 0)
-- Dependencies: 403
-- Name: TABLE ma_otp_xac_thuc; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.ma_otp_xac_thuc TO anon;
GRANT ALL ON TABLE public.ma_otp_xac_thuc TO authenticated;
GRANT ALL ON TABLE public.ma_otp_xac_thuc TO service_role;


--
-- TOC entry 4218 (class 0 OID 0)
-- Dependencies: 384
-- Name: TABLE mau_sac; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.mau_sac TO anon;
GRANT ALL ON TABLE public.mau_sac TO authenticated;
GRANT ALL ON TABLE public.mau_sac TO service_role;


--
-- TOC entry 4219 (class 0 OID 0)
-- Dependencies: 377
-- Name: TABLE nguoi_dung; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.nguoi_dung TO anon;
GRANT ALL ON TABLE public.nguoi_dung TO authenticated;
GRANT ALL ON TABLE public.nguoi_dung TO service_role;


--
-- TOC entry 4220 (class 0 OID 0)
-- Dependencies: 378
-- Name: TABLE nguoi_dung_vai_tro; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.nguoi_dung_vai_tro TO anon;
GRANT ALL ON TABLE public.nguoi_dung_vai_tro TO authenticated;
GRANT ALL ON TABLE public.nguoi_dung_vai_tro TO service_role;


--
-- TOC entry 4221 (class 0 OID 0)
-- Dependencies: 400
-- Name: TABLE nhat_ky_quan_tri; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.nhat_ky_quan_tri TO anon;
GRANT ALL ON TABLE public.nhat_ky_quan_tri TO authenticated;
GRANT ALL ON TABLE public.nhat_ky_quan_tri TO service_role;


--
-- TOC entry 4222 (class 0 OID 0)
-- Dependencies: 379
-- Name: TABLE phien_dang_nhap; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.phien_dang_nhap TO anon;
GRANT ALL ON TABLE public.phien_dang_nhap TO authenticated;
GRANT ALL ON TABLE public.phien_dang_nhap TO service_role;


--
-- TOC entry 4223 (class 0 OID 0)
-- Dependencies: 385
-- Name: TABLE san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.san_pham TO anon;
GRANT ALL ON TABLE public.san_pham TO authenticated;
GRANT ALL ON TABLE public.san_pham TO service_role;


--
-- TOC entry 4224 (class 0 OID 0)
-- Dependencies: 397
-- Name: TABLE san_pham_yeu_thich; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.san_pham_yeu_thich TO anon;
GRANT ALL ON TABLE public.san_pham_yeu_thich TO authenticated;
GRANT ALL ON TABLE public.san_pham_yeu_thich TO service_role;


--
-- TOC entry 4225 (class 0 OID 0)
-- Dependencies: 393
-- Name: TABLE thanh_toan; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.thanh_toan TO anon;
GRANT ALL ON TABLE public.thanh_toan TO authenticated;
GRANT ALL ON TABLE public.thanh_toan TO service_role;


--
-- TOC entry 4226 (class 0 OID 0)
-- Dependencies: 382
-- Name: TABLE thuong_hieu; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.thuong_hieu TO anon;
GRANT ALL ON TABLE public.thuong_hieu TO authenticated;
GRANT ALL ON TABLE public.thuong_hieu TO service_role;


--
-- TOC entry 4227 (class 0 OID 0)
-- Dependencies: 376
-- Name: TABLE vai_tro; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.vai_tro TO anon;
GRANT ALL ON TABLE public.vai_tro TO authenticated;
GRANT ALL ON TABLE public.vai_tro TO service_role;


--
-- TOC entry 4228 (class 0 OID 0)
-- Dependencies: 394
-- Name: TABLE van_chuyen; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.van_chuyen TO anon;
GRANT ALL ON TABLE public.van_chuyen TO authenticated;
GRANT ALL ON TABLE public.van_chuyen TO service_role;


-- Completed on 2026-12-12 08:02:41

--
-- PostgreSQL database dump complete
--

\unrestrict rbWl7rF2UZiUsbXiijG4MdWpIDRYjXOTMrAH0exaoTXP1gzIdlolMSfenso9V8j

