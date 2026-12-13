--
-- PostgreSQL database dump
--

\restrict hGJHPqosP2RwgOKSvEyyzbpJ7hdRaL0vTkovX3ZYhVOfYkUSjScZWirdVtlm8Oe

-- Dumped from database version 17.11
-- Dumped by pg_dump version 18.3

-- Started on 2026-12-11 09:37:30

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

--
-- TOC entry 4219 (class 1262 OID 5)
-- Name: postgres; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE postgres WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE_PROVIDER = icu LOCALE = 'en_US.UTF-8' ICU_LOCALE = 'en-US';


ALTER DATABASE postgres OWNER TO postgres;

\unrestrict hGJHPqosP2RwgOKSvEyyzbpJ7hdRaL0vTkovX3ZYhVOfYkUSjScZWirdVtlm8Oe
\connect postgres
\restrict hGJHPqosP2RwgOKSvEyyzbpJ7hdRaL0vTkovX3ZYhVOfYkUSjScZWirdVtlm8Oe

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

--
-- TOC entry 4220 (class 0 OID 0)
-- Dependencies: 4219
-- Name: DATABASE postgres; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON DATABASE postgres IS 'default administrative connection database';


--
-- TOC entry 4222 (class 0 OID 0)
-- Name: postgres; Type: DATABASE PROPERTIES; Schema: -; Owner: postgres
--

ALTER DATABASE postgres SET "app.settings.jwt_exp" TO '3600';


\unrestrict hGJHPqosP2RwgOKSvEyyzbpJ7hdRaL0vTkovX3ZYhVOfYkUSjScZWirdVtlm8Oe
\connect postgres
\restrict hGJHPqosP2RwgOKSvEyyzbpJ7hdRaL0vTkovX3ZYhVOfYkUSjScZWirdVtlm8Oe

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
-- TOC entry 4200 (class 0 OID 17802)
-- Dependencies: 387
-- Data for Name: anh_san_pham; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.anh_san_pham (id, san_pham_id, bien_the_san_pham_id, duong_dan_luu_tru, mo_ta_anh, la_anh_chinh, thu_tu_hien_thi, ngay_tao) FROM stdin;
87c13edf-d13f-437c-b855-3f43d29dbf79	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	\N	san-pham/44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0/01fc26ec87ce42088c2c6dc253678296.png	Mặt trước sp	t	1	2026-11-06 08:40:19.717103+00
d6fb7566-d66f-4d64-9cd7-ecee6aded05c	ec5f1281-d9e7-4e77-b400-63af1b676a9e	\N	san-pham/ec5f1281-d9e7-4e77-b400-63af1b676a9e/9f465725c7fa4cc091b82488de6c330c.jpg	Áo thun polo nam	t	1	2026-11-06 08:44:28.035378+00
5904a47c-5146-4a18-a41d-ff49da372170	d64f24b1-db18-4c40-9ef2-3f8acfb2ddf7	\N	san-pham/d64f24b1-db18-4c40-9ef2-3f8acfb2ddf7/7c16db30f17b4cc4898a5eacc2d02bac.jpg	Áo sơ mi trắng	t	1	2026-11-06 08:50:32.848107+00
f6def9c6-3815-4d7e-bf5f-91a7da44ae35	ddcef301-1008-4965-b747-0a6f5aeb6ba0	\N	san-pham/ddcef301-1008-4965-b747-0a6f5aeb6ba0/5045e854818b439293b09f3cf27050b2.jpg	\N	t	1	2026-11-06 08:57:00.995896+00
55ff0c5a-cc14-4911-95c4-feb07e1dcd11	491250a5-37a0-4e1c-8d91-9878337c5086	\N	san-pham/491250a5-37a0-4e1c-8d91-9878337c5086/78d747b71b0942e79f0ebf14b9637b0c.jpg	áo thun dài tay dáng ôm kèm khăn choàng cổ	t	0	2026-11-06 09:04:51.957879+00
e4f03269-2b74-4ece-9a5b-45a240884a6e	26f8c00a-8dc9-4026-9f70-3ff1bfbf2e6a	\N	san-pham/26f8c00a-8dc9-4026-9f70-3ff1bfbf2e6a/dbaefcf49cfb413e9c8cdc8ffaaba6aa.jpg	\N	t	0	2026-11-06 12:07:04.952692+00
45616555-19cb-46ed-9684-d493ea7c68bc	a5f7becc-e9aa-4650-97bf-431636728324	\N	san-pham/a5f7becc-e9aa-4650-97bf-431636728324/f28824733371479698e21fa98549c9b0.jpg	\N	t	0	2026-11-06 12:12:35.612916+00
2fb22572-34d5-4ad5-908e-02f90d71b34c	c1b53769-784f-4365-b1ae-173aedbadf2e	\N	san-pham/c1b53769-784f-4365-b1ae-173aedbadf2e/bae2cf9f69d545f19559699ae9a48cb7.jpg	\N	t	0	2026-11-08 06:32:44.344932+00
75e4609f-1980-4327-af05-14c0f0d8a296	c1b53769-784f-4365-b1ae-173aedbadf2e	\N	san-pham/c1b53769-784f-4365-b1ae-173aedbadf2e/20630405184e483783aacbaa16215266.jpg	\N	f	0	2026-11-08 11:13:57.226016+00
1cbe50c5-126c-44c5-ade7-b8e5d3a30250	c1b53769-784f-4365-b1ae-173aedbadf2e	\N	san-pham/c1b53769-784f-4365-b1ae-173aedbadf2e/e436dc097c764e8bbf3e649f37ba9fec.webp	\N	f	0	2026-11-08 11:19:31.996785+00
dac3afda-9dc7-4212-a361-7e907fecf6df	9561ebd1-3a07-4265-a8e1-d77fde8bc50a	\N	san-pham/9561ebd1-3a07-4265-a8e1-d77fde8bc50a/18c22b4640d54e6d9186dbccc039051a.jpg	\N	t	0	2026-11-09 06:39:50.57342+00
7e2276f8-8a64-4ed9-83ee-bd9136f6590f	d8093fe4-f473-4e4d-8520-9506913779f3	\N	san-pham/d8093fe4-f473-4e4d-8520-9506913779f3/8560b5e8dc9b4a3d942554a61468d44d.webp	\N	t	0	2026-11-09 07:19:59.187821+00
75e89021-80cc-4a0e-8188-36ebecd48352	e6ed22ae-c975-4128-823c-7c1c8f11f664	\N	san-pham/e6ed22ae-c975-4128-823c-7c1c8f11f664/1c5f3264525d48ebb403ea3d83da513b.webp	\N	t	0	2026-11-10 07:32:30.497446+00
1f76972d-a392-4d4f-94ab-659572ee2dac	0525568e-e405-4064-946a-27fa381b1b89	\N	san-pham/0525568e-e405-4064-946a-27fa381b1b89/3542e6d9ddf34a0aae04ba9238d9846a.webp	\N	t	0	2026-11-10 07:45:04.172167+00
a0d33a6d-e4af-4161-b626-0b1d0917365b	08ca8ddd-0afc-4965-978f-9b50a2d9d8dd	\N	san-pham/08ca8ddd-0afc-4965-978f-9b50a2d9d8dd/e3b60a041bdd42c2b3d335c735bb10df.webp	Lấy cảm hứng từ năng lượng trẻ trung và tinh thần nổi loạn của giới trẻ hiện đại, D Track Bomber Jacket khẳng định cá tính mạnh mẽ qua chi tiết phối tay màu kem đối lập với nền đen chủ đạo.	t	0	2026-11-10 07:54:23.445641+00
5ef6d36c-0399-4ac0-b2f1-3078e513a0c2	671bf33e-c380-4778-b35e-390c4216b5cc	\N	san-pham/671bf33e-c380-4778-b35e-390c4216b5cc/1c8b9784318f41efbfdc4b947346f207.jpg	Giày Pickleball Nam New Balance All Court MCH696-K5 Tennis Màu Trắng	t	0	2026-11-10 08:13:35.90789+00
c448163c-5a91-4b78-8913-f0b88b83db83	5f45bd51-4e61-4392-9176-78cdbc0a70e1	\N	san-pham/5f45bd51-4e61-4392-9176-78cdbc0a70e1/16b41340e8714660960eb01e861a0f21.jpg	\N	t	0	2026-11-10 08:22:47.291239+00
29b3830b-4134-4366-89f6-1bd2b104b604	7e205ca8-e239-4ff6-acac-ba62439fcd60	\N	san-pham/7e205ca8-e239-4ff6-acac-ba62439fcd60/2fd45faa9a4b4a4bb1a7fff45f2c0eae.webp	Form mũ ôm vừa vặn cùng logo TaylorMade thêu nổi tạo điểm nhấn tinh tế	t	0	2026-11-10 08:28:59.39469+00
ed011cf2-2f7f-49aa-b771-cde008969c9e	9548886d-48d1-480a-99f8-9f03fc22abe9	\N	san-pham/9548886d-48d1-480a-99f8-9f03fc22abe9/a16a361a3e3344b1a2e0f3eb151c636d.jpg	Phong cách	t	0	2026-11-10 08:33:57.795076+00
dd53ad72-b82b-4356-a459-b26c66ef1191	95430f27-6bae-467a-96da-95aeaa271ddf	\N	san-pham/95430f27-6bae-467a-96da-95aeaa271ddf/78a0266fd97c4c15856069ba4922b481.jpg	Sản phẩm này có phần đế bằng da lộn và formstrip bằng da có in nhãn hiệu PUMA.	t	0	2026-11-11 03:10:35.539645+00
a1fae573-bc63-4a4a-9ec4-6d1fca0c46d5	6365926c-67d8-4bce-b120-db081609fa90	\N	san-pham/6365926c-67d8-4bce-b120-db081609fa90/c4795ba6963a49568ba1fad48c4863d4.jpg	\N	t	0	2026-11-11 03:17:13.232975+00
f6e036bc-9749-461a-aa83-5ded7e68fc56	b19c67dc-9735-479f-8783-54f08b634bc2	\N	san-pham/b19c67dc-9735-479f-8783-54f08b634bc2/10aca929808a4bc7ac7a1f0a804e27ca.jpg	\N	t	0	2026-11-11 03:30:37.70266+00
74cf5b1c-999f-4076-bb74-8ed2b73649ca	b19c67dc-9735-479f-8783-54f08b634bc2	\N	san-pham/b19c67dc-9735-479f-8783-54f08b634bc2/39b76673db924fa19a77485c4d83d7f8.jpg	\N	f	0	2026-11-11 03:30:45.266151+00
e8eca331-549f-4eee-b488-244be0d4909e	1f3af348-2489-4590-b751-fffa293dff03	\N	san-pham/1f3af348-2489-4590-b751-fffa293dff03/42027fbcd0214265958f7c181ec36d7c.jpg	\N	t	0	2026-11-11 03:36:15.884812+00
20e65a2b-d144-4a04-83e3-1cdb33987d99	f05c7524-c69e-47b6-9b0b-88a14726ce7e	\N	san-pham/f05c7524-c69e-47b6-9b0b-88a14726ce7e/c4843dd4ef0e4754b9fd4f1fa6004273.jpg	\N	t	0	2026-11-11 03:40:25.554202+00
be63bb9a-2f9c-498b-a0a0-e032409389e5	70337e9c-e16d-4afc-af4b-1e98ce2b3592	\N	san-pham/70337e9c-e16d-4afc-af4b-1e98ce2b3592/bd057e1e3e1d464d9777f72cad668340.jpg	\N	f	0	2026-11-11 03:48:12.070859+00
7cd7c78f-0901-4d7c-a06c-97af1866c8e7	70337e9c-e16d-4afc-af4b-1e98ce2b3592	\N	san-pham/70337e9c-e16d-4afc-af4b-1e98ce2b3592/127203ea0c114c969917ebed6db8681d.jpg	\N	t	0	2026-11-11 03:48:39.739238+00
7198a96b-72a8-4686-b0c1-b4307bcba0f8	1509889f-85f0-4ae7-ba88-79587d3c1e07	\N	san-pham/1509889f-85f0-4ae7-ba88-79587d3c1e07/80fce1ca8b0f427a98e6b991845f3678.webp	Quần Tây Nam City Straight Form Straight	t	0	2026-11-11 03:51:41.585839+00
7741d7ef-9176-463e-8f03-d69c478d4e61	b84667a6-e053-4932-bc1d-697741ec91f8	\N	san-pham/b84667a6-e053-4932-bc1d-697741ec91f8/7e780829fca845d2b83369c7c0609f4e.jpg	\N	t	0	2026-11-11 03:55:38.120199+00
cc038145-3d49-4bf9-aa0f-d4601c202906	44408d42-0db5-47e0-9c4a-85bd8f27fe92	\N	san-pham/44408d42-0db5-47e0-9c4a-85bd8f27fe92/02fbd1252c404342af19fbb94ac17426.webp	\N	t	0	2026-11-11 03:59:23.542442+00
5df83f94-0a9c-4b9e-94a7-8a584eacb854	f15494b9-0f2a-423d-bfb3-4962f67a7c6d	\N	san-pham/f15494b9-0f2a-423d-bfb3-4962f67a7c6d/eede61390ca44b29a709951b7c94b9e0.webp	\N	t	0	2026-11-11 04:03:05.983771+00
69efb780-1b1a-4bdc-b5c3-4ba674d691a3	8301bfae-f569-4fef-921b-2023f3aff041	\N	san-pham/8301bfae-f569-4fef-921b-2023f3aff041/b3434b4114b244c997645a055c11ba55.jpg	\N	t	0	2026-11-11 04:13:58.597152+00
0518fea0-e39a-400d-baa2-3ec0f3b1dbd4	1a7d3cf0-3835-4583-8f39-f22bd410358b	\N	san-pham/1a7d3cf0-3835-4583-8f39-f22bd410358b/ee980d70827242258b82cebb7cc6807c.webp	\N	t	0	2026-11-11 04:18:05.931918+00
21445733-61e6-46ee-b5fa-a4d8071fdabb	e385bd6f-47cb-41fa-ab80-fdb94887bff1	\N	san-pham/e385bd6f-47cb-41fa-ab80-fdb94887bff1/15e70af94dc24610bcc930a8483177b3.webp	\N	t	0	2026-11-11 04:25:44.515397+00
f4dccd59-b850-452e-bef5-c4bc71aef731	e385bd6f-47cb-41fa-ab80-fdb94887bff1	\N	san-pham/e385bd6f-47cb-41fa-ab80-fdb94887bff1/99c2df16213b4a638c13e096cab732e4.webp	\N	f	0	2026-11-11 04:25:53.235098+00
5eb4c7ef-d65e-4440-8f58-62a4da3cff11	e385bd6f-47cb-41fa-ab80-fdb94887bff1	\N	san-pham/e385bd6f-47cb-41fa-ab80-fdb94887bff1/cf38930174674529ac7da3b151341bc1.webp	\N	f	0	2026-11-11 04:26:06.171926+00
bbdb9c42-3a72-4392-ba4a-bd3408b74cbd	d2075e13-b6e4-438e-89eb-16c46687cf83	\N	san-pham/d2075e13-b6e4-438e-89eb-16c46687cf83/ccfa28b7fa834ea4badfcf6e3da92e49.webp	\N	t	0	2026-11-11 04:29:19.218633+00
ed29964d-0524-4d04-b30e-e6416959aedc	4350237b-13fe-4547-a20c-dde6bffde6b7	\N	san-pham/4350237b-13fe-4547-a20c-dde6bffde6b7/d55ed0c8b707474ea09e68ee437b2548.jpg	\N	t	0	2026-11-11 04:33:34.254988+00
cba2f0a0-d708-4350-9258-049e11ce7040	bdac1e53-9570-4036-b4ee-a366858cc8c7	\N	san-pham/bdac1e53-9570-4036-b4ee-a366858cc8c7/1b5d22ef493149d395ed5304d85a32a5.webp	\N	t	0	2026-11-11 04:38:15.506499+00
b2425065-ab60-487b-8a44-9432bd3246ac	b496d4ff-8076-42a0-83e5-d138bf7e7379	\N	san-pham/b496d4ff-8076-42a0-83e5-d138bf7e7379/c95b9ee62bd44158b793cfc283500526.webp	\N	t	0	2026-11-11 04:41:30.600291+00
91e63992-98a5-4b34-8e48-965b21623d4d	ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	\N	san-pham/ac8b9d58-b165-40f4-aa04-4f7ac9fe720a/9a788b2e0c84461ea351412277d11e69.webp	\N	t	0	2026-11-11 04:44:43.736179+00
133fa8fe-715e-4124-96f1-b7518cd372a5	ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	\N	san-pham/ac8b9d58-b165-40f4-aa04-4f7ac9fe720a/525b837fc4a943ff8a970ddbacb7a2e2.webp	\N	f	0	2026-11-11 04:45:08.380565+00
b2cb99f4-dfd7-440c-ada7-0147a22cc918	27847a47-21c1-4bd3-b6c8-d807d06d67c8	\N	san-pham/27847a47-21c1-4bd3-b6c8-d807d06d67c8/99d8e0a46d3d48e6a984db5b680d83dd.webp	\N	t	0	2026-11-11 04:48:43.289448+00
9cfb211c-c562-4811-b9b1-c66287159b38	732d846f-9b75-48fd-8c3b-1aa49bf437b2	\N	san-pham/732d846f-9b75-48fd-8c3b-1aa49bf437b2/c03c56da2ca847568fe77774097bff7b.webp	\N	t	0	2026-11-11 04:54:42.970993+00
e06d1ecd-2e52-4630-95e2-23f309e23e8c	c0db1acc-fbc5-4426-8f4d-1712598f27f9	\N	san-pham/c0db1acc-fbc5-4426-8f4d-1712598f27f9/4f27648a05704fcdb69436f6b955c2f6.glb	\N	f	0	2026-12-07 14:44:11.153415+00
58ae9d18-c5d1-4842-ab89-7b395d74f163	c0db1acc-fbc5-4426-8f4d-1712598f27f9	\N	san-pham/c0db1acc-fbc5-4426-8f4d-1712598f27f9/3bcd326f52fd49fdb71bd4f1b0f5776e.webp	\N	t	1	2026-12-07 14:46:32.51061+00
4da872a6-2d61-45d1-a237-024b8184b18b	3048120a-dc19-428a-b2c3-d306fbe709d6	\N	san-pham/3048120a-dc19-428a-b2c3-d306fbe709d6/6f2cbb31240744c8896bbb5ebd222664.glb	\N	f	0	2026-12-07 15:10:03.720614+00
d029e37e-9a2f-493c-b442-58040af58999	3048120a-dc19-428a-b2c3-d306fbe709d6	\N	san-pham/3048120a-dc19-428a-b2c3-d306fbe709d6/adbc0b41887e44758d989eefdfd17481.webp	\N	t	0	2026-12-07 15:10:15.385792+00
edb58e85-2982-4d93-b873-03c632b2c6c8	e97b22ae-d6c3-4109-a081-8097d5a6ff1c	\N	san-pham/e97b22ae-d6c3-4109-a081-8097d5a6ff1c/7fc166f97e7c439486ead283c1ef089a.glb	\N	f	0	2026-12-07 15:32:03.004383+00
dfb181dc-e5e4-4d75-9f2d-f86c4ba4f8a2	e97b22ae-d6c3-4109-a081-8097d5a6ff1c	\N	san-pham/e97b22ae-d6c3-4109-a081-8097d5a6ff1c/089514f3cf9543b585b799c8a87140f7.webp	\N	t	0	2026-12-07 15:32:14.317501+00
c1efa038-5725-4fff-b162-46dde807b2d4	8d24c1ed-1fb6-460c-be31-1d1ac23fed42	\N	san-pham/8d24c1ed-1fb6-460c-be31-1d1ac23fed42/f3284dc45c62457580ebc0a6639eaedb.glb	\N	f	0	2026-12-09 05:39:28.5674+00
cef2724d-8702-4935-8f2f-3d68b681cb8d	8d24c1ed-1fb6-460c-be31-1d1ac23fed42	\N	san-pham/8d24c1ed-1fb6-460c-be31-1d1ac23fed42/3dd0a0166c904ad0a4163aa5370a9e88.webp	\N	t	0	2026-12-09 05:39:38.220955+00
4c06ffc7-0664-46ec-a554-ad7a00f85fe3	d4bff391-aab6-43d5-b3e1-75bfc33d56a6	\N	san-pham/d4bff391-aab6-43d5-b3e1-75bfc33d56a6/efe57e4572e943bf83aff310362661c2.webp	\N	t	0	2026-12-09 05:41:52.063479+00
3818d9cc-c246-43e8-8a4f-6794b286ade6	d4bff391-aab6-43d5-b3e1-75bfc33d56a6	\N	san-pham/d4bff391-aab6-43d5-b3e1-75bfc33d56a6/49af13bf0b3945b0aef9a55476746ef9.glb	\N	f	0	2026-12-09 05:42:04.746231+00
60026836-bfd2-4ffa-a2a2-906d1f3838dd	8d256a6c-aa6a-47c4-a56f-80b603d638f8	\N	san-pham/8d256a6c-aa6a-47c4-a56f-80b603d638f8/efe20662da7844e6b4e4b02733743d35.webp	\N	t	0	2026-12-09 05:46:48.42966+00
5d055db4-b946-434b-ba21-f04c813e56e0	8d256a6c-aa6a-47c4-a56f-80b603d638f8	\N	san-pham/8d256a6c-aa6a-47c4-a56f-80b603d638f8/0661f203be3948c8a3b5f1012ebfe5d8.glb	\N	f	0	2026-12-09 05:47:03.486187+00
f91cdabc-948f-4671-8b6a-33d3c58e0f97	612e064e-377c-43c3-a5c9-fe1c392da286	\N	san-pham/612e064e-377c-43c3-a5c9-fe1c392da286/cbece39edf744f499d433b7f1fd8859d.glb	\N	f	0	2026-12-09 05:56:15.954976+00
e0cc3108-bdc3-4cc5-accd-79f76b3d383f	612e064e-377c-43c3-a5c9-fe1c392da286	\N	san-pham/612e064e-377c-43c3-a5c9-fe1c392da286/9e9c1d1d75114ed880a344da31977dfd.webp	\N	t	0	2026-12-09 05:56:32.452123+00
8d72548b-c07d-405c-8a9e-20a487aaab7a	2d692287-6e98-4aa3-8989-5b37f20c8f00	\N	san-pham/2d692287-6e98-4aa3-8989-5b37f20c8f00/bb4145eb10ae460b9eba5e055a58f7fb.webp	\N	t	0	2026-12-09 05:57:18.451751+00
34c6d540-fcaf-4d83-8d81-a79da8885dad	2d692287-6e98-4aa3-8989-5b37f20c8f00	\N	san-pham/2d692287-6e98-4aa3-8989-5b37f20c8f00/21ea6f76977c43cd824f5e8494abb3a2.glb	\N	f	0	2026-12-09 05:59:04.351439+00
b07ab7ac-a99d-4ea6-ac87-9226a618e83a	0c450994-4ec4-4cfa-8951-8ad6452c7881	\N	san-pham/0c450994-4ec4-4cfa-8951-8ad6452c7881/d63fff5ded7a4621862c743e9b1930e7.glb	\N	f	0	2026-12-09 06:05:51.130832+00
91973ebf-224c-4f80-a7b5-0de21dee6324	0c450994-4ec4-4cfa-8951-8ad6452c7881	\N	san-pham/0c450994-4ec4-4cfa-8951-8ad6452c7881/8a646a6cf6194a3e902eaf6da7fad050.webp	\N	t	0	2026-12-09 06:05:59.038338+00
2ab5ccf4-eadf-432e-8023-6ff73d3be912	1aac4a8b-d237-4911-b68a-ecd5b4f26825	\N	san-pham/1aac4a8b-d237-4911-b68a-ecd5b4f26825/8c1e60d5a0954844a1560fdbe6becafb.glb	\N	f	0	2026-12-09 06:10:07.696635+00
8a42030f-38a2-4ac2-95b1-e7c6396668a7	1aac4a8b-d237-4911-b68a-ecd5b4f26825	\N	san-pham/1aac4a8b-d237-4911-b68a-ecd5b4f26825/9986fc76acc4439eb0010de220640138.webp	\N	t	0	2026-12-09 06:10:17.274474+00
4c5bcadc-1caf-4d1e-a4c6-19c20df57ad7	a5057248-f867-494f-9356-17da5a589261	\N	san-pham/a5057248-f867-494f-9356-17da5a589261/2367fe8131ee4a429fa924c8c3c990bf.glb	\N	f	0	2026-12-09 06:14:43.835029+00
2450dfcd-2c18-44bc-857c-ed824f0e46b5	a5057248-f867-494f-9356-17da5a589261	\N	san-pham/a5057248-f867-494f-9356-17da5a589261/6538b772df804bfbaa29d7ee99e5276e.webp	\N	t	0	2026-12-09 06:15:07.60967+00
ad7a8719-43ae-4400-a6e7-706177ac043e	1cfdc977-9e7b-429c-a5a5-2cba3d298383	\N	san-pham/1cfdc977-9e7b-429c-a5a5-2cba3d298383/436ca6d8d1e7488999cdbf0d43cbbaf3.glb	\N	f	0	2026-12-09 06:17:31.309864+00
bcb090d7-fec6-4648-8b1b-0aa2a0b3a04a	1cfdc977-9e7b-429c-a5a5-2cba3d298383	\N	san-pham/1cfdc977-9e7b-429c-a5a5-2cba3d298383/1f248311aba54646acb8a1ff10e6400f.webp	\N	t	0	2026-12-09 06:17:39.007994+00
bd0d898d-675b-4e8f-9038-43aa37244feb	466bb0a6-15ae-4409-92db-346fd15c1ac5	\N	san-pham/466bb0a6-15ae-4409-92db-346fd15c1ac5/1e1e3b58a5564323a51c7327b66b9de2.glb	\N	f	0	2026-12-09 14:42:36.363555+00
b65ed3cc-1405-4983-80d7-de8be463d7bf	466bb0a6-15ae-4409-92db-346fd15c1ac5	\N	san-pham/466bb0a6-15ae-4409-92db-346fd15c1ac5/0ee0b2efc3d54f26bcd81e47e51e914d.webp	\N	t	0	2026-12-09 14:42:42.814972+00
7e6e8963-c141-43cd-a37a-7d39452cccf1	0ab71a93-5f47-4348-b7d7-85df67705c72	\N	san-pham/0ab71a93-5f47-4348-b7d7-85df67705c72/87955022a8c24e5e85d67990476bfabb.webp	\N	t	0	2026-12-09 14:53:11.077703+00
afa182a1-5837-46ce-b38a-9a3cfb45e7d7	0ab71a93-5f47-4348-b7d7-85df67705c72	\N	san-pham/0ab71a93-5f47-4348-b7d7-85df67705c72/b0726bd9ec43456a83fd0ffbd2c45af3.glb	\N	f	0	2026-12-09 14:55:55.270672+00
6f14cd06-2b42-404a-b819-7d56e591fb47	1d8ce036-ab49-4b5a-abe2-13aad71217a8	\N	san-pham/1d8ce036-ab49-4b5a-abe2-13aad71217a8/f72c8f06b85a46549b22f005c368ef5e.glb	\N	f	0	2026-12-09 15:02:29.426741+00
bbe4fe79-e0b2-4aee-a3d5-be5024c2d712	1d8ce036-ab49-4b5a-abe2-13aad71217a8	\N	san-pham/1d8ce036-ab49-4b5a-abe2-13aad71217a8/3540061eed1d4902a6fcd11140630245.webp	\N	t	0	2026-12-09 15:02:34.892475+00
55bc96c6-ae0d-4821-90f3-65790dba7db1	ed42066b-3a48-4f95-a618-4c27043ec782	\N	san-pham/ed42066b-3a48-4f95-a618-4c27043ec782/20a5adca183641e4baff1607649db82e.glb	\N	f	0	2026-12-09 15:15:08.345678+00
f8d1b624-8bc7-4656-9238-73954b6bc92b	ed42066b-3a48-4f95-a618-4c27043ec782	\N	san-pham/ed42066b-3a48-4f95-a618-4c27043ec782/fa1aff595c9a4693b0426e845eb4103a.webp	\N	t	0	2026-12-09 15:15:14.74757+00
89af3e03-2a38-4724-9319-7cc939edf499	bad6e322-add7-4b26-af3f-7bbfc060e3ce	\N	san-pham/bad6e322-add7-4b26-af3f-7bbfc060e3ce/33babde181174446b79f9f472f0a4d08.glb	\N	f	0	2026-12-10 13:04:38.309645+00
e209c616-016c-4db9-ba0d-b87e4fc7d288	bad6e322-add7-4b26-af3f-7bbfc060e3ce	\N	san-pham/bad6e322-add7-4b26-af3f-7bbfc060e3ce/8450a6e0935748ad9b49f773aebf584f.webp	\N	t	0	2026-12-10 13:04:44.539913+00
\.


--
-- TOC entry 4199 (class 0 OID 17765)
-- Dependencies: 386
-- Data for Name: bien_the_san_pham; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bien_the_san_pham (id, san_pham_id, kich_co_id, mau_sac_id, sku, gia_ban, gia_niem_yet, so_luong_ton, dang_ban, ngay_tao, ngay_cap_nhat) FROM stdin;
9b81365d-fa9a-4de6-a5d6-42420f8e5783	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	98b81785-950c-4f0b-8c96-49c27558a36a	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	ATBP-WHT-S	150000.00	180000.00	15	t	2026-11-02 15:17:02.078816+00	2026-11-02 15:17:02.078816+00
05bf9447-e0ad-4e29-8019-2c6cad0db4e4	b19c67dc-9735-479f-8783-54f08b634bc2	98b81785-950c-4f0b-8c96-49c27558a36a	0517bdc0-d0a9-419e-b757-6032ae231911	jean_loe_01	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
158589a3-d0d2-4cb0-b03b-54a305074055	b19c67dc-9735-479f-8783-54f08b634bc2	d07e6c37-bfa5-4725-ba0e-8ecee404087b	0517bdc0-d0a9-419e-b757-6032ae231911	jean_loe_02	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
38e809e5-9e50-4138-a720-2a542e5f8912	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	ATBP-BLK-M	150000.00	180000.00	28	t	2026-11-02 15:17:02.078816+00	2026-11-03 15:04:09.81491+00
159f85c7-ed94-4f68-aa0b-37bf5c761e9c	b19c67dc-9735-479f-8783-54f08b634bc2	282cee08-875e-4e02-8696-b7e7bf5c8359	0517bdc0-d0a9-419e-b757-6032ae231911	jean_loe_03	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
4eded3aa-5777-4741-b82a-a67f6440c100	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	98b81785-950c-4f0b-8c96-49c27558a36a	c226de22-9f57-4234-ad65-61fb3412d260	ATBP-BLK-S	150000.00	180000.00	18	t	2026-11-02 15:17:02.078816+00	2026-11-05 14:00:57.37535+00
c03be8a3-68bc-4530-839d-63fb813fe51b	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	ATBP-WHT-M	160000.00	190000.00	24	t	2026-11-02 15:17:02.078816+00	2026-11-05 14:00:57.37535+00
02c1d862-4658-41da-a57c-ffe83f1c21c4	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	ATBP-BLK-L	150000.00	180000.00	10	t	2026-11-02 15:24:37.738748+00	2026-11-05 15:12:53.554102+00
37bffc8b-1541-4c2e-b389-4a61f4b28da3	ec5f1281-d9e7-4e77-b400-63af1b676a9e	e7f0264d-70ee-4869-9256-a4c783d9abe9	ceba73f6-a8af-4a49-99ba-2c99db2b14b4	AT-NAVY-XL	179000.00	200000.00	20	t	2026-11-06 08:44:09.341291+00	2026-11-06 08:44:09.341291+00
43932910-ad98-4883-9d44-0db8b7b8a7ab	d64f24b1-db18-4c40-9ef2-3f8acfb2ddf7	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	SM-TRANG-L	169000.00	200000.00	10	t	2026-11-06 08:49:44.97501+00	2026-11-06 08:49:44.97501+00
67fc1ded-e88b-4e31-ad2d-4f43aff8ffdc	ddcef301-1008-4965-b747-0a6f5aeb6ba0	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	SMNU-TRANG-M	169000.00	200000.00	10	t	2026-11-06 08:56:43.801939+00	2026-11-06 08:56:43.801939+00
71b9d226-863c-4c14-9c49-6b316813e4fc	ddcef301-1008-4965-b747-0a6f5aeb6ba0	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	SMNU-TRANG-L	169000.00	200000.00	10	t	2026-11-06 08:56:43.801939+00	2026-11-06 08:56:43.801939+00
ed2df8dd-6fc3-4a57-bb45-49c462b4a28b	ddcef301-1008-4965-b747-0a6f5aeb6ba0	98b81785-950c-4f0b-8c96-49c27558a36a	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	SMNU-TRANG-S	169000.00	200000.00	10	t	2026-11-06 08:56:43.801939+00	2026-11-06 08:56:43.801939+00
6d0c619e-991b-43da-ab84-cca64c3d82ea	0525568e-e405-4064-946a-27fa381b1b89	d07e6c37-bfa5-4725-ba0e-8ecee404087b	8dcf36a3-99a5-410f-b49c-d67b8a623efb	D36-AK21	550000.00	650000.00	9	t	2026-11-10 07:44:37.929896+00	2026-12-09 10:43:03.516554+00
0f37c7bf-8f11-49a8-8db7-9574d88241c8	c1b53769-784f-4365-b1ae-173aedbadf2e	d07e6c37-bfa5-4725-ba0e-8ecee404087b	6c1d3a15-32d5-485a-8a80-b35e7353ee69	Ao-tre-vai-M	130000.00	180000.00	10	t	2026-11-08 06:30:35.430508+00	2026-11-08 06:30:35.430508+00
4456b431-027a-49cc-9c9b-3b58061bb249	26f8c00a-8dc9-4026-9f70-3ff1bfbf2e6a	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	set-ao-so-mi-kieu-trang-quan-jean	369000.00	400000.00	10	t	2026-11-06 12:06:35.211221+00	2026-11-08 06:37:13.577566+00
41168531-b7ee-472c-ad43-e8f20cfaa75a	9561ebd1-3a07-4265-a8e1-d77fde8bc50a	e7f0264d-70ee-4869-9256-a4c783d9abe9	ceba73f6-a8af-4a49-99ba-2c99db2b14b4	set-ao-khac-quan-xanh-tre-trung	390000.00	400000.00	10	t	2026-11-09 06:39:39.048397+00	2026-11-09 06:39:39.048397+00
2ff1ae4c-8a1d-4dcc-bc70-d79de104ddf2	e6ed22ae-c975-4128-823c-7c1c8f11f664	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	D30-AK1	390000.00	420000.00	10	t	2026-11-10 07:30:36.241563+00	2026-11-10 07:30:36.241563+00
37f2e0fb-2f5f-45dc-b75f-c50fd9cbe15e	e6ed22ae-c975-4128-823c-7c1c8f11f664	fbc783ec-f99f-48af-b578-3dacd02016c2	c226de22-9f57-4234-ad65-61fb3412d260	D30-AK3	390000.00	420000.00	10	t	2026-11-10 07:30:36.241563+00	2026-11-10 07:30:36.241563+00
bde3a163-b7e5-4774-b1b0-7fce920c8dca	e6ed22ae-c975-4128-823c-7c1c8f11f664	e7f0264d-70ee-4869-9256-a4c783d9abe9	c226de22-9f57-4234-ad65-61fb3412d260	D30-AK2	390000.00	420000.00	10	t	2026-11-10 07:30:36.241563+00	2026-11-10 07:30:36.241563+00
25086e63-ca0e-4691-bb25-0e6abd28ad89	0525568e-e405-4064-946a-27fa381b1b89	282cee08-875e-4e02-8696-b7e7bf5c8359	8dcf36a3-99a5-410f-b49c-d67b8a623efb	D36-AK22	550000.00	650000.00	10	t	2026-11-10 07:44:37.929896+00	2026-11-10 07:44:37.929896+00
683c4522-52ff-42c8-a1d0-a81f439fcd5d	0525568e-e405-4064-946a-27fa381b1b89	fbc783ec-f99f-48af-b578-3dacd02016c2	8dcf36a3-99a5-410f-b49c-d67b8a623efb	D36-AK24	550000.00	650000.00	10	t	2026-11-10 07:44:37.929896+00	2026-11-10 07:44:37.929896+00
9898486f-22e5-4a0e-b2e0-c07a8f4ff4f5	0525568e-e405-4064-946a-27fa381b1b89	e7f0264d-70ee-4869-9256-a4c783d9abe9	8dcf36a3-99a5-410f-b49c-d67b8a623efb	D36-AK23	550000.00	650000.00	10	t	2026-11-10 07:44:37.929896+00	2026-11-10 07:44:37.929896+00
216c937a-4b28-45d1-9903-e3ab5029895f	08ca8ddd-0afc-4965-978f-9b50a2d9d8dd	fbc783ec-f99f-48af-b578-3dacd02016c2	c226de22-9f57-4234-ad65-61fb3412d260	D-AK243	580000.00	690000.00	10	t	2026-11-10 07:52:21.848257+00	2026-11-10 07:52:21.848257+00
816ec5e3-52ea-4963-8dab-20a7a2197b47	08ca8ddd-0afc-4965-978f-9b50a2d9d8dd	e7f0264d-70ee-4869-9256-a4c783d9abe9	c226de22-9f57-4234-ad65-61fb3412d260	D-AK242	580000.00	690000.00	10	t	2026-11-10 07:52:21.848257+00	2026-11-10 07:52:21.848257+00
9accce13-6e79-403c-a7f3-689b74ccf26e	08ca8ddd-0afc-4965-978f-9b50a2d9d8dd	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	D-AK241	580000.00	690000.00	10	t	2026-11-10 07:52:21.848257+00	2026-11-10 07:52:21.848257+00
f88d7ef1-18c8-4ceb-aaaf-30faad29506c	08ca8ddd-0afc-4965-978f-9b50a2d9d8dd	cba54118-bd19-4417-a73a-26ca768cb0b5	c226de22-9f57-4234-ad65-61fb3412d260	D-AK244	580000.00	690000.00	10	t	2026-11-10 07:52:21.848257+00	2026-11-10 07:52:21.848257+00
44b3df8e-e51e-486c-bebd-f17aa2797ebd	671bf33e-c380-4778-b35e-390c4216b5cc	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	h1615971	2220000.00	2250000.00	9	t	2026-11-10 08:13:00.635057+00	2026-11-10 08:13:00.635057+00
d078e2be-6583-4893-b4ba-53e3eeeff326	671bf33e-c380-4778-b35e-390c4216b5cc	fbc783ec-f99f-48af-b578-3dacd02016c2	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	h1615973	2220000.00	2250000.00	10	t	2026-11-10 08:13:00.635057+00	2026-11-10 08:13:00.635057+00
dc6933bc-685f-4e9c-a754-e6815d96c788	671bf33e-c380-4778-b35e-390c4216b5cc	e7f0264d-70ee-4869-9256-a4c783d9abe9	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	h1615972	2220000.00	2250000.00	10	t	2026-11-10 08:13:00.635057+00	2026-11-10 08:13:00.635057+00
19eafa20-6bc9-4a23-857d-b080f71899be	5f45bd51-4e61-4392-9176-78cdbc0a70e1	fbc783ec-f99f-48af-b578-3dacd02016c2	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	a-di-das4	2000000.00	2100000.00	10	t	2026-11-10 08:21:39.541836+00	2026-11-10 08:21:39.541836+00
336852c3-66a3-457e-9915-21a24e3e72b1	5f45bd51-4e61-4392-9176-78cdbc0a70e1	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	a-di-das2	2000000.00	2100000.00	10	t	2026-11-10 08:21:39.541836+00	2026-11-10 08:21:39.541836+00
65344f9a-7b88-481b-9965-55bdf912edda	5f45bd51-4e61-4392-9176-78cdbc0a70e1	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	a-di-das1	2000000.00	2100000.00	10	t	2026-11-10 08:21:39.541836+00	2026-11-10 08:21:39.541836+00
6bd8ec6f-6c85-457a-9223-794dba72705c	5f45bd51-4e61-4392-9176-78cdbc0a70e1	e7f0264d-70ee-4869-9256-a4c783d9abe9	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	a-di-das3	2000000.00	2100000.00	10	t	2026-11-10 08:21:39.541836+00	2026-11-10 08:21:39.541836+00
7df6d005-2ef1-44d6-93c0-f33768752506	7e205ca8-e239-4ff6-acac-ba62439fcd60	\N	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	M2092801	150000.00	200000.00	10	t	2026-11-10 08:27:48.429884+00	2026-11-10 08:27:48.429884+00
7f20d459-2fe1-4524-9bb8-110186a7cdc5	9548886d-48d1-480a-99f8-9f03fc22abe9	\N	\N	non-mua-he	139000.00	190000.00	10	t	2026-11-10 08:33:33.855936+00	2026-11-10 08:33:33.855936+00
02473cd0-2529-4d3a-bb74-1956f9893940	95430f27-6bae-467a-96da-95aeaa271ddf	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	puma-01	380000.00	400000.00	10	t	2026-11-11 03:09:50.26111+00	2026-11-11 03:09:50.26111+00
182b5eeb-279b-40c8-b093-e918de1d0800	95430f27-6bae-467a-96da-95aeaa271ddf	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	puma-02	380000.00	400000.00	10	t	2026-11-11 03:09:50.26111+00	2026-11-11 03:09:50.26111+00
2ab14eb6-f8ca-45ba-850d-3e49ec41ffae	95430f27-6bae-467a-96da-95aeaa271ddf	fbc783ec-f99f-48af-b578-3dacd02016c2	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	puma-04	380000.00	400000.00	10	t	2026-11-11 03:09:50.26111+00	2026-11-11 03:09:50.26111+00
7c3f1880-3a88-41ee-8663-b9553fd3524c	95430f27-6bae-467a-96da-95aeaa271ddf	e7f0264d-70ee-4869-9256-a4c783d9abe9	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	puma-03	380000.00	400000.00	10	t	2026-11-11 03:09:50.26111+00	2026-11-11 03:09:50.26111+00
43f28ed9-3fa4-42c1-a070-686921d2cd29	6365926c-67d8-4bce-b120-db081609fa90	e7f0264d-70ee-4869-9256-a4c783d9abe9	\N	jean-04	189000.00	210000.00	10	t	2026-11-11 03:17:04.13318+00	2026-11-11 03:17:04.13318+00
a6e9af20-8e64-4ce8-b26f-5ce3438f3b76	6365926c-67d8-4bce-b120-db081609fa90	98b81785-950c-4f0b-8c96-49c27558a36a	\N	jean-01	189000.00	210000.00	10	t	2026-11-11 03:17:04.13318+00	2026-11-11 03:17:04.13318+00
cfd95ae8-f5ee-481d-903e-351843d28f4a	6365926c-67d8-4bce-b120-db081609fa90	d07e6c37-bfa5-4725-ba0e-8ecee404087b	\N	jean-02	189000.00	210000.00	10	t	2026-11-11 03:17:04.13318+00	2026-11-11 03:17:04.13318+00
ff5fafaf-70f2-4503-8fb9-517f9be6c5aa	6365926c-67d8-4bce-b120-db081609fa90	282cee08-875e-4e02-8696-b7e7bf5c8359	\N	jean-03	189000.00	210000.00	10	t	2026-11-11 03:17:04.13318+00	2026-11-11 03:17:04.13318+00
25ced0b1-2488-4135-bbc5-0de68a3b0e8a	b19c67dc-9735-479f-8783-54f08b634bc2	98b81785-950c-4f0b-8c96-49c27558a36a	8dbdeb66-fab5-44a4-95b8-e9ea1b9be4b7	jean_loe_06	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
28545cd6-75fe-44b1-9945-e5290d7a6cda	b19c67dc-9735-479f-8783-54f08b634bc2	fbc783ec-f99f-48af-b578-3dacd02016c2	8dbdeb66-fab5-44a4-95b8-e9ea1b9be4b7	jean_loe_010	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
4845d166-5ca1-4c89-aed8-b81486954f17	b19c67dc-9735-479f-8783-54f08b634bc2	d07e6c37-bfa5-4725-ba0e-8ecee404087b	8dbdeb66-fab5-44a4-95b8-e9ea1b9be4b7	jean_loe_07	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
5545560e-fdb5-4214-8934-52ae975eac10	b19c67dc-9735-479f-8783-54f08b634bc2	e7f0264d-70ee-4869-9256-a4c783d9abe9	8dbdeb66-fab5-44a4-95b8-e9ea1b9be4b7	jean_loe_09	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
beaedabd-9bbe-467c-b688-8104edc925bf	b19c67dc-9735-479f-8783-54f08b634bc2	fbc783ec-f99f-48af-b578-3dacd02016c2	0517bdc0-d0a9-419e-b757-6032ae231911	jean_loe_05	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
e0293567-05dc-4fab-b922-bd653d630863	b19c67dc-9735-479f-8783-54f08b634bc2	282cee08-875e-4e02-8696-b7e7bf5c8359	8dbdeb66-fab5-44a4-95b8-e9ea1b9be4b7	jean_loe_08	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
f31d6b05-419b-49f6-986a-29eb7dd47391	b19c67dc-9735-479f-8783-54f08b634bc2	e7f0264d-70ee-4869-9256-a4c783d9abe9	0517bdc0-d0a9-419e-b757-6032ae231911	jean_loe_04	250000.00	300000.00	10	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:30:06.744342+00
1c8a3e0b-e803-478f-a950-577bbf2b72ab	1f3af348-2489-4590-b751-fffa293dff03	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	QCS04-163	199000.00	299000.00	10	t	2026-11-11 03:36:07.040887+00	2026-11-11 03:36:07.040887+00
68b40daf-a15c-4539-8df2-583b082ec1b1	1f3af348-2489-4590-b751-fffa293dff03	e7f0264d-70ee-4869-9256-a4c783d9abe9	c226de22-9f57-4234-ad65-61fb3412d260	QCS04-164	199000.00	299000.00	10	t	2026-11-11 03:36:07.040887+00	2026-11-11 03:36:07.040887+00
6a7dcc80-2d70-47d7-a21e-5017932c151e	1f3af348-2489-4590-b751-fffa293dff03	98b81785-950c-4f0b-8c96-49c27558a36a	c226de22-9f57-4234-ad65-61fb3412d260	QCS04-161	199000.00	299000.00	10	t	2026-11-11 03:36:07.040887+00	2026-11-11 03:36:07.040887+00
bff12fbd-c3bb-46c0-8e44-18aee0d4394a	1f3af348-2489-4590-b751-fffa293dff03	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	QCS04-162	199000.00	299000.00	10	t	2026-11-11 03:36:07.040887+00	2026-11-11 03:36:07.040887+00
06a2de8a-7654-4999-8e40-8a47ff963f6b	f05c7524-c69e-47b6-9b0b-88a14726ce7e	98b81785-950c-4f0b-8c96-49c27558a36a	c226de22-9f57-4234-ad65-61fb3412d260	FirstClass 021	215000.00	299000.00	18	t	2026-11-11 03:40:18.681077+00	2026-11-11 03:40:18.681077+00
2c617b7e-c4b0-4afc-8ae3-3a280d8f8955	f05c7524-c69e-47b6-9b0b-88a14726ce7e	e7f0264d-70ee-4869-9256-a4c783d9abe9	c226de22-9f57-4234-ad65-61fb3412d260	FirstClass 024	215000.00	299000.00	10	t	2026-11-11 03:40:18.681077+00	2026-11-11 03:40:18.681077+00
6961ffdf-8e70-4e0f-9fe4-c72c4fc79d3c	f05c7524-c69e-47b6-9b0b-88a14726ce7e	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	FirstClass 022	215000.00	299000.00	10	t	2026-11-11 03:40:18.681077+00	2026-11-11 03:40:18.681077+00
c8b9a5ce-2e4e-48d5-aafe-97fbea62fa21	f05c7524-c69e-47b6-9b0b-88a14726ce7e	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	FirstClass 023	215000.00	299000.00	10	t	2026-11-11 03:40:18.681077+00	2026-11-11 03:40:18.681077+00
43b2de40-e694-476e-8aad-6e84cecd2657	70337e9c-e16d-4afc-af4b-1e98ce2b3592	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	ALGL1012	399000.00	450000.00	20	t	2026-11-11 03:45:46.823272+00	2026-11-11 03:45:46.823272+00
5c0b2c8d-b8ba-4008-9c56-c2027bc91a80	70337e9c-e16d-4afc-af4b-1e98ce2b3592	e7f0264d-70ee-4869-9256-a4c783d9abe9	c226de22-9f57-4234-ad65-61fb3412d260	ALGL1013	399000.00	450000.00	10	t	2026-11-11 03:45:46.823272+00	2026-11-11 03:45:46.823272+00
b18af210-e8ed-4f17-9890-667f82a130b1	70337e9c-e16d-4afc-af4b-1e98ce2b3592	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	ALGL1011	399000.00	450000.00	9	t	2026-11-11 03:45:46.823272+00	2026-11-11 03:45:46.823272+00
e449211e-3812-4482-96e9-90dcaf41eef3	70337e9c-e16d-4afc-af4b-1e98ce2b3592	fbc783ec-f99f-48af-b578-3dacd02016c2	c226de22-9f57-4234-ad65-61fb3412d260	ALGL1014	399000.00	450000.00	10	t	2026-11-11 03:45:46.823272+00	2026-11-11 03:45:46.823272+00
541a0d49-f825-41d8-93dd-390e331ef94e	1509889f-85f0-4ae7-ba88-79587d3c1e07	d07e6c37-bfa5-4725-ba0e-8ecee404087b	389e8a71-a352-463c-b5ce-8791a1e9337a	tay-nam-xam1	399000.00	499000.00	10	t	2026-11-11 03:51:15.791328+00	2026-11-11 03:51:15.791328+00
91ac8a4f-1198-4129-9018-eef8eec75e7b	1509889f-85f0-4ae7-ba88-79587d3c1e07	fbc783ec-f99f-48af-b578-3dacd02016c2	389e8a71-a352-463c-b5ce-8791a1e9337a	tay-nam-xam4	399000.00	499000.00	10	t	2026-11-11 03:51:15.791328+00	2026-11-11 03:51:15.791328+00
c32a51e1-900a-4a59-a06d-7fd96a0648fd	1509889f-85f0-4ae7-ba88-79587d3c1e07	282cee08-875e-4e02-8696-b7e7bf5c8359	389e8a71-a352-463c-b5ce-8791a1e9337a	tay-nam-xam2	399000.00	499000.00	10	t	2026-11-11 03:51:15.791328+00	2026-11-11 03:51:15.791328+00
ed840437-d0fc-4e56-9e39-703771e1dbb4	1509889f-85f0-4ae7-ba88-79587d3c1e07	e7f0264d-70ee-4869-9256-a4c783d9abe9	389e8a71-a352-463c-b5ce-8791a1e9337a	tay-nam-xam3	399000.00	499000.00	10	t	2026-11-11 03:51:15.791328+00	2026-11-11 03:51:15.791328+00
ae6d2722-5e0a-4fa4-b019-e5fab2624d3b	b84667a6-e053-4932-bc1d-697741ec91f8	e7f0264d-70ee-4869-9256-a4c783d9abe9	0517bdc0-d0a9-419e-b757-6032ae231911	jean-nam2	300000.00	499000.00	10	t	2026-11-11 03:55:26.82989+00	2026-11-11 03:55:26.82989+00
d01e778d-fe50-4751-acaf-acc4ba6796b2	b84667a6-e053-4932-bc1d-697741ec91f8	fbc783ec-f99f-48af-b578-3dacd02016c2	0517bdc0-d0a9-419e-b757-6032ae231911	jean-nam3	300000.00	499000.00	18	t	2026-11-11 03:55:26.82989+00	2026-11-11 03:55:26.82989+00
de07bcde-6c9a-4b8c-a325-45f42e60500b	b84667a6-e053-4932-bc1d-697741ec91f8	cba54118-bd19-4417-a73a-26ca768cb0b5	0517bdc0-d0a9-419e-b757-6032ae231911	jean-nam4	300000.00	499000.00	23	t	2026-11-11 03:55:26.82989+00	2026-11-11 03:55:26.82989+00
f655cb55-32b5-4b69-be9a-16c284b55a14	b84667a6-e053-4932-bc1d-697741ec91f8	282cee08-875e-4e02-8696-b7e7bf5c8359	0517bdc0-d0a9-419e-b757-6032ae231911	jean-nam1	300000.00	499000.00	10	t	2026-11-11 03:55:26.82989+00	2026-11-11 03:55:26.82989+00
275eba51-16b9-48cd-9b36-28143a7ad67d	44408d42-0db5-47e0-9c4a-85bd8f27fe92	e7f0264d-70ee-4869-9256-a4c783d9abe9	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do4	250000.00	299000.00	10	t	2026-11-11 03:59:10.866652+00	2026-11-11 03:59:10.866652+00
32ceb8f1-9fed-4733-acbd-080cbb94897b	44408d42-0db5-47e0-9c4a-85bd8f27fe92	282cee08-875e-4e02-8696-b7e7bf5c8359	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do3	250000.00	299000.00	20	t	2026-11-11 03:59:10.866652+00	2026-11-11 03:59:10.866652+00
3a87a72f-6966-4daa-8456-36cd27e4d632	44408d42-0db5-47e0-9c4a-85bd8f27fe92	d07e6c37-bfa5-4725-ba0e-8ecee404087b	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do2	250000.00	299000.00	10	t	2026-11-11 03:59:10.866652+00	2026-11-11 03:59:10.866652+00
dad6b746-2940-4edc-b73c-b4c350523283	44408d42-0db5-47e0-9c4a-85bd8f27fe92	98b81785-950c-4f0b-8c96-49c27558a36a	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do1	250000.00	299000.00	10	t	2026-11-11 03:59:10.866652+00	2026-11-11 03:59:10.866652+00
7cac4687-b94c-4d7c-8b75-365396402b68	f15494b9-0f2a-423d-bfb3-4962f67a7c6d	d07e6c37-bfa5-4725-ba0e-8ecee404087b	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do_no2	289000.00	339000.00	10	t	2026-11-11 04:02:56.166181+00	2026-11-11 04:02:56.166181+00
bef0ac63-62ec-46c0-b46e-c87a6b1781a8	f15494b9-0f2a-423d-bfb3-4962f67a7c6d	98b81785-950c-4f0b-8c96-49c27558a36a	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do_no1	289000.00	339000.00	10	t	2026-11-11 04:02:56.166181+00	2026-11-11 04:02:56.166181+00
ebc58617-c117-4b7d-a216-80b16b808010	f15494b9-0f2a-423d-bfb3-4962f67a7c6d	e7f0264d-70ee-4869-9256-a4c783d9abe9	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do_no4	289000.00	339000.00	10	t	2026-11-11 04:02:56.166181+00	2026-11-11 04:02:56.166181+00
01757591-afcf-44f3-b37d-b6176e27c421	8301bfae-f569-4fef-921b-2023f3aff041	98b81785-950c-4f0b-8c96-49c27558a36a	c226de22-9f57-4234-ad65-61fb3412d260	vay11	199000.00	289000.00	10	t	2026-11-11 04:13:45.807208+00	2026-11-11 04:13:45.807208+00
5c3aa5eb-e2ba-4fd5-a7c4-d0e61de66df6	8301bfae-f569-4fef-921b-2023f3aff041	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	vay12	199000.00	289000.00	10	t	2026-11-11 04:13:45.807208+00	2026-11-11 04:13:45.807208+00
798cf47f-6343-49ec-8736-5bc13353341b	8301bfae-f569-4fef-921b-2023f3aff041	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	vay13	199000.00	289000.00	10	t	2026-11-11 04:13:45.807208+00	2026-11-11 04:13:45.807208+00
4028b07e-bc54-4ef0-99cf-c0a0014d8fa1	1a7d3cf0-3835-4583-8f39-f22bd410358b	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	CV06-073	189000.00	239000.00	10	t	2026-11-11 04:17:58.059214+00	2026-11-11 04:17:58.059214+00
c4ae6bc9-7813-4e60-8dab-76f81a4c8b06	1a7d3cf0-3835-4583-8f39-f22bd410358b	98b81785-950c-4f0b-8c96-49c27558a36a	c226de22-9f57-4234-ad65-61fb3412d260	CV06-071	189000.00	239000.00	10	t	2026-11-11 04:17:58.059214+00	2026-11-11 04:17:58.059214+00
c69464b9-b6fa-4329-a9f1-194f908df35f	1a7d3cf0-3835-4583-8f39-f22bd410358b	e7f0264d-70ee-4869-9256-a4c783d9abe9	c226de22-9f57-4234-ad65-61fb3412d260	CV06-074	189000.00	239000.00	20	t	2026-11-11 04:17:58.059214+00	2026-11-11 04:17:58.059214+00
cc7d8a10-f4d7-4eaa-becc-e8af6d7e2c43	1a7d3cf0-3835-4583-8f39-f22bd410358b	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	CV06-072	189000.00	239000.00	10	t	2026-11-11 04:17:58.059214+00	2026-11-11 04:17:58.059214+00
0e7107ce-9245-402f-9ad5-808d2d7db476	e385bd6f-47cb-41fa-ab80-fdb94887bff1	d07e6c37-bfa5-4725-ba0e-8ecee404087b	6c1d3a15-32d5-485a-8a80-b35e7353ee69	DAA42Bb2	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
3c411f52-a87c-4744-b98f-8d00de4d9ac4	e385bd6f-47cb-41fa-ab80-fdb94887bff1	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	DAA42Bt2	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
4c28d272-5d60-4d45-a420-30c633d41877	e385bd6f-47cb-41fa-ab80-fdb94887bff1	98b81785-950c-4f0b-8c96-49c27558a36a	6c1d3a15-32d5-485a-8a80-b35e7353ee69	DAA42Bb1	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
5a80541f-82c0-4edb-97ee-a52b16a43c5f	e385bd6f-47cb-41fa-ab80-fdb94887bff1	282cee08-875e-4e02-8696-b7e7bf5c8359	6c1d3a15-32d5-485a-8a80-b35e7353ee69	DAA42Bb3	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
6fef876c-e68b-4f7c-9b1c-aa68a45fca15	e385bd6f-47cb-41fa-ab80-fdb94887bff1	98b81785-950c-4f0b-8c96-49c27558a36a	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	DAA42Bt1	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
8fb9d345-7c67-458c-8b47-13eba9a43e22	e385bd6f-47cb-41fa-ab80-fdb94887bff1	282cee08-875e-4e02-8696-b7e7bf5c8359	\N	DAA42Bt3	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
b6da7623-1359-48cd-bef8-483e46816c02	e385bd6f-47cb-41fa-ab80-fdb94887bff1	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	DAA42Bd3	299000.00	399000.00	12	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
c3297ee4-b0bc-44fd-bbe8-0003a0984fdb	e385bd6f-47cb-41fa-ab80-fdb94887bff1	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	DAA42Bd2	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
f10a1aa5-c0a9-4b6e-b0e7-3760911163f0	e385bd6f-47cb-41fa-ab80-fdb94887bff1	98b81785-950c-4f0b-8c96-49c27558a36a	c226de22-9f57-4234-ad65-61fb3412d260	DAA42Bd1	299000.00	399000.00	10	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:24:15.837572+00
24e4f3c4-8af1-4f26-863a-be03bcc76ba0	d2075e13-b6e4-438e-89eb-16c46687cf83	282cee08-875e-4e02-8696-b7e7bf5c8359	389e8a71-a352-463c-b5ce-8791a1e9337a	vay-ngan-xam3	149000.00	199000.00	10	t	2026-11-11 04:29:10.5177+00	2026-11-11 04:29:10.5177+00
90b837f3-fa4e-4e3e-9e41-7f946043122e	d2075e13-b6e4-438e-89eb-16c46687cf83	d07e6c37-bfa5-4725-ba0e-8ecee404087b	389e8a71-a352-463c-b5ce-8791a1e9337a	vay-ngan-xam2	149000.00	199000.00	10	t	2026-11-11 04:29:10.5177+00	2026-11-11 04:29:10.5177+00
aed3a4b2-ae6d-4bba-8a36-7795efdc7c50	d2075e13-b6e4-438e-89eb-16c46687cf83	e7f0264d-70ee-4869-9256-a4c783d9abe9	389e8a71-a352-463c-b5ce-8791a1e9337a	vay-ngan-xam4	149000.00	199000.00	10	t	2026-11-11 04:29:10.5177+00	2026-11-11 04:29:10.5177+00
b3b9b1cf-9f19-48cf-a34c-fa0f96ff2d1f	d2075e13-b6e4-438e-89eb-16c46687cf83	98b81785-950c-4f0b-8c96-49c27558a36a	389e8a71-a352-463c-b5ce-8791a1e9337a	vay-ngan-xam1	149000.00	199000.00	10	t	2026-11-11 04:29:10.5177+00	2026-11-11 04:29:10.5177+00
4a81f06e-3482-4a36-b29b-6f485f35b503	4350237b-13fe-4547-a20c-dde6bffde6b7	282cee08-875e-4e02-8696-b7e7bf5c8359	0517bdc0-d0a9-419e-b757-6032ae231911	vay-ngan-jean3	219000.00	300000.00	9	t	2026-11-11 04:33:21.509693+00	2026-11-11 04:33:21.509693+00
8accbdcd-c1c4-4cbc-8ccf-8e6151108a82	4350237b-13fe-4547-a20c-dde6bffde6b7	98b81785-950c-4f0b-8c96-49c27558a36a	0517bdc0-d0a9-419e-b757-6032ae231911	vay-ngan-jean1	219000.00	300000.00	10	t	2026-11-11 04:33:21.509693+00	2026-11-11 04:33:21.509693+00
cd35ecc3-4da8-4d77-999a-201279687a35	4350237b-13fe-4547-a20c-dde6bffde6b7	e7f0264d-70ee-4869-9256-a4c783d9abe9	0517bdc0-d0a9-419e-b757-6032ae231911	vay-ngan-jean4	219000.00	300000.00	10	t	2026-11-11 04:33:21.509693+00	2026-11-11 04:33:21.509693+00
cec2852c-d26f-497e-811f-a7275fb05894	4350237b-13fe-4547-a20c-dde6bffde6b7	d07e6c37-bfa5-4725-ba0e-8ecee404087b	0517bdc0-d0a9-419e-b757-6032ae231911	vay-ngan-jean2	219000.00	300000.00	10	t	2026-11-11 04:33:21.509693+00	2026-11-11 04:33:21.509693+00
069e6e27-f37a-4e30-b890-3a769d95e2d9	bdac1e53-9570-4036-b4ee-a366858cc8c7	e7f0264d-70ee-4869-9256-a4c783d9abe9	6c1d3a15-32d5-485a-8a80-b35e7353ee69	vaytrang4	260000.00	360000.00	10	t	2026-11-11 04:38:05.042861+00	2026-11-11 04:38:05.042861+00
2e1733a1-821e-4687-bfda-c169a9512584	bdac1e53-9570-4036-b4ee-a366858cc8c7	282cee08-875e-4e02-8696-b7e7bf5c8359	6c1d3a15-32d5-485a-8a80-b35e7353ee69	vaytrang3	260000.00	360000.00	10	t	2026-11-11 04:38:05.042861+00	2026-11-11 04:38:05.042861+00
521b4fc0-cc63-49a7-9e43-1ba0d128c1d5	bdac1e53-9570-4036-b4ee-a366858cc8c7	d07e6c37-bfa5-4725-ba0e-8ecee404087b	6c1d3a15-32d5-485a-8a80-b35e7353ee69	vaytrang2	260000.00	360000.00	10	t	2026-11-11 04:38:05.042861+00	2026-11-11 04:38:05.042861+00
06411016-4fd1-49bc-bc2a-2780c4a4438c	b496d4ff-8076-42a0-83e5-d138bf7e7379	d07e6c37-bfa5-4725-ba0e-8ecee404087b	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhong2	219000.00	300000.00	10	t	2026-11-11 04:41:10.79039+00	2026-11-11 04:41:10.79039+00
20bc4368-3130-46ea-8f97-dbdeaf7db265	b496d4ff-8076-42a0-83e5-d138bf7e7379	e7f0264d-70ee-4869-9256-a4c783d9abe9	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhong4	219000.00	300000.00	10	t	2026-11-11 04:41:10.79039+00	2026-11-11 04:41:10.79039+00
6e836f88-d525-4788-94db-bec33f8025c7	b496d4ff-8076-42a0-83e5-d138bf7e7379	282cee08-875e-4e02-8696-b7e7bf5c8359	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhong3	219000.00	300000.00	9	t	2026-11-11 04:41:10.79039+00	2026-12-04 06:29:22.287309+00
7a057df0-c087-4ee4-b752-691a80beb5f3	f15494b9-0f2a-423d-bfb3-4962f67a7c6d	282cee08-875e-4e02-8696-b7e7bf5c8359	9ed677f0-6e2d-4b58-a174-49a25288cb3e	dam-do_no3	289000.00	339000.00	20	t	2026-11-11 04:02:56.166181+00	2026-12-04 05:45:27.24947+00
cf3577c5-a6a9-4527-acee-8fe6bc46a9bb	bdac1e53-9570-4036-b4ee-a366858cc8c7	98b81785-950c-4f0b-8c96-49c27558a36a	6c1d3a15-32d5-485a-8a80-b35e7353ee69	vaytrang1	260000.00	360000.00	10	t	2026-11-11 04:38:05.042861+00	2026-12-04 07:32:50.263307+00
442be38c-9f40-4f7c-867e-1e1271aad2c9	ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	e7f0264d-70ee-4869-9256-a4c783d9abe9	8dcf36a3-99a5-410f-b49c-d67b8a623efb	aohong34	199000.00	299000.00	10	t	2026-11-11 04:44:18.551275+00	2026-11-11 04:44:18.551275+00
5da5e6b0-42b4-45f3-a6a2-dc2973550eb3	ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	d07e6c37-bfa5-4725-ba0e-8ecee404087b	8dcf36a3-99a5-410f-b49c-d67b8a623efb	aohong32	199000.00	299000.00	10	t	2026-11-11 04:44:18.551275+00	2026-11-11 04:44:18.551275+00
7c4c0949-5f3d-45c2-b7b9-f7c142582abf	ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	282cee08-875e-4e02-8696-b7e7bf5c8359	8dcf36a3-99a5-410f-b49c-d67b8a623efb	aohong33	199000.00	299000.00	10	t	2026-11-11 04:44:18.551275+00	2026-11-11 04:44:18.551275+00
955fa048-a041-4176-b793-10ad8793f042	ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	98b81785-950c-4f0b-8c96-49c27558a36a	8dcf36a3-99a5-410f-b49c-d67b8a623efb	aohong31	199000.00	299000.00	10	t	2026-11-11 04:44:18.551275+00	2026-12-04 07:33:06.481739+00
3bf7da09-fb82-41be-a069-3af16dea861d	27847a47-21c1-4bd3-b6c8-d807d06d67c8	d07e6c37-bfa5-4725-ba0e-8ecee404087b	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhongngan12	220000.00	299000.00	10	t	2026-11-11 04:48:16.55423+00	2026-11-11 04:48:16.55423+00
2487fee1-be03-45d0-8951-c41c146433c0	732d846f-9b75-48fd-8c3b-1aa49bf437b2	e7f0264d-70ee-4869-9256-a4c783d9abe9	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	thunam3	169000.00	239000.00	10	t	2026-11-11 04:54:06.024597+00	2026-11-11 04:54:06.024597+00
c936b980-7b1c-472f-b8c8-cf037ee04c73	732d846f-9b75-48fd-8c3b-1aa49bf437b2	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	thunam2	169000.00	239000.00	10	t	2026-11-11 04:54:06.024597+00	2026-11-11 04:54:06.024597+00
2ad90088-34a3-42df-9437-7e618039a794	a5f7becc-e9aa-4650-97bf-431636728324	282cee08-875e-4e02-8696-b7e7bf5c8359	ceba73f6-a8af-4a49-99ba-2c99db2b14b4	quan-jean-nu-navy-1	210000.00	250000.00	8	t	2026-11-06 12:12:19.335616+00	2026-11-13 02:10:14.939826+00
75f2c653-3aaa-4489-82e0-a792c305e6ca	d8093fe4-f473-4e4d-8520-9506913779f3	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	nike-air-force-1-low-white	2000000.00	2290000.00	9	t	2026-11-09 07:03:01.736969+00	2026-11-13 02:10:14.939826+00
a861890b-d444-4d69-b394-9275bf4cc364	491250a5-37a0-4e1c-8d91-9878337c5086	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	ao-thun-dai-tay-dang-om-kem-khan-choang-co	189000.00	250000.00	9	t	2026-11-06 09:04:37.558334+00	2026-11-13 02:10:14.939826+00
4b166f1b-1b3f-45ef-91d0-18c064c7290a	27847a47-21c1-4bd3-b6c8-d807d06d67c8	e7f0264d-70ee-4869-9256-a4c783d9abe9	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhongngan14	220000.00	299000.00	5	t	2026-11-11 04:48:16.55423+00	2026-12-03 03:39:17.881713+00
9f087abb-e35f-4544-9c8e-d6efcd6542ab	732d846f-9b75-48fd-8c3b-1aa49bf437b2	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	thunam1	169000.00	239000.00	9	t	2026-11-11 04:54:06.024597+00	2026-12-04 05:20:59.938924+00
3900c8d0-1ebc-4229-8f80-b6a2641adae1	b496d4ff-8076-42a0-83e5-d138bf7e7379	98b81785-950c-4f0b-8c96-49c27558a36a	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhong1	219000.00	300000.00	9	t	2026-11-11 04:41:10.79039+00	2026-12-04 05:43:57.032397+00
d72bd34d-2d07-45e0-b4bb-99801819a1f4	732d846f-9b75-48fd-8c3b-1aa49bf437b2	fbc783ec-f99f-48af-b578-3dacd02016c2	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	thunam4	169000.00	239000.00	9	t	2026-11-11 04:54:06.024597+00	2026-12-04 06:30:24.344643+00
8599e2d0-c2ed-463a-9c5e-11f10f47f719	732d846f-9b75-48fd-8c3b-1aa49bf437b2	e7f0264d-70ee-4869-9256-a4c783d9abe9	c226de22-9f57-4234-ad65-61fb3412d260	AT-Den	100000.00	10000000.00	4	t	2026-11-13 02:06:31.864641+00	2026-12-04 07:32:50.263307+00
2825a6b7-d334-4df1-a6d5-93838999e6dd	27847a47-21c1-4bd3-b6c8-d807d06d67c8	282cee08-875e-4e02-8696-b7e7bf5c8359	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhongngan13	220000.00	299000.00	0	t	2026-11-11 04:48:16.55423+00	2026-12-04 07:41:50.908153+00
76318e63-7f4d-49c6-a10d-127ed8373256	27847a47-21c1-4bd3-b6c8-d807d06d67c8	98b81785-950c-4f0b-8c96-49c27558a36a	8dcf36a3-99a5-410f-b49c-d67b8a623efb	vayhongngan11	220000.00	299000.00	0	t	2026-11-11 04:48:16.55423+00	2026-12-04 08:11:49.858242+00
3744d0b1-e870-48a3-a2e2-699917b68153	c0db1acc-fbc5-4426-8f4d-1712598f27f9	e7f0264d-70ee-4869-9256-a4c783d9abe9	6c1d3a15-32d5-485a-8a80-b35e7353ee69	set-be-thanh-lich-nu	399000.00	499000.00	20	t	2026-12-07 14:02:10.122016+00	2026-12-07 14:02:10.122016+00
2d026840-2878-4e25-b1b0-db9f12a23b50	e97b22ae-d6c3-4109-a081-8097d5a6ff1c	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	Set-ao-thun-2-day-ao-khoac-ngoai-quan-short	199000.00	250000.00	9	t	2026-12-07 15:31:24.014387+00	2026-12-08 10:58:04.616651+00
b34495a2-d1ba-4b85-bf81-cec94da978e1	8d24c1ed-1fb6-460c-be31-1d1ac23fed42	282cee08-875e-4e02-8696-b7e7bf5c8359	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	SUM-0053	249000.00	300000.00	10	t	2026-12-09 05:39:16.236514+00	2026-12-09 05:39:16.236514+00
81c55e41-4499-495f-afa3-d8f60a31cee0	d4bff391-aab6-43d5-b3e1-75bfc33d56a6	d07e6c37-bfa5-4725-ba0e-8ecee404087b	e1fa879c-5a35-4e55-9fa3-7296e77c01a3	SPR-0197	179000.00	200000.00	10	t	2026-12-09 05:41:40.939051+00	2026-12-09 05:41:40.939051+00
e834fa26-cbc4-46c9-b4ea-0311ca5b9daf	8d256a6c-aa6a-47c4-a56f-80b603d638f8	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	SPR-0175	189000.00	200000.00	10	t	2026-12-09 05:46:38.303509+00	2026-12-09 05:46:38.303509+00
efed72bc-9004-4264-93ab-1b43b447d0f0	612e064e-377c-43c3-a5c9-fe1c392da286	282cee08-875e-4e02-8696-b7e7bf5c8359	0517bdc0-d0a9-419e-b757-6032ae231911	SPR-0092	149000.00	180000.00	10	t	2026-12-09 05:55:05.414278+00	2026-12-09 05:55:05.414278+00
059d0f18-4a17-47cf-bfe0-f5a8727ca672	0c450994-4ec4-4cfa-8951-8ad6452c7881	282cee08-875e-4e02-8696-b7e7bf5c8359	389e8a71-a352-463c-b5ce-8791a1e9337a	AUT-0217	150000.00	150000.00	15	t	2026-12-09 06:05:40.53916+00	2026-12-09 06:05:40.53916+00
738f84dd-40dd-4fc1-996d-0e2c20b7d28a	1aac4a8b-d237-4911-b68a-ecd5b4f26825	282cee08-875e-4e02-8696-b7e7bf5c8359	c226de22-9f57-4234-ad65-61fb3412d260	AUT-0184	249000.00	300000.00	10	t	2026-12-09 06:09:46.814278+00	2026-12-09 06:09:46.814278+00
27423414-3409-4c35-a05c-2b4688b22395	a5057248-f867-494f-9356-17da5a589261	d07e6c37-bfa5-4725-ba0e-8ecee404087b	c226de22-9f57-4234-ad65-61fb3412d260	AUT-0172	260000.00	300000.00	20	t	2026-12-09 06:14:33.220663+00	2026-12-09 06:14:33.220663+00
fe1b00d1-3e7c-4134-b4d4-aa2740b9ace6	1cfdc977-9e7b-429c-a5a5-2cba3d298383	e7f0264d-70ee-4869-9256-a4c783d9abe9	6c1d3a15-32d5-485a-8a80-b35e7353ee69	AUT-0084	210000.00	250000.00	10	t	2026-12-09 06:17:22.824562+00	2026-12-09 06:17:22.824562+00
44c3835f-22bc-47c1-939d-4d542c249951	3048120a-dc19-428a-b2c3-d306fbe709d6	282cee08-875e-4e02-8696-b7e7bf5c8359	9ed677f0-6e2d-4b58-a174-49a25288cb3e	ao-so-mi-kieu-vay-ngan-tat-luoi	299000.00	350000.00	9	t	2026-12-07 15:09:48.52655+00	2026-12-09 10:43:03.516554+00
f2f7613c-6e51-4959-a979-28b8930dcc74	2d692287-6e98-4aa3-8989-5b37f20c8f00	282cee08-875e-4e02-8696-b7e7bf5c8359	6c1d3a15-32d5-485a-8a80-b35e7353ee69	SPR-0141	239000.00	250000.00	9	t	2026-12-09 05:51:47.717328+00	2026-12-09 10:43:03.516554+00
1d7e89e8-3ac8-4c30-a68d-ab62a30cd23e	466bb0a6-15ae-4409-92db-346fd15c1ac5	d07e6c37-bfa5-4725-ba0e-8ecee404087b	ceba73f6-a8af-4a49-99ba-2c99db2b14b4	AUT-0240M	299000.00	350000.00	10	t	2026-12-09 14:42:24.205815+00	2026-12-09 14:42:24.205815+00
227bee81-dd74-409a-a3b1-07d54de0e397	466bb0a6-15ae-4409-92db-346fd15c1ac5	e7f0264d-70ee-4869-9256-a4c783d9abe9	ceba73f6-a8af-4a49-99ba-2c99db2b14b4	AUT-0240XL	299000.00	350000.00	10	t	2026-12-09 14:42:24.205815+00	2026-12-09 14:42:24.205815+00
22fe157c-fb0f-4692-a0b0-09bdfa436f97	466bb0a6-15ae-4409-92db-346fd15c1ac5	282cee08-875e-4e02-8696-b7e7bf5c8359	ceba73f6-a8af-4a49-99ba-2c99db2b14b4	AUT-0240L	299000.00	350000.00	10	t	2026-12-09 14:42:24.205815+00	2026-12-09 14:42:24.205815+00
260abd78-41b7-4744-8f55-283d627fc570	1d8ce036-ab49-4b5a-abe2-13aad71217a8	d07e6c37-bfa5-4725-ba0e-8ecee404087b	6c1d3a15-32d5-485a-8a80-b35e7353ee69	SPR-0004M	249000.00	299000.00	15	t	2026-12-09 14:48:30.323354+00	2026-12-09 14:48:30.323354+00
848ac1be-1d2d-4ee1-af0c-5079ad0b7eb3	1d8ce036-ab49-4b5a-abe2-13aad71217a8	282cee08-875e-4e02-8696-b7e7bf5c8359	6c1d3a15-32d5-485a-8a80-b35e7353ee69	SPR-0004L	249000.00	299000.00	15	t	2026-12-09 14:48:30.323354+00	2026-12-09 14:48:30.323354+00
e013d0cf-63f4-438f-8d62-a4176946c8a6	0ab71a93-5f47-4348-b7d7-85df67705c72	a517402b-6721-404e-803d-f58a6396b577	0517bdc0-d0a9-419e-b757-6032ae231911	SPR-0061	215000.00	250000.00	10	t	2026-12-09 14:53:01.105358+00	2026-12-09 14:53:01.105358+00
4be546c0-0f61-4545-8dac-87326e3e6d2e	ed42066b-3a48-4f95-a618-4c27043ec782	a517402b-6721-404e-803d-f58a6396b577	6c1d3a15-32d5-485a-8a80-b35e7353ee69	SPR-0133	150000.00	150000.00	10	t	2026-12-09 15:14:55.306482+00	2026-12-09 15:14:55.306482+00
790ba823-8f55-48cf-b5a9-d00816c77085	bad6e322-add7-4b26-af3f-7bbfc060e3ce	a517402b-6721-404e-803d-f58a6396b577	6c1d3a15-32d5-485a-8a80-b35e7353ee69	AUT-0120	179000.00	200000.00	10	t	2026-12-10 13:04:23.356356+00	2026-12-10 13:04:23.356356+00
\.


--
-- TOC entry 4205 (class 0 OID 17920)
-- Dependencies: 392
-- Data for Name: chi_tiet_don_hang; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chi_tiet_don_hang (id, don_hang_id, san_pham_id, bien_the_san_pham_id, ten_san_pham, sku, ten_kich_co, ten_mau_sac, so_luong, don_gia, tien_giam_gia, thanh_tien, ngay_tao) FROM stdin;
b34c4c58-1901-4ef6-b85f-31a934d6b9a1	8db57ece-fc4d-40c8-b4bd-8253ce040848	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	4eded3aa-5777-4741-b82a-a67f6440c100	Áo thun Basic 2026	ATBP-BLK-S	S	Đen	1	150000.00	0.00	150000.00	2026-11-03 15:04:09.814823+00
c375af74-2b97-4f37-a901-a4c620ffcf9e	8db57ece-fc4d-40c8-b4bd-8253ce040848	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	38e809e5-9e50-4138-a720-2a542e5f8912	Áo thun Basic 2026	ATBP-BLK-M	M	Đen	2	150000.00	0.00	300000.00	2026-11-03 15:04:09.814876+00
95c11dc0-c112-4430-96d9-950d32849230	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	c03be8a3-68bc-4530-839d-63fb813fe51b	Áo thun Basic 2026	ATBP-WHT-M	M	Trắng	1	160000.00	0.00	160000.00	2026-11-05 14:00:57.375298+00
d7af1661-b1f9-40bc-a5fd-e0e9b94d217a	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	4eded3aa-5777-4741-b82a-a67f6440c100	Áo thun Basic 2026	ATBP-BLK-S	S	Đen	1	150000.00	0.00	150000.00	2026-11-05 14:00:57.375204+00
0c481dd3-542f-46da-8440-87783d468b8c	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	02c1d862-4658-41da-a57c-ffe83f1c21c4	Áo thun Basic 2026	ATBP-BLK-L	L	Đen	2	150000.00	0.00	300000.00	2026-11-05 15:12:53.553999+00
98cfe419-3813-42e3-bb84-ff8e9f761888	bc7076fe-62dc-429f-a30d-45f35a234227	a5f7becc-e9aa-4650-97bf-431636728324	2ad90088-34a3-42df-9437-7e618039a794	Quần jean nữ	quan-jean-nu-navy-1	L	Xanh navy	1	210000.00	0.00	210000.00	2026-11-06 12:49:29.297501+00
4068fcbb-fd26-4b22-ae26-d2acf00ce0f7	2175cc97-1394-44fc-a583-3bbb53269e9b	a5f7becc-e9aa-4650-97bf-431636728324	2ad90088-34a3-42df-9437-7e618039a794	Quần jean nữ	quan-jean-nu-navy-1	L	Xanh navy	1	210000.00	0.00	210000.00	2026-11-13 02:10:14.938765+00
d4ac50ec-cef7-4776-81cb-c335b6c12127	2175cc97-1394-44fc-a583-3bbb53269e9b	d8093fe4-f473-4e4d-8520-9506913779f3	75f2c653-3aaa-4489-82e0-a792c305e6ca	Giày Nike Air Force 1 Low LE GS All White	nike-air-force-1-low-white	L	Trắng	1	2000000.00	0.00	2000000.00	2026-11-13 02:10:14.938784+00
da4accd6-305b-4b9d-be83-590c0224a591	2175cc97-1394-44fc-a583-3bbb53269e9b	491250a5-37a0-4e1c-8d91-9878337c5086	a861890b-d444-4d69-b394-9275bf4cc364	Áo thun dài tay dáng ôm kèm khăn choàng cổ	ao-thun-dai-tay-dang-om-kem-khan-choang-co	M	Trắng	1	189000.00	0.00	189000.00	2026-11-13 02:10:14.938783+00
9da5bf99-82dc-4c05-9238-b1c37fa69035	64efb798-c882-43ac-abad-cec3314af928	732d846f-9b75-48fd-8c3b-1aa49bf437b2	9f087abb-e35f-4544-9c8e-d6efcd6542ab	Áo thun nam cổ tròn in logo xanh	thunam1	M	Trắng	1	169000.00	0.00	169000.00	2026-11-20 00:59:31.554569+00
de7a718d-ef80-48f0-a633-f506fce46bcd	64efb798-c882-43ac-abad-cec3314af928	27847a47-21c1-4bd3-b6c8-d807d06d67c8	76318e63-7f4d-49c6-a10d-127ed8373256	DKMV Caroline Dress - Tweed Be	vayhongngan11	S	Hồng	1	220000.00	0.00	220000.00	2026-11-20 00:59:31.554641+00
2daebcac-67fa-4d52-b1c7-a4d8ea31fb35	3f546afe-db7e-4115-acd8-1be5d5382949	732d846f-9b75-48fd-8c3b-1aa49bf437b2	9f087abb-e35f-4544-9c8e-d6efcd6542ab	Áo thun nam cổ tròn in logo xanh	thunam1	M	Trắng	1	169000.00	0.00	169000.00	2026-12-04 05:20:59.938897+00
8be6ed75-6cc3-4b76-b3d1-553a40ba5316	473010d5-e953-42f6-b457-d949abe2ddea	b496d4ff-8076-42a0-83e5-d138bf7e7379	3900c8d0-1ebc-4229-8f80-b6a2641adae1	DKMV Allly Dress	vayhong1	S	Hồng	1	219000.00	0.00	219000.00	2026-12-04 05:43:57.032373+00
b31cd0d1-7e86-499d-8f01-5f1490eaaffe	41c30da0-2709-4cc6-90f7-43e2cba00a77	f15494b9-0f2a-423d-bfb3-4962f67a7c6d	7a057df0-c087-4ee4-b752-691a80beb5f3	Đầm đỏ dự tiệc dáng xòe cổ cutout	dam-do_no3	L	Đỏ	1	289000.00	0.00	289000.00	2026-12-04 05:44:22.860429+00
399ec47d-35d1-4e89-a151-660b818deff0	d32b6753-3e6d-42f3-b24f-bdea634b3ed0	732d846f-9b75-48fd-8c3b-1aa49bf437b2	8599e2d0-c2ed-463a-9c5e-11f10f47f719	Áo thun nam cổ tròn in logo xanh	AT-Den	XL	Đen	1	100000.00	0.00	100000.00	2026-12-04 05:49:08.441052+00
c76351c3-f601-49ea-85e6-3da422e9e21f	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	27847a47-21c1-4bd3-b6c8-d807d06d67c8	76318e63-7f4d-49c6-a10d-127ed8373256	DKMV Caroline Dress - Tweed Be	vayhongngan11	S	Hồng	1	220000.00	0.00	220000.00	2026-12-04 06:29:22.287264+00
cdaba055-95c9-4cce-b8e2-9b2c2247bace	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	b496d4ff-8076-42a0-83e5-d138bf7e7379	6e836f88-d525-4788-94db-bec33f8025c7	DKMV Allly Dress	vayhong3	L	Hồng	1	219000.00	0.00	219000.00	2026-12-04 06:29:22.287303+00
514cfdbd-9df0-4141-912b-7c1076108c74	2715409c-2ad7-429d-9909-f0f0a9d8d655	732d846f-9b75-48fd-8c3b-1aa49bf437b2	d72bd34d-2d07-45e0-b4bb-99801819a1f4	Áo thun nam cổ tròn in logo xanh	thunam4	XXL	Trắng	1	169000.00	0.00	169000.00	2026-12-04 06:30:24.344643+00
71c8c030-4adb-4bc9-9cae-a1cc65e93d84	bf6f08ae-8957-4299-a08b-810130583780	ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	955fa048-a041-4176-b793-10ad8793f042	DKMV Glinda Top	aohong31	S	Hồng	10	199000.00	0.00	1990000.00	2026-12-04 07:14:43.859157+00
62e71802-ae54-4f89-956d-3f54c577e373	2612ac2c-e5cb-4339-9345-cde777fd8d9a	732d846f-9b75-48fd-8c3b-1aa49bf437b2	8599e2d0-c2ed-463a-9c5e-11f10f47f719	Áo thun nam cổ tròn in logo xanh	AT-Den	XL	Đen	4	100000.00	0.00	400000.00	2026-12-04 07:16:16.54633+00
cc6e5d7a-aab2-4749-b424-f6ee1a95809f	2612ac2c-e5cb-4339-9345-cde777fd8d9a	bdac1e53-9570-4036-b4ee-a366858cc8c7	cf3577c5-a6a9-4527-acee-8fe6bc46a9bb	DKMV Autumn Dress	vaytrang1	S	Be	10	260000.00	0.00	2600000.00	2026-12-04 07:16:16.546334+00
e00b2f8b-9403-47b3-b8d4-2e65ce5a05f4	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	27847a47-21c1-4bd3-b6c8-d807d06d67c8	2825a6b7-d334-4df1-a6d5-93838999e6dd	DKMV Caroline Dress - Tweed Be	vayhongngan13	L	Hồng	10	220000.00	0.00	2200000.00	2026-12-04 07:41:50.908152+00
992e11b6-f94e-4c49-8a87-852b848f102d	2e55fa66-abea-4ce5-8e2a-cd7ee543aaf1	27847a47-21c1-4bd3-b6c8-d807d06d67c8	76318e63-7f4d-49c6-a10d-127ed8373256	DKMV Caroline Dress - Tweed Be	vayhongngan11	S	Hồng	9	220000.00	0.00	1980000.00	2026-12-04 08:11:49.858211+00
de5f8e36-953c-4058-8208-fb783ea73cae	f115f11f-f7bb-49a5-a3a6-ed8ed6b988f4	e97b22ae-d6c3-4109-a081-8097d5a6ff1c	2d026840-2878-4e25-b1b0-db9f12a23b50	Set áo thun 2 dây + áo khoác ngoài + quần short	Set-ao-thun-2-day-ao-khoac-ngoai-quan-short	L	Đen	1	199000.00	0.00	199000.00	2026-12-08 10:58:04.616633+00
0ff34992-abc4-461f-b72d-8d680ece4ae9	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	2d692287-6e98-4aa3-8989-5b37f20c8f00	f2f7613c-6e51-4959-a979-28b8930dcc74	Áo vàng có nơ + quần jean trẻ trung	SPR-0141	L	Be	1	239000.00	0.00	239000.00	2026-12-09 10:43:03.516548+00
4daeaed2-377c-47bf-88df-790ffd83b76c	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	3048120a-dc19-428a-b2c3-d306fbe709d6	44c3835f-22bc-47c1-939d-4d542c249951	Áo sơ mi kiểu nữ + váy + tất lưới	ao-so-mi-kieu-vay-ngan-tat-luoi	L	Đỏ	1	299000.00	0.00	299000.00	2026-12-09 10:43:03.51655+00
f7d43d29-aec6-4943-b51a-162475cfeb3a	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	0525568e-e405-4064-946a-27fa381b1b89	6d0c619e-991b-43da-ab84-cca64c3d82ea	DSW CROP BOMBER JACKET CLASSY - DẠ HỒNG	D36-AK21	M	Hồng	1	550000.00	0.00	550000.00	2026-12-09 10:43:03.516526+00
\.


--
-- TOC entry 4211 (class 0 OID 18053)
-- Dependencies: 398
-- Data for Name: danh_gia_san_pham; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.danh_gia_san_pham (id, nguoi_dung_id, san_pham_id, chi_tiet_don_hang_id, so_sao, noi_dung, trang_thai, ngay_tao, ngay_cap_nhat) FROM stdin;
\.


--
-- TOC entry 4194 (class 0 OID 17681)
-- Dependencies: 381
-- Data for Name: danh_muc; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.danh_muc (id, danh_muc_cha_id, ten, slug, mo_ta, thu_tu_hien_thi, dang_hoat_dong, ngay_tao, ngay_cap_nhat) FROM stdin;
4dae4201-1912-43c0-bc00-69da586291e9	\N	Áo thun	ao-thun	Các sản phẩm áo thun thời trang.	1	t	2026-11-02 12:36:10.932673+00	2026-11-02 12:36:10.932725+00
ce518f9f-6c04-47c1-8ed0-2c29786e0354	4dae4201-1912-43c0-bc00-69da586291e9	Áo thun nam	ao-thun-nam	Áo thun dành cho nam.	1	t	2026-11-02 12:39:44.836329+00	2026-11-02 12:39:44.836329+00
1b5ba09b-76d3-4226-b70c-84f15dd7b9a2	\N	Áo sơ mi	ao-so-mi	\N	0	t	2026-11-06 11:56:19.78934+00	2026-11-06 11:56:19.789393+00
635f054a-1c57-46fc-b66f-658dc86105a2	\N	Váy	vay	\N	0	t	2026-11-06 11:57:30.187739+00	2026-11-06 11:57:30.187739+00
c0dcf4b4-ba43-4bc4-a598-4c2cd061d434	635f054a-1c57-46fc-b66f-658dc86105a2	Váy ngắn	vay-ngan	\N	0	t	2026-11-06 11:57:43.39466+00	2026-11-06 11:57:43.39466+00
9f924c6b-8faa-4ec6-addf-794294b35d61	635f054a-1c57-46fc-b66f-658dc86105a2	Váy dài	vay-dai	\N	0	t	2026-11-06 11:57:56.396501+00	2026-11-06 11:57:56.396501+00
1fe56fe4-2b0c-4cc1-85b8-c2d096efc75b	\N	Nón	non	\N	0	t	2026-11-06 11:58:15.713694+00	2026-11-06 11:58:15.713694+00
7f3652e9-b6b4-44e6-806e-0f9174f6c571	\N	Giày	giay	\N	0	t	2026-11-06 11:58:25.161435+00	2026-11-06 11:58:25.161436+00
0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	\N	Set áo + quần	set-ao-quan	\N	0	t	2026-11-06 12:04:58.319186+00	2026-11-06 12:04:58.319186+00
de060b5c-c6ec-40e2-b10c-9861463415a3	\N	Quần	quan	\N	0	t	2026-11-06 12:09:57.74306+00	2026-11-06 12:09:57.74306+00
d24f7e84-c3e1-4867-b3c1-93b196ac199c	de060b5c-c6ec-40e2-b10c-9861463415a3	Quần jean nữ	quan-jean-nu	\N	0	t	2026-11-06 12:10:09.95874+00	2026-11-06 12:10:09.95874+00
f288e9e7-911b-4a55-b379-ce7189e77969	de060b5c-c6ec-40e2-b10c-9861463415a3	Quần jean nam	quan-jean-nam	\N	0	t	2026-11-06 12:10:23.042641+00	2026-11-06 12:10:23.042641+00
007b0c26-ee82-4ec8-bc8b-ab893b4efd26	\N	Áo khoác	ao-khoac	\N	0	t	2026-11-06 12:10:31.465595+00	2026-11-06 12:10:31.465595+00
7440fe1e-89fc-4f7a-afff-489cd009e45d	\N	Set đầm	set-dam	\N	0	t	2026-12-09 14:46:21.327488+00	2026-12-09 14:46:21.327502+00
\.


--
-- TOC entry 4193 (class 0 OID 17663)
-- Dependencies: 380
-- Data for Name: dia_chi_giao_hang; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dia_chi_giao_hang (id, nguoi_dung_id, ten_nguoi_nhan, so_dien_thoai, tinh_thanh, quan_huyen, phuong_xa, dia_chi_chi_tiet, la_mac_dinh, ngay_tao, ngay_cap_nhat) FROM stdin;
ef9bea8f-42b2-4881-a094-a18ab3833e04	8010b6d4-d599-40c5-a01d-a0f425109f83	Khách test 1	0901234567	Tien Giang	My Tho	Phuong 1	123 Duong ABC	t	2026-11-03 14:51:24.065539+00	2026-11-03 14:51:24.065539+00
ae4042ff-8944-4e6d-a229-6baee8bbb38b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	t	2026-11-05 14:00:24.905606+00	2026-11-05 14:00:24.905606+00
e9c94f68-77d6-4bfb-9a30-50c87b1dac56	d6bc85a0-9354-4011-ac8c-477ad7314059	kkk	123456	kkkk	nnnn	nnnn	nnnnnnn	t	2026-11-20 00:59:16.260527+00	2026-11-20 00:59:16.260527+00
1a9925ee-e293-4d4a-9f6c-2eb691dede34	aa0414eb-2052-4efc-bb9a-05833c6db52a	nguyễn	0987655432	Đồng Tháp	q12	ABC	qqqq	t	2026-12-04 06:29:30.072504+00	2026-12-04 06:29:30.072504+00
ca9966bf-d8b1-4148-b4af-2f25dbfa621e	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	si ngu	066786786867	zz	1	fas	gay	t	2026-12-04 07:14:34.054+00	2026-12-04 07:14:34.054+00
5653e34b-0be7-43c8-bd6a-223853a86f5c	bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	Uu	0123456789	Xx	Xđ	Foco	Đô	t	2026-12-08 10:57:48.422014+00	2026-12-08 10:57:48.422014+00
\.


--
-- TOC entry 4204 (class 0 OID 17884)
-- Dependencies: 391
-- Data for Name: don_hang; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.don_hang (id, ma_don_hang, nguoi_dung_id, ma_giam_gia_id, ma_giam_gia_da_ap_dung, trang_thai, trang_thai_thanh_toan, phuong_thuc_thanh_toan, tong_tien_hang, tien_giam_gia, phi_van_chuyen, tong_thanh_toan, tien_te, ten_nguoi_nhan, so_dien_thoai_nhan, tinh_thanh_nhan, quan_huyen_nhan, phuong_xa_nhan, dia_chi_chi_tiet_nhan, ghi_chu_khach_hang, ly_do_huy, khoa_idempotent, ngay_tao, ngay_cap_nhat) FROM stdin;
8db57ece-fc4d-40c8-b4bd-8253ce040848	DH20261103150409FE44D66968	8010b6d4-d599-40c5-a01d-a0f425109f83	\N	\N	da_giao	da_thanh_toan	cod	450000.00	0.00	0.00	450000.00	VND	Khách test 1	0901234567	Tien Giang	My Tho	Phuong 1	123 Duong ABC	Giao hàng giờ hành chính	\N	e61b7ba5-d5a4-4f34-8dc1-87c47b754822	2026-11-03 15:04:09.81491+00	2026-11-04 14:44:00.791644+00
bafc1ec7-7863-4f2f-b14c-d28a324efb3f	DH20261105140057049AC8EEF9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	da_giao	da_thanh_toan	cod	310000.00	0.00	0.00	310000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	063bc56c-7f28-4845-be6a-04757d949c96	2026-11-05 14:00:57.37535+00	2026-11-06 12:47:36.304687+00
4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	DH202611051512532362045FE7	8010b6d4-d599-40c5-a01d-a0f425109f83	\N	\N	dang_giao	cho_thanh_toan	cod	300000.00	0.00	0.00	300000.00	VND	Khách test 1	0901234567	Tien Giang	My Tho	Phuong 1	123 Duong ABC	\N	\N	eb30c55b-c77f-4d31-8608-a626bb337856	2026-11-05 15:12:53.554102+00	2026-11-06 17:34:14.602941+00
2175cc97-1394-44fc-a583-3bbb53269e9b	DH2026111302101452A2B6C90D	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	da_xac_nhan	cho_thanh_toan	cod	2399000.00	0.00	0.00	2399000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	af6c675c-f118-44de-b5bc-96579ed09627	2026-11-13 02:10:14.939826+00	2026-11-13 02:11:51.349233+00
64efb798-c882-43ac-abad-cec3314af928	DH20261120005931BB9F1834A8	d6bc85a0-9354-4011-ac8c-477ad7314059	\N	\N	da_huy	cho_thanh_toan	cod	389000.00	0.00	0.00	389000.00	VND	kkk	123456	kkkk	nnnn	nnnn	nnnnnnn	\N	iii	45b044bc-3746-4ad0-85b3-19d4e85c564c	2026-11-20 00:59:31.554645+00	2026-11-20 01:00:59.951698+00
bc7076fe-62dc-429f-a30d-45f35a234227	DH202611061249299FDF2D463E	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	da_xac_nhan	cho_thanh_toan	cod	210000.00	0.00	0.00	210000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	7fedb4ab-766d-45b0-a47a-37277ecfbbfb	2026-11-06 12:49:29.297574+00	2026-12-03 03:44:44.881277+00
3f546afe-db7e-4115-acd8-1be5d5382949	DH20261204052059961546175F	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	cho_xac_nhan	cho_thanh_toan	cong_thanh_toan	169000.00	0.00	0.00	169000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	df12606f-51bf-4779-9e35-29c2960bcf2d	2026-12-04 05:20:59.938924+00	2026-12-04 05:20:59.938924+00
473010d5-e953-42f6-b457-d949abe2ddea	DH20261204054357379AF07DF1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	cho_xac_nhan	cho_thanh_toan	cong_thanh_toan	219000.00	0.00	0.00	219000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	8f0042c1-38d1-40f8-ac98-cf8d3742d89a	2026-12-04 05:43:57.032397+00	2026-12-04 05:43:57.032397+00
41c30da0-2709-4cc6-90f7-43e2cba00a77	DH20261204054422844AB0CD99	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	da_huy	cho_thanh_toan	cong_thanh_toan	289000.00	0.00	0.00	289000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	lỗi thanh toán momo	fac3ce03-12cf-41c3-bdd0-d503d5e1b6af	2026-12-04 05:44:22.86043+00	2026-12-04 05:45:27.24947+00
d32b6753-3e6d-42f3-b24f-bdea634b3ed0	DH202612040549081034A73DE9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	cho_xac_nhan	that_bai	cong_thanh_toan	100000.00	0.00	0.00	100000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	a04f9e27-cbe6-4ad7-b23d-6626742f4908	2026-12-04 05:49:08.441116+00	2026-12-04 05:50:43.292707+00
37f8ddb5-0f15-4057-b3b4-69760f33ed6d	DH20261204074150A59434BD6B	8010b6d4-d599-40c5-a01d-a0f425109f83	\N	\N	dang_giao	da_thanh_toan	chuyen_khoan	2200000.00	0.00	0.00	2200000.00	VND	Khách test 1	0901234567	Tien Giang	My Tho	Phuong 1	123 Duong ABC	\N	\N	a42d0f6d-feaf-4dd6-98bb-50762a322210	2026-12-04 07:41:50.908153+00	2026-12-04 07:44:52.08954+00
8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	DH2026120406292240E470E149	8010b6d4-d599-40c5-a01d-a0f425109f83	\N	\N	da_xac_nhan	da_thanh_toan	chuyen_khoan	439000.00	0.00	0.00	439000.00	VND	Khách test 1	0901234567	Tien Giang	My Tho	Phuong 1	123 Duong ABC	\N	\N	55d4ef37-efbd-4711-a7da-3229ff75583a	2026-12-04 06:29:22.287309+00	2026-12-04 06:31:01.822476+00
2715409c-2ad7-429d-9909-f0f0a9d8d655	DH202612040630249BF529F26A	aa0414eb-2052-4efc-bb9a-05833c6db52a	\N	\N	da_xac_nhan	cho_thanh_toan	cod	169000.00	0.00	0.00	169000.00	VND	nguyễn	0987655432	Đồng Tháp	q12	ABC	qqqq	\N	\N	eb5a59b8-1186-4e06-bcf1-2a267c2253a4	2026-12-04 06:30:24.344643+00	2026-12-04 06:47:18.253804+00
2e55fa66-abea-4ce5-8e2a-cd7ee543aaf1	DH2026120408114930668B75DB	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	cho_xac_nhan	cho_thanh_toan	chuyen_khoan	1980000.00	0.00	0.00	1980000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	b13d071a-a84a-41cf-b69f-a109a18f98b7	2026-12-04 08:11:49.858242+00	2026-12-04 08:11:49.858242+00
f115f11f-f7bb-49a5-a3a6-ed8ed6b988f4	DH20261208105804D635A170F8	bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	\N	\N	cho_xac_nhan	cho_thanh_toan	chuyen_khoan	199000.00	0.00	0.00	199000.00	VND	Uu	0123456789	Xx	Xđ	Foco	Đô	\N	\N	8a1d7e4b-01ff-4a64-bfa8-75ff88f0d3ec	2026-12-08 10:58:04.616651+00	2026-12-08 10:58:04.616651+00
2612ac2c-e5cb-4339-9345-cde777fd8d9a	DH202612040716169CADF1A12D	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	\N	\N	da_huy	cho_thanh_toan	cod	3000000.00	0.00	0.00	3000000.00	VND	si	066786786867	zz	1	fas	gay	\N	hủy	b605d9aa-859a-4320-ac9a-ac67982049b9	2026-12-04 07:16:16.546335+00	2026-12-04 07:32:50.263307+00
bf6f08ae-8957-4299-a08b-810130583780	DH20261204071443D2710EA841	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	\N	\N	da_huy	cho_thanh_toan	cod	1990000.00	0.00	0.00	1990000.00	VND	si	066786786867	zz	1	fas	gay	\N	`abc	62752b30-6d80-4ed0-a055-55b13309cc23	2026-12-04 07:14:43.859177+00	2026-12-04 07:33:06.481739+00
7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	DH2026120910430370C2E9F220	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	\N	\N	da_giao	da_thanh_toan	chuyen_khoan	1088000.00	0.00	0.00	1088000.00	VND	Trần Minh Sĩ	0378482794	Long An	Huyện Vĩnh Hưng	Xã Vĩnh Trị	Số 1 ấp Xóm Mới, xã Vĩnh Trị, huyện Vĩnh Hưng, tỉnh Long An.	\N	\N	697f19b3-a280-4868-948f-3274c3eaafce	2026-12-09 10:43:03.516554+00	2026-12-09 14:25:51.705965+00
\.


--
-- TOC entry 4201 (class 0 OID 17827)
-- Dependencies: 388
-- Data for Name: gio_hang; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.gio_hang (id, nguoi_dung_id, ngay_tao, ngay_cap_nhat) FROM stdin;
334c38a0-1641-4478-8f88-5eec4161534f	aa0414eb-2052-4efc-bb9a-05833c6db52a	2026-12-04 06:26:27.472896+00	2026-12-04 06:30:24.344643+00
2bc811cb-a3b5-4d2d-8e4a-89fa1f6e0fdd	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	2026-12-04 07:13:15.868592+00	2026-12-04 07:16:16.546335+00
2339c308-57aa-4734-82af-67179b48137c	2be6c284-4589-4d04-a2fb-6701c64c8a56	2026-12-04 07:22:48.355788+00	2026-12-04 07:23:31.925149+00
0dccec64-d29b-4274-a61f-08cef24c7a5d	1a62b00c-4e39-4d80-82d5-98161c17368c	2026-11-09 13:01:51.242252+00	2026-11-09 13:02:10.050933+00
972c31a9-1b0e-4072-9e51-8dd49472f78c	8010b6d4-d599-40c5-a01d-a0f425109f83	2026-11-03 14:35:50.041346+00	2026-12-04 07:41:50.908153+00
52e26915-ac6a-4c6f-8b9b-53bb7e38ec50	bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	2026-12-08 10:56:57.734657+00	2026-12-08 10:58:04.616651+00
a6ac6392-9287-4485-94cd-3c7055db1eb9	d6bc85a0-9354-4011-ac8c-477ad7314059	2026-11-20 00:57:13.568022+00	2026-11-20 00:59:31.554645+00
e1b63219-7024-407c-8077-8da4689caa76	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2026-11-05 13:13:33.195487+00	2026-12-09 13:45:46.737424+00
\.


--
-- TOC entry 4202 (class 0 OID 17842)
-- Dependencies: 389
-- Data for Name: gio_hang_chi_tiet; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.gio_hang_chi_tiet (id, gio_hang_id, bien_the_san_pham_id, so_luong, ngay_tao, ngay_cap_nhat) FROM stdin;
dda2467d-73a2-4dda-bf0f-0140a1ad4344	2339c308-57aa-4734-82af-67179b48137c	2487fee1-be03-45d0-8951-c41c146433c0	10	2026-12-04 07:23:31.925149+00	2026-12-04 07:23:31.925149+00
b63e031d-e5a6-4678-a935-98a00a6192f7	e1b63219-7024-407c-8077-8da4689caa76	f2f7613c-6e51-4959-a979-28b8930dcc74	1	2026-12-09 13:45:46.737424+00	2026-12-09 13:45:46.737424+00
f5c30cbc-ad22-401e-8e92-a06b7887809d	0dccec64-d29b-4274-a61f-08cef24c7a5d	41168531-b7ee-472c-ad43-e8f20cfaa75a	1	2026-11-09 13:02:10.050933+00	2026-11-09 13:02:10.050933+00
9f73a8f0-c6b0-4a2a-a706-9c1e2f4efab5	334c38a0-1641-4478-8f88-5eec4161534f	76318e63-7f4d-49c6-a10d-127ed8373256	1	2026-12-04 06:27:52.272693+00	2026-12-04 06:27:52.272693+00
b0f59c20-72bb-4b1b-b361-e2bbecc50456	334c38a0-1641-4478-8f88-5eec4161534f	955fa048-a041-4176-b793-10ad8793f042	1	2026-12-04 06:28:16.081239+00	2026-12-04 06:28:16.081239+00
\.


--
-- TOC entry 4196 (class 0 OID 17715)
-- Dependencies: 383
-- Data for Name: kich_co; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.kich_co (id, ma, ten_hien_thi, thu_tu_hien_thi, dang_hoat_dong) FROM stdin;
98b81785-950c-4f0b-8c96-49c27558a36a	S	S	1	t
d07e6c37-bfa5-4725-ba0e-8ecee404087b	M	M	2	t
282cee08-875e-4e02-8696-b7e7bf5c8359	L	L	3	t
e7f0264d-70ee-4869-9256-a4c783d9abe9	XL	XL	4	t
fbc783ec-f99f-48af-b578-3dacd02016c2	XXL	XXL	5	t
a517402b-6721-404e-803d-f58a6396b577	FREESIZE	Free size	6	t
cba54118-bd19-4417-a73a-26ca768cb0b5	3XL	3XL	7	t
\.


--
-- TOC entry 4212 (class 0 OID 18086)
-- Dependencies: 399
-- Data for Name: lich_su_su_dung_ma_giam_gia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lich_su_su_dung_ma_giam_gia (id, ma_giam_gia_id, don_hang_id, nguoi_dung_id, so_tien_duoc_giam, ngay_tao) FROM stdin;
\.


--
-- TOC entry 4209 (class 0 OID 18009)
-- Dependencies: 396
-- Data for Name: lich_su_ton_kho; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lich_su_ton_kho (id, bien_the_san_pham_id, don_hang_id, nguoi_thuc_hien_id, so_luong_thay_doi, loai_giao_dich, ghi_chu, ngay_tao) FROM stdin;
426aeeab-3949-4f34-9d8d-087a504d67ae	38e809e5-9e50-4138-a720-2a542e5f8912	\N	\N	30	nhap_hang	Ghi nhận tồn kho ban đầu khi triển khai quản lý kho.	2026-11-03 13:47:54.576908+00
6db9be9d-b1c7-4956-8188-7d042e1991b1	4eded3aa-5777-4741-b82a-a67f6440c100	\N	\N	20	nhap_hang	Ghi nhận tồn kho ban đầu khi triển khai quản lý kho.	2026-11-03 13:47:54.576908+00
914d6487-bee1-4a9f-9eeb-3d8efb56e7f6	9b81365d-fa9a-4de6-a5d6-42420f8e5783	\N	\N	15	nhap_hang	Ghi nhận tồn kho ban đầu khi triển khai quản lý kho.	2026-11-03 13:47:54.576908+00
abcc470c-8497-4571-aeda-1f71c0a9f369	c03be8a3-68bc-4530-839d-63fb813fe51b	\N	\N	10	nhap_hang	Ghi nhận tồn kho ban đầu khi triển khai quản lý kho.	2026-11-03 13:47:54.576908+00
207faf6f-60e8-41c8-bdb8-66a691a93ba1	02c1d862-4658-41da-a57c-ffe83f1c21c4	\N	\N	12	nhap_hang	Ghi nhận tồn kho ban đầu khi triển khai quản lý kho.	2026-11-03 13:47:54.576908+00
34969587-04e9-4ebe-a762-f82ecf450ada	c03be8a3-68bc-4530-839d-63fb813fe51b	\N	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	20	nhap_hang	Nhập thêm hàng từ nhà cung cấp.	2026-11-03 13:51:39.88065+00
ec226743-efc2-49c9-90bd-40b43f367e4e	c03be8a3-68bc-4530-839d-63fb813fe51b	\N	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-5	xuat_hang	Xuất hàng kiểm tra chất lượng.	2026-11-03 13:52:40.811666+00
1419c5a8-7a4c-4b08-b7a1-782db65ae76d	38e809e5-9e50-4138-a720-2a542e5f8912	8db57ece-fc4d-40c8-b4bd-8253ce040848	8010b6d4-d599-40c5-a01d-a0f425109f83	-2	dat_hang	Đặt hàng DH20261103150409FE44D66968	2026-11-03 15:04:09.81491+00
eec2d749-fc2d-4e20-8a2c-1a9f6255480d	4eded3aa-5777-4741-b82a-a67f6440c100	8db57ece-fc4d-40c8-b4bd-8253ce040848	8010b6d4-d599-40c5-a01d-a0f425109f83	-1	dat_hang	Đặt hàng DH20261103150409FE44D66968	2026-11-03 15:04:09.81491+00
15f31a55-e089-4888-9c4c-bd961a351a8d	4eded3aa-5777-4741-b82a-a67f6440c100	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH20261105140057049AC8EEF9	2026-11-05 14:00:57.37535+00
2337849b-3484-4d35-b0d9-1ac2918dd369	c03be8a3-68bc-4530-839d-63fb813fe51b	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH20261105140057049AC8EEF9	2026-11-05 14:00:57.37535+00
30939012-6387-4604-a8f0-1b1174da7103	02c1d862-4658-41da-a57c-ffe83f1c21c4	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	8010b6d4-d599-40c5-a01d-a0f425109f83	-2	dat_hang	Đặt hàng DH202611051512532362045FE7	2026-11-05 15:12:53.554102+00
fe9a5ecc-0bd5-48e1-8f91-b80d5b62eafe	37bffc8b-1541-4c2e-b389-4a61f4b28da3	\N	\N	20	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 08:44:09.341291+00
db3f686e-788e-47d3-913d-e6d1fd1afbe8	43932910-ad98-4883-9d44-0db8b7b8a7ab	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 08:49:44.97501+00
2ae8d912-4bea-44d9-a74f-6a74c94ad65b	67fc1ded-e88b-4e31-ad2d-4f43aff8ffdc	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 08:56:43.801939+00
6374b7f3-37f0-4a53-8ee8-797bcf35dc95	71b9d226-863c-4c14-9c49-6b316813e4fc	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 08:56:43.801939+00
b3b2175c-6e58-46d3-8134-fcd38358886f	ed2df8dd-6fc3-4a57-bb45-49c462b4a28b	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 08:56:43.801939+00
29ce49a2-8b14-49e0-b770-d84cdcca2eef	a861890b-d444-4d69-b394-9275bf4cc364	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 09:04:37.558334+00
64427484-24dd-456f-b906-23da98b2af3f	4456b431-027a-49cc-9c9b-3b58061bb249	\N	\N	5	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 12:06:35.211221+00
3779ac28-0bb8-47f5-aefb-022757730ac3	2ad90088-34a3-42df-9437-7e618039a794	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-06 12:12:19.335616+00
1678cc5c-e7a2-4ff1-937d-9b4c39e2b0e1	2ad90088-34a3-42df-9437-7e618039a794	bc7076fe-62dc-429f-a30d-45f35a234227	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH202611061249299FDF2D463E	2026-11-06 12:49:29.297574+00
146e00b4-fa75-4efd-a926-c218aba78c80	0f37c7bf-8f11-49a8-8db7-9574d88241c8	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-08 06:30:35.430508+00
77589744-2442-4e57-81d7-615d11324a0f	4456b431-027a-49cc-9c9b-3b58061bb249	\N	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5	nhap_hang	Nhập hàng	2026-11-08 06:37:13.577566+00
b35ab68b-ec5d-457f-804a-a07efe118e76	41168531-b7ee-472c-ad43-e8f20cfaa75a	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-09 06:39:39.048397+00
d80a4e72-2c56-4c4f-a0b5-c17bffd2b7bd	75f2c653-3aaa-4489-82e0-a792c305e6ca	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-09 07:03:01.736969+00
24dd8036-ea22-4237-b4c8-782a119b8b04	bde3a163-b7e5-4774-b1b0-7fce920c8dca	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:30:36.241563+00
2db104d1-dae4-4fa7-aed8-3f2dc0df7db0	37f2e0fb-2f5f-45dc-b75f-c50fd9cbe15e	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:30:36.241563+00
eca7d1c8-4065-454b-991d-a81301dc812f	2ff1ae4c-8a1d-4dcc-bc70-d79de104ddf2	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:30:36.241563+00
0fa8d7af-6f0c-4199-b2e5-a08fd5ad3bdb	25086e63-ca0e-4691-bb25-0e6abd28ad89	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:44:37.929896+00
661cfc5c-56bb-4713-ac93-313488e04f68	9898486f-22e5-4a0e-b2e0-c07a8f4ff4f5	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:44:37.929896+00
693acbd7-ee97-4c24-815f-74e6e62c080b	6d0c619e-991b-43da-ab84-cca64c3d82ea	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:44:37.929896+00
7264afc2-ae4f-4539-bc84-eaa4856af7a3	683c4522-52ff-42c8-a1d0-a81f439fcd5d	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:44:37.929896+00
00dc488b-eb2b-437c-a8f1-338ed447f218	216c937a-4b28-45d1-9903-e3ab5029895f	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:52:21.848257+00
106a4449-9527-4609-8c2d-273bac2ff0c5	f88d7ef1-18c8-4ceb-aaaf-30faad29506c	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:52:21.848257+00
36e5bd75-695c-47c8-a00e-704ae65f6f40	9accce13-6e79-403c-a7f3-689b74ccf26e	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:52:21.848257+00
a6601527-11b4-41c0-98b5-31d06eafc735	816ec5e3-52ea-4963-8dab-20a7a2197b47	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 07:52:21.848257+00
073f9017-c0a7-41df-a75c-12407e904699	d078e2be-6583-4893-b4ba-53e3eeeff326	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:13:00.635057+00
58e4eafb-9a31-4c28-813c-52aa1503a262	44b3df8e-e51e-486c-bebd-f17aa2797ebd	\N	\N	9	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:13:00.635057+00
acac9ecc-314b-4f0a-b69b-aff16c550d87	dc6933bc-685f-4e9c-a754-e6815d96c788	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:13:00.635057+00
030b8342-16a0-478a-8de9-74a6ff2c1152	19eafa20-6bc9-4a23-857d-b080f71899be	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:21:39.541836+00
31d981e1-3148-4170-8394-85f6914b1723	6bd8ec6f-6c85-457a-9223-794dba72705c	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:21:39.541836+00
cba5b9fa-3989-42cf-baa0-723131332743	65344f9a-7b88-481b-9965-55bdf912edda	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:21:39.541836+00
f06c73d8-cbe6-48b4-b782-dff9fae5b7ca	336852c3-66a3-457e-9915-21a24e3e72b1	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:21:39.541836+00
dcac2bec-cf43-4854-ad4f-a9dcf3434229	7df6d005-2ef1-44d6-93c0-f33768752506	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:27:48.429884+00
8e00c025-e168-4410-916c-f1ace48c49de	7f20d459-2fe1-4524-9bb8-110186a7cdc5	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-10 08:33:33.855936+00
00014d54-3f34-4aa3-9d9f-6ba3d4c66c08	02473cd0-2529-4d3a-bb74-1956f9893940	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:09:50.26111+00
0226b804-7ba7-4cbc-bba6-a63e5ab0637d	182b5eeb-279b-40c8-b093-e918de1d0800	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:09:50.26111+00
7a2cc5d0-a568-4c07-ac28-f0a2478e0720	2ab14eb6-f8ca-45ba-850d-3e49ec41ffae	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:09:50.26111+00
bc62d7fc-3d54-41b5-ae58-6b6e5b3b5545	7c3f1880-3a88-41ee-8663-b9553fd3524c	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:09:50.26111+00
050f583f-f285-4568-9682-8a166be87e0e	ff5fafaf-70f2-4503-8fb9-517f9be6c5aa	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:17:04.13318+00
4a7f1f8b-a0d2-4b38-ad6e-6f98be75bdeb	43f28ed9-3fa4-42c1-a070-686921d2cd29	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:17:04.13318+00
ab597e0f-824f-4171-ae65-52912bffa231	cfd95ae8-f5ee-481d-903e-351843d28f4a	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:17:04.13318+00
ef393509-f094-45ee-a32d-87994aef879e	a6e9af20-8e64-4ce8-b26f-5ce3438f3b76	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:17:04.13318+00
190b2915-fe91-44fb-81fe-a746e12877ab	158589a3-d0d2-4cb0-b03b-54a305074055	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
3981ceda-ac7a-49e1-be34-1483446dcac3	f31d6b05-419b-49f6-986a-29eb7dd47391	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
43d24324-f7f1-41fb-b62e-310bb4f7e822	05bf9447-e0ad-4e29-8019-2c6cad0db4e4	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
4e2c40af-f258-4d84-8cc6-fdcc23efba35	e0293567-05dc-4fab-b922-bd653d630863	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
4f48b0e7-8274-44a7-94ef-2bb513b880cf	159f85c7-ed94-4f68-aa0b-37bf5c761e9c	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
5b87066c-50e4-4e8d-9e3e-e5e4e5508368	4845d166-5ca1-4c89-aed8-b81486954f17	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
5d2c3888-afab-4360-aaf6-71501e5e20b4	25ced0b1-2488-4135-bbc5-0de68a3b0e8a	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
6a9e9c48-45c0-490b-b150-ede1a77e5f5e	5545560e-fdb5-4214-8934-52ae975eac10	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
a63f14ce-9f22-4dd9-a52f-3600460c06b4	28545cd6-75fe-44b1-9945-e5290d7a6cda	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
fb89aacd-3f5a-428c-a2e0-6fd9590717c0	beaedabd-9bbe-467c-b688-8104edc925bf	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:30:06.744342+00
1681bf5b-b530-4579-8ef9-410cc41a078c	1c8a3e0b-e803-478f-a950-577bbf2b72ab	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:36:07.040887+00
5a31095d-100e-4bd1-a798-c3b143cf41c7	6a7dcc80-2d70-47d7-a21e-5017932c151e	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:36:07.040887+00
b52f971e-d596-44b7-ae3b-303c02130067	68b40daf-a15c-4539-8df2-583b082ec1b1	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:36:07.040887+00
be413da5-2f17-4ebf-a394-a06d37826527	bff12fbd-c3bb-46c0-8e44-18aee0d4394a	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:36:07.040887+00
0237c0fe-8a07-42e0-ba0d-95621fe856a0	06a2de8a-7654-4999-8e40-8a47ff963f6b	\N	\N	18	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:40:18.681077+00
57e1715c-c94f-43e0-bef9-4a05cd590945	c8b9a5ce-2e4e-48d5-aafe-97fbea62fa21	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:40:18.681077+00
71e79858-87d0-43d3-8c30-0f4cfc0a0c7a	6961ffdf-8e70-4e0f-9fe4-c72c4fc79d3c	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:40:18.681077+00
77d3f10c-9590-43e3-8032-d1b20c1fb23e	2c617b7e-c4b0-4afc-8ae3-3a280d8f8955	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:40:18.681077+00
7277f359-d15b-4643-9ec9-447b6370df0c	e449211e-3812-4482-96e9-90dcaf41eef3	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:45:46.823272+00
9211bb1e-8f2b-4ecf-a130-120468322833	5c0b2c8d-b8ba-4008-9c56-c2027bc91a80	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:45:46.823272+00
b06ced91-28df-459f-b91c-fb6ed4109f74	b18af210-e8ed-4f17-9890-667f82a130b1	\N	\N	9	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:45:46.823272+00
eb6b176e-18df-49f2-a557-ae09b0ffd965	43b2de40-e694-476e-8aad-6e84cecd2657	\N	\N	20	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:45:46.823272+00
09693a00-fe5c-4669-b9a1-c22ed3e887cf	541a0d49-f825-41d8-93dd-390e331ef94e	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:51:15.791328+00
70ef5e23-1138-4a96-91b2-6619904c935b	c32a51e1-900a-4a59-a06d-7fd96a0648fd	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:51:15.791328+00
bde0b255-859a-4181-8150-97bc0f41f8bd	91ac8a4f-1198-4129-9018-eef8eec75e7b	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:51:15.791328+00
e6798385-83d8-4855-9536-a0141f496bb3	ed840437-d0fc-4e56-9e39-703771e1dbb4	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:51:15.791328+00
4c8d77a1-2e33-4eef-a630-bf49fa13ab3a	d01e778d-fe50-4751-acaf-acc4ba6796b2	\N	\N	18	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:55:26.82989+00
50d930d4-6ad5-404d-a5bf-957c6a23bcb3	f655cb55-32b5-4b69-be9a-16c284b55a14	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:55:26.82989+00
52468490-06f9-4e49-9cb0-2946c73cb77a	ae6d2722-5e0a-4fa4-b019-e5fab2624d3b	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:55:26.82989+00
f8f74d3d-4971-44a0-b970-845874574af1	de07bcde-6c9a-4b8c-a325-45f42e60500b	\N	\N	23	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:55:26.82989+00
6ab5108e-bba1-4579-b500-9c915d5d2e40	32ceb8f1-9fed-4733-acbd-080cbb94897b	\N	\N	20	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:59:10.866652+00
6fb64812-87c6-40c4-a8e6-a25d72dd2869	dad6b746-2940-4edc-b73c-b4c350523283	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:59:10.866652+00
7785b6b6-93e5-4bae-a90f-32a8640b81dc	3a87a72f-6966-4daa-8456-36cd27e4d632	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:59:10.866652+00
ad3e8f14-2582-430c-a499-13ce4cae5a81	275eba51-16b9-48cd-9b36-28143a7ad67d	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 03:59:10.866652+00
970aa4a1-64f7-414b-a98b-648a54a8fde3	bef0ac63-62ec-46c0-b46e-c87a6b1781a8	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:02:56.166181+00
a70c2432-8e96-42d1-adc9-a6f2b7410a03	7a057df0-c087-4ee4-b752-691a80beb5f3	\N	\N	20	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:02:56.166181+00
c8285fb1-d459-4ad0-974c-22af84b6a789	ebc58617-c117-4b7d-a216-80b16b808010	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:02:56.166181+00
e098fd32-a33d-4df2-939e-05837e786893	7cac4687-b94c-4d7c-8b75-365396402b68	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:02:56.166181+00
032b3dc0-24e1-481c-9ac9-65f28e6ad7ea	5c3aa5eb-e2ba-4fd5-a7c4-d0e61de66df6	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:13:45.807208+00
10f9849d-200a-4b19-8893-c8d6c6ac6084	798cf47f-6343-49ec-8736-5bc13353341b	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:13:45.807208+00
67cfb465-e1ce-4f92-8816-3897cc4496f3	01757591-afcf-44f3-b37d-b6176e27c421	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:13:45.807208+00
184bd237-170f-4176-8218-c9c009822d22	c69464b9-b6fa-4329-a9f1-194f908df35f	\N	\N	20	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:17:58.059214+00
2994db63-d2f2-4e87-b931-0100d9f402e6	cc7d8a10-f4d7-4eaa-becc-e8af6d7e2c43	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:17:58.059214+00
61a963f6-aedc-49eb-be72-385637314146	c4ae6bc9-7813-4e60-8dab-76f81a4c8b06	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:17:58.059214+00
c8dcb4c8-89a4-4802-8363-ef57981552f6	4028b07e-bc54-4ef0-99cf-c0a0014d8fa1	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:17:58.059214+00
1955daf7-77e7-4e17-872c-5f51ab00d620	4c28d272-5d60-4d45-a420-30c633d41877	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
1e460e45-da1c-4d1a-8abc-de1d73d7725e	b6da7623-1359-48cd-bef8-483e46816c02	\N	\N	12	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
4a4262d3-4e84-4025-babd-8c432aa36391	6fef876c-e68b-4f7c-9b1c-aa68a45fca15	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
6ca8feb4-4b0c-4840-8dd1-a1753aef8285	8fb9d345-7c67-458c-8b47-13eba9a43e22	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
bca0972f-0027-4adc-a7dd-25c4f3cad425	f10a1aa5-c0a9-4b6e-b0e7-3760911163f0	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
c02c69ed-0629-453e-8614-a400d8e232b0	0e7107ce-9245-402f-9ad5-808d2d7db476	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
c04a33d6-5463-425b-8096-c204cda94edc	5a80541f-82c0-4edb-97ee-a52b16a43c5f	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
e02f8283-9b53-4e18-b544-00625afd8b2b	3c411f52-a87c-4744-b98f-8d00de4d9ac4	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
e980e4fd-cad9-4726-89b3-adab22ae3b57	c3297ee4-b0bc-44fd-bbe8-0003a0984fdb	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:24:15.837572+00
61786af3-cdc2-495c-b838-b0b19c21df05	90b837f3-fa4e-4e3e-9e41-7f946043122e	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:29:10.5177+00
6963b7a5-4c6d-4f7c-a854-be36e9cdaef6	aed3a4b2-ae6d-4bba-8a36-7795efdc7c50	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:29:10.5177+00
a24f33cd-b105-4c0d-bd39-7a8414b475a5	b3b9b1cf-9f19-48cf-a34c-fa0f96ff2d1f	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:29:10.5177+00
f40b77f2-9d81-478b-a8d8-9f19752c9c4c	24e4f3c4-8af1-4f26-863a-be03bcc76ba0	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:29:10.5177+00
2730a534-a6db-4364-a731-edeb1e89af87	4a81f06e-3482-4a36-b29b-6f485f35b503	\N	\N	9	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:33:21.509693+00
6dcd5624-251f-484f-bca6-ee3678e9e251	8accbdcd-c1c4-4cbc-8ccf-8e6151108a82	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:33:21.509693+00
981344a5-e5bf-48cb-a397-6f0b24b47bdf	cd35ecc3-4da8-4d77-999a-201279687a35	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:33:21.509693+00
fd79024d-a075-4faf-bd7b-bc1bd26277a9	cec2852c-d26f-497e-811f-a7275fb05894	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:33:21.509693+00
05050050-8d4d-49ad-b5df-c373192a1966	521b4fc0-cc63-49a7-9e43-1ba0d128c1d5	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:38:05.042861+00
8c1ee2ab-d7e0-481a-9344-b99b4ba8f74b	2e1733a1-821e-4687-bfda-c169a9512584	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:38:05.042861+00
cfb0fedd-9b81-4b91-9fa0-a117d28d7abe	cf3577c5-a6a9-4527-acee-8fe6bc46a9bb	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:38:05.042861+00
d407c852-1096-48cd-83bb-35f7a646242a	069e6e27-f37a-4e30-b890-3a769d95e2d9	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:38:05.042861+00
541ff0e7-b685-4709-a230-63c57d6bbd57	3900c8d0-1ebc-4229-8f80-b6a2641adae1	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:41:10.79039+00
82722c83-48cb-4fc2-a2a0-b79abbc87c29	20bc4368-3130-46ea-8f97-dbdeaf7db265	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:41:10.79039+00
bd921f6b-281f-45a0-949f-81d95e87af56	06411016-4fd1-49bc-bc2a-2780c4a4438c	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:41:10.79039+00
fd6d096c-f465-4811-962d-77a565ef9509	6e836f88-d525-4788-94db-bec33f8025c7	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:41:10.79039+00
599302ad-9573-4586-942b-0c3e34cce8c9	76318e63-7f4d-49c6-a10d-127ed8373256	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:48:16.55423+00
8e6746cc-296f-45c4-ac8b-c77385e7c438	2825a6b7-d334-4df1-a6d5-93838999e6dd	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:48:16.55423+00
954e5ab5-ad0b-4baf-b572-e37d17e61efc	3bf7da09-fb82-41be-a069-3af16dea861d	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:48:16.55423+00
060ad846-3f6f-44c9-8583-db579b04baee	2487fee1-be03-45d0-8951-c41c146433c0	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:54:06.024597+00
7a443451-25c4-445c-ac57-093519fa4096	c936b980-7b1c-472f-b8c8-cf037ee04c73	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:54:06.024597+00
9edfcfdb-32b0-4bf5-a6f2-e9176ff71139	d72bd34d-2d07-45e0-b4bb-99801819a1f4	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:54:06.024597+00
c9b32bbb-b2be-497f-b134-9552cb681a94	9f087abb-e35f-4544-9c8e-d6efcd6542ab	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:54:06.024597+00
177268a1-188f-491d-8065-4b3996d1d2d1	955fa048-a041-4176-b793-10ad8793f042	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:44:18.551275+00
1a6a1154-d8a8-4434-a0db-0212554090c8	5da5e6b0-42b4-45f3-a6a2-dc2973550eb3	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:44:18.551275+00
209d9fb3-2cbc-45c1-a9aa-f624f5f6873e	442be38c-9f40-4f7c-867e-1e1271aad2c9	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:44:18.551275+00
5965da14-f70d-456b-ad25-22190e60c0f3	7c4c0949-5f3d-45c2-b7b9-f7c142582abf	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-11-11 04:44:18.551275+00
f35c5498-cb6b-4e80-9a26-842d75fb7f5a	8599e2d0-c2ed-463a-9c5e-11f10f47f719	\N	\N	5	nhap_hang	Tồn kho ban đầu khi thêm biến thể.	2026-11-13 02:06:31.864641+00
33006355-2f28-4d50-80a9-041471a40e68	a861890b-d444-4d69-b394-9275bf4cc364	2175cc97-1394-44fc-a583-3bbb53269e9b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH2026111302101452A2B6C90D	2026-11-13 02:10:14.939826+00
b6c99751-4e87-4c86-88b9-bcfb24e98de2	2ad90088-34a3-42df-9437-7e618039a794	2175cc97-1394-44fc-a583-3bbb53269e9b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH2026111302101452A2B6C90D	2026-11-13 02:10:14.939826+00
fb09a37f-765b-4b94-a04d-315fc6148192	75f2c653-3aaa-4489-82e0-a792c305e6ca	2175cc97-1394-44fc-a583-3bbb53269e9b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH2026111302101452A2B6C90D	2026-11-13 02:10:14.939826+00
3aa862aa-8c19-4fef-9366-6fdecd159e25	76318e63-7f4d-49c6-a10d-127ed8373256	64efb798-c882-43ac-abad-cec3314af928	d6bc85a0-9354-4011-ac8c-477ad7314059	-1	dat_hang	Đặt hàng DH20261120005931BB9F1834A8	2026-11-20 00:59:31.554645+00
c1c26544-ec47-4aef-81b6-a1c78fad9148	9f087abb-e35f-4544-9c8e-d6efcd6542ab	64efb798-c882-43ac-abad-cec3314af928	d6bc85a0-9354-4011-ac8c-477ad7314059	-1	dat_hang	Đặt hàng DH20261120005931BB9F1834A8	2026-11-20 00:59:31.554645+00
602ec939-d6c0-4273-a088-a23ef82e1796	76318e63-7f4d-49c6-a10d-127ed8373256	64efb798-c882-43ac-abad-cec3314af928	d6bc85a0-9354-4011-ac8c-477ad7314059	1	huy_don	Hoàn tồn kho do hủy đơn DH20261120005931BB9F1834A8. Sản phẩm: DKMV Caroline Dress - Tweed Be. SKU: vayhongngan11	2026-11-20 01:00:59.951698+00
71bbb903-3c1e-4cb9-bb59-0fae594f3a6e	9f087abb-e35f-4544-9c8e-d6efcd6542ab	64efb798-c882-43ac-abad-cec3314af928	d6bc85a0-9354-4011-ac8c-477ad7314059	1	huy_don	Hoàn tồn kho do hủy đơn DH20261120005931BB9F1834A8. Sản phẩm: Áo thun nam cổ tròn in logo xanh. SKU: thunam1	2026-11-20 01:00:59.951698+00
9455af16-0aed-441d-a4f5-63f1e435dc99	4b166f1b-1b3f-45ef-91d0-18c064c7290a	\N	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5	nhap_hang	Nhập kho thủ công.	2026-12-03 03:39:17.881713+00
b795eb6e-43a7-4890-b92e-dad8b7482877	9f087abb-e35f-4544-9c8e-d6efcd6542ab	3f546afe-db7e-4115-acd8-1be5d5382949	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH20261204052059961546175F	2026-12-04 05:20:59.938924+00
14bc82f0-ea99-4c6d-90da-56a217a5bd0d	3900c8d0-1ebc-4229-8f80-b6a2641adae1	473010d5-e953-42f6-b457-d949abe2ddea	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH20261204054357379AF07DF1	2026-12-04 05:43:57.032397+00
9abf5dbe-3a61-443c-b679-86c2ced2682c	7a057df0-c087-4ee4-b752-691a80beb5f3	41c30da0-2709-4cc6-90f7-43e2cba00a77	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH20261204054422844AB0CD99	2026-12-04 05:44:22.86043+00
e06cc412-b92a-4026-ab9a-e3046db61245	7a057df0-c087-4ee4-b752-691a80beb5f3	41c30da0-2709-4cc6-90f7-43e2cba00a77	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1	huy_don	Hoàn tồn kho do hủy đơn DH20261204054422844AB0CD99. Sản phẩm: Đầm đỏ dự tiệc dáng xòe cổ cutout. SKU: dam-do_no3	2026-12-04 05:45:27.24947+00
e46ac053-2fef-4747-80e3-99d9c409c4f6	8599e2d0-c2ed-463a-9c5e-11f10f47f719	d32b6753-3e6d-42f3-b24f-bdea634b3ed0	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH202612040549081034A73DE9	2026-12-04 05:49:08.441116+00
77f510c8-1d4f-4dd9-ac21-dff55a2e6c97	76318e63-7f4d-49c6-a10d-127ed8373256	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	8010b6d4-d599-40c5-a01d-a0f425109f83	-1	dat_hang	Đặt hàng DH2026120406292240E470E149	2026-12-04 06:29:22.287309+00
acefcdc0-1187-4fb9-b941-8e44c71c5d3c	6e836f88-d525-4788-94db-bec33f8025c7	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	8010b6d4-d599-40c5-a01d-a0f425109f83	-1	dat_hang	Đặt hàng DH2026120406292240E470E149	2026-12-04 06:29:22.287309+00
e0ba1aaf-6bce-4bec-83cc-665328f5a170	d72bd34d-2d07-45e0-b4bb-99801819a1f4	2715409c-2ad7-429d-9909-f0f0a9d8d655	aa0414eb-2052-4efc-bb9a-05833c6db52a	-1	dat_hang	Đặt hàng DH202612040630249BF529F26A	2026-12-04 06:30:24.344643+00
c1c2aab9-48fe-410c-a035-ee8af2b50add	955fa048-a041-4176-b793-10ad8793f042	bf6f08ae-8957-4299-a08b-810130583780	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	-10	dat_hang	Đặt hàng DH20261204071443D2710EA841	2026-12-04 07:14:43.859177+00
72cf6249-2195-4d16-b375-5d21125e3176	cf3577c5-a6a9-4527-acee-8fe6bc46a9bb	2612ac2c-e5cb-4339-9345-cde777fd8d9a	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	-10	dat_hang	Đặt hàng DH202612040716169CADF1A12D	2026-12-04 07:16:16.546335+00
b75b46c1-c8ca-4110-8dbf-569f33310104	8599e2d0-c2ed-463a-9c5e-11f10f47f719	2612ac2c-e5cb-4339-9345-cde777fd8d9a	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	-4	dat_hang	Đặt hàng DH202612040716169CADF1A12D	2026-12-04 07:16:16.546335+00
e60d0aff-9e23-4b21-a03a-dfaaf8c68886	8599e2d0-c2ed-463a-9c5e-11f10f47f719	2612ac2c-e5cb-4339-9345-cde777fd8d9a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4	huy_don	Hoàn tồn kho do hủy đơn DH202612040716169CADF1A12D. Sản phẩm: Áo thun nam cổ tròn in logo xanh. SKU: AT-Den	2026-12-04 07:32:50.263307+00
ed3c2a73-bac8-4638-b302-d69588100280	cf3577c5-a6a9-4527-acee-8fe6bc46a9bb	2612ac2c-e5cb-4339-9345-cde777fd8d9a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	10	huy_don	Hoàn tồn kho do hủy đơn DH202612040716169CADF1A12D. Sản phẩm: DKMV Autumn Dress. SKU: vaytrang1	2026-12-04 07:32:50.263307+00
105d625f-3b2d-4196-ad5a-d412257c244e	955fa048-a041-4176-b793-10ad8793f042	bf6f08ae-8957-4299-a08b-810130583780	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	10	huy_don	Hoàn tồn kho do hủy đơn DH20261204071443D2710EA841. Sản phẩm: DKMV Glinda Top. SKU: aohong31	2026-12-04 07:33:06.481739+00
f98cee4e-6d20-4681-9c72-a64895f4a0a5	2825a6b7-d334-4df1-a6d5-93838999e6dd	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	8010b6d4-d599-40c5-a01d-a0f425109f83	-10	dat_hang	Đặt hàng DH20261204074150A59434BD6B	2026-12-04 07:41:50.908153+00
cd509e35-7a19-49d8-af28-f2c2472e3ee0	76318e63-7f4d-49c6-a10d-127ed8373256	2e55fa66-abea-4ce5-8e2a-cd7ee543aaf1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-9	dat_hang	Đặt hàng DH2026120408114930668B75DB	2026-12-04 08:11:49.858242+00
32431df9-01c4-44d0-8207-89e166411cc5	3744d0b1-e870-48a3-a2e2-699917b68153	\N	\N	20	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-07 14:02:10.122016+00
8fe59166-787c-4d76-b34f-de07719f824c	44c3835f-22bc-47c1-939d-4d542c249951	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-07 15:09:48.52655+00
8c612b39-def3-4301-9126-2c709f3ee665	2d026840-2878-4e25-b1b0-db9f12a23b50	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-07 15:31:24.014387+00
2031e359-3327-49a2-a560-bb329eb82a8e	2d026840-2878-4e25-b1b0-db9f12a23b50	f115f11f-f7bb-49a5-a3a6-ed8ed6b988f4	bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	-1	dat_hang	Đặt hàng DH20261208105804D635A170F8	2026-12-08 10:58:04.616651+00
03114702-c38f-43d7-a34d-3a2519893259	b34495a2-d1ba-4b85-bf81-cec94da978e1	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 05:39:16.236514+00
ba5efcb8-734f-47e3-9782-4e89c8f555a1	81c55e41-4499-495f-afa3-d8f60a31cee0	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 05:41:40.939051+00
87de2a39-1e85-4cf9-a587-7117ea913014	e834fa26-cbc4-46c9-b4ea-0311ca5b9daf	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 05:46:38.303509+00
7ec1286f-35e1-44c8-a1dd-0b235d623985	f2f7613c-6e51-4959-a979-28b8930dcc74	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 05:51:47.717328+00
a472d931-65ff-4673-80c9-ff3457aa78c0	efed72bc-9004-4264-93ab-1b43b447d0f0	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 05:55:05.414278+00
63245862-80dd-4d77-b8b6-49c4ebdaac98	059d0f18-4a17-47cf-bfe0-f5a8727ca672	\N	\N	15	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 06:05:40.53916+00
4d917bb9-38c4-4572-b7cb-14ac2f3175ff	738f84dd-40dd-4fc1-996d-0e2c20b7d28a	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 06:09:46.814278+00
ee6cf439-64fb-4f4d-8a1d-d437bbed9c7c	27423414-3409-4c35-a05c-2b4688b22395	\N	\N	20	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 06:14:33.220663+00
f3fac12a-344d-49b5-becd-96aebc5e78e0	fe1b00d1-3e7c-4134-b4d4-aa2740b9ace6	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 06:17:22.824562+00
1a2097aa-5704-43cd-b412-6288356908d2	6d0c619e-991b-43da-ab84-cca64c3d82ea	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH2026120910430370C2E9F220	2026-12-09 10:43:03.516554+00
6a3f9d77-10b7-4ba0-b546-4e10ed16dcc7	f2f7613c-6e51-4959-a979-28b8930dcc74	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH2026120910430370C2E9F220	2026-12-09 10:43:03.516554+00
6d5af7c5-cd21-415b-9904-f3cc2e796217	44c3835f-22bc-47c1-939d-4d542c249951	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	-1	dat_hang	Đặt hàng DH2026120910430370C2E9F220	2026-12-09 10:43:03.516554+00
2f6b11ec-2729-4e4b-a03c-b7924cf3f6bb	1d7e89e8-3ac8-4c30-a68d-ab62a30cd23e	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 14:42:24.205815+00
b23bba39-a0db-4baa-9ab6-f85e0eff219b	22fe157c-fb0f-4692-a0b0-09bdfa436f97	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 14:42:24.205815+00
e9f4b15d-781c-4c29-b57d-fc3349ed4ce2	227bee81-dd74-409a-a3b1-07d54de0e397	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 14:42:24.205815+00
4f040b21-3429-48a8-8ece-468404ae3bd1	260abd78-41b7-4744-8f55-283d627fc570	\N	\N	15	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 14:48:30.323354+00
fb88ea89-9449-4453-a490-841d555470a1	848ac1be-1d2d-4ee1-af0c-5079ad0b7eb3	\N	\N	15	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 14:48:30.323354+00
53eca822-dc01-4df9-8f8e-a4ee2e6fb632	e013d0cf-63f4-438f-8d62-a4176946c8a6	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 14:53:01.105358+00
41d95dc5-0f28-4932-b177-c450af8c8370	4be546c0-0f61-4545-8dac-87326e3e6d2e	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-09 15:14:55.306482+00
80b04667-402d-4f30-8289-654d1ec19c9c	790ba823-8f55-48cf-b5a9-d00816c77085	\N	\N	10	nhap_hang	Tồn kho ban đầu khi tạo biến thể.	2026-12-10 13:04:23.356356+00
\.


--
-- TOC entry 4208 (class 0 OID 17989)
-- Dependencies: 395
-- Data for Name: lich_su_trang_thai_don_hang; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lich_su_trang_thai_don_hang (id, don_hang_id, trang_thai_cu, trang_thai_moi, nguoi_thuc_hien_id, ghi_chu, ngay_tao) FROM stdin;
0319258f-bf42-494b-baf2-997c799528d7	8db57ece-fc4d-40c8-b4bd-8253ce040848	\N	cho_xac_nhan	8010b6d4-d599-40c5-a01d-a0f425109f83	Khách hàng tạo đơn hàng.	2026-11-03 15:04:09.81491+00
bbf199c1-135f-48a4-988c-3cfa29de6230	8db57ece-fc4d-40c8-b4bd-8253ce040848	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Đã xác nhận đơn hàng.	2026-11-04 14:40:35.846061+00
7435e89f-0a40-4acb-b2b4-f701e7b1126a	8db57ece-fc4d-40c8-b4bd-8253ce040848	da_xac_nhan	dang_chuan_bi	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Đang chuẩn bị sản phẩm.	2026-11-04 14:41:55.26371+00
1cc12739-d864-490d-87da-a4aabd5a5646	8db57ece-fc4d-40c8-b4bd-8253ce040848	dang_chuan_bi	dang_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Đơn hàng đang được giao đến khách.	2026-11-04 14:43:30.531726+00
8ced3e4b-cd84-47ba-b5a7-92571b974ad5	8db57ece-fc4d-40c8-b4bd-8253ce040848	dang_giao	da_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách đã nhận hàng và thanh toán đủ tiền mặt.	2026-11-04 14:44:00.791644+00
1fb8840f-cc6e-4799-8196-f4ed574292e8	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-11-05 14:00:57.37535+00
1a90533f-10b7-403b-9055-d1ef88a3c9fe	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	\N	cho_xac_nhan	8010b6d4-d599-40c5-a01d-a0f425109f83	Khách hàng tạo đơn hàng.	2026-11-05 15:12:53.554102+00
cd71e3e1-c361-4710-879c-3a462e4427b4	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên cập nhật trạng thái đơn hàng.	2026-11-06 12:46:05.127524+00
e8d2ac4e-44f1-46b0-bb35-dde9e90d2b76	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	da_xac_nhan	dang_chuan_bi	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên cập nhật trạng thái đơn hàng.	2026-11-06 12:46:31.018552+00
a6ba7594-26fa-45df-8833-0c969416fbba	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	dang_chuan_bi	dang_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	đang giao	2026-11-06 12:47:18.675582+00
a8e80cb6-4ead-4f00-856c-cfc94bb00738	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	dang_giao	da_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	đã thanh toán	2026-11-06 12:47:36.304687+00
7a09c4d9-0a7e-43bc-a5b1-660231787276	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên cập nhật trạng thái đơn hàng.	2026-11-06 12:48:11.181329+00
05933735-c348-47de-8cc8-05f29e1a303e	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	da_xac_nhan	dang_chuan_bi	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên cập nhật trạng thái đơn hàng.	2026-11-06 12:48:14.131601+00
cab26344-5041-4bb5-8343-b3c9b9df0d58	bc7076fe-62dc-429f-a30d-45f35a234227	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-11-06 12:49:29.297574+00
bb80a2a0-581e-42c3-b89b-032bc9b5ea35	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	dang_chuan_bi	dang_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	đang giao	2026-11-06 17:34:14.602941+00
50817a75-bea5-4ad8-8a01-f3b0422e5c65	2175cc97-1394-44fc-a583-3bbb53269e9b	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-11-13 02:10:14.939826+00
9e903b18-9945-4cf1-a842-9966f88df608	2175cc97-1394-44fc-a583-3bbb53269e9b	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên cập nhật trạng thái đơn hàng.	2026-11-13 02:11:51.349233+00
e6f2e37c-9979-40f2-8a19-f9980c750828	64efb798-c882-43ac-abad-cec3314af928	\N	cho_xac_nhan	d6bc85a0-9354-4011-ac8c-477ad7314059	Khách hàng tạo đơn hàng.	2026-11-20 00:59:31.554645+00
9b39d1a6-8284-465b-b157-57f308de62a0	64efb798-c882-43ac-abad-cec3314af928	cho_xac_nhan	da_huy	d6bc85a0-9354-4011-ac8c-477ad7314059	Khách hàng hủy đơn. Lý do: iii	2026-11-20 01:00:59.951698+00
20228595-beb0-4875-92d2-88c6caabd135	bc7076fe-62dc-429f-a30d-45f35a234227	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên cập nhật trạng thái đơn hàng.	2026-12-03 03:44:44.881277+00
d59262f1-a8b3-415b-ac85-f0c8f8b08d75	3f546afe-db7e-4115-acd8-1be5d5382949	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-12-04 05:20:59.938924+00
71fbb822-80e9-449c-b9e7-331177379ac4	473010d5-e953-42f6-b457-d949abe2ddea	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-12-04 05:43:57.032397+00
3e54147a-7b7c-4bdb-9447-6d8388687316	41c30da0-2709-4cc6-90f7-43e2cba00a77	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-12-04 05:44:22.86043+00
d4a103de-7bb5-4945-bbb9-9f14ebe26088	41c30da0-2709-4cc6-90f7-43e2cba00a77	cho_xac_nhan	da_huy	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng hủy đơn. Lý do: lỗi thanh toán momo	2026-12-04 05:45:27.24947+00
7a5feec1-06f8-456f-b83c-cc1a5f348576	d32b6753-3e6d-42f3-b24f-bdea634b3ed0	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-12-04 05:49:08.441116+00
71223750-aebc-4965-abf1-68391bc5a549	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	\N	cho_xac_nhan	8010b6d4-d599-40c5-a01d-a0f425109f83	Khách hàng tạo đơn hàng.	2026-12-04 06:29:22.287309+00
91b5fba5-cd88-4f65-aceb-a73e43878def	2715409c-2ad7-429d-9909-f0f0a9d8d655	\N	cho_xac_nhan	aa0414eb-2052-4efc-bb9a-05833c6db52a	Khách hàng tạo đơn hàng.	2026-12-04 06:30:24.344643+00
c204195f-3abd-4c7f-a0c3-9634a9a7eb87	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên cập nhật trạng thái đơn hàng.	2026-12-04 06:31:01.822476+00
030a7a57-dd55-4012-997e-84971f3688db	2715409c-2ad7-429d-9909-f0f0a9d8d655	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ok	2026-12-04 06:47:18.253804+00
c873066a-2eee-4560-83bf-69597b80189c	bf6f08ae-8957-4299-a08b-810130583780	\N	cho_xac_nhan	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	Khách hàng tạo đơn hàng.	2026-12-04 07:14:43.859177+00
c4164b5a-3c2b-4d84-8854-c65dd22d5cf5	2612ac2c-e5cb-4339-9345-cde777fd8d9a	\N	cho_xac_nhan	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	Khách hàng tạo đơn hàng.	2026-12-04 07:16:16.546335+00
19d76840-1eb5-4609-b009-b32e27eaf1fa	2612ac2c-e5cb-4339-9345-cde777fd8d9a	cho_xac_nhan	da_huy	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên hủy đơn. Lý do: hủy	2026-12-04 07:32:50.263307+00
45da2e3e-3c6d-4f34-8939-ac1744adabb5	bf6f08ae-8957-4299-a08b-810130583780	cho_xac_nhan	da_huy	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Quản trị viên hủy đơn. Lý do: `abc	2026-12-04 07:33:06.481739+00
a85c625c-cbea-4b00-9ea3-39c2d575c57c	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	\N	cho_xac_nhan	8010b6d4-d599-40c5-a01d-a0f425109f83	Khách hàng tạo đơn hàng.	2026-12-04 07:41:50.908153+00
22951d6e-dc2c-4975-ade2-f69da4dea9ee	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ok	2026-12-04 07:43:11.718505+00
ce30aa86-ad0c-455a-b2ed-3741d097a638	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	da_xac_nhan	dang_chuan_bi	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	đang lấy hàng	2026-12-04 07:43:28.248521+00
64acd0ee-8834-49b4-99e1-a959c5fec982	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	dang_chuan_bi	dang_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	tới mỹ tho	2026-12-04 07:44:52.08954+00
b7afc015-8212-42ce-a298-c1aa44b4b13e	2e55fa66-abea-4ce5-8e2a-cd7ee543aaf1	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-12-04 08:11:49.858242+00
b2d73f0a-705d-4b8c-8338-4b68200dc975	f115f11f-f7bb-49a5-a3a6-ed8ed6b988f4	\N	cho_xac_nhan	bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	Khách hàng tạo đơn hàng.	2026-12-08 10:58:04.616651+00
720e6547-eb14-4b37-ac4b-04d00ce5eb7b	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	\N	cho_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Khách hàng tạo đơn hàng.	2026-12-09 10:43:03.516554+00
883cc96f-0a60-4c2d-8567-edf94f0f3935	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	cho_xac_nhan	da_xac_nhan	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Đang lên đơn	2026-12-09 14:11:08.008586+00
e0c31609-1952-4a00-bdc8-11e677879c65	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	da_xac_nhan	dang_chuan_bi	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Đang chuẩn bị đơn	2026-12-09 14:12:41.405134+00
e1a6b5f3-1631-48be-807c-e39503de3f0a	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	dang_chuan_bi	dang_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Đang trên đường giao	2026-12-09 14:15:25.328497+00
9435aef4-12ec-4b50-96d7-2889cdf0be57	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	dang_giao	da_giao	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	đã giao	2026-12-09 14:25:51.705965+00
\.


--
-- TOC entry 4203 (class 0 OID 17864)
-- Dependencies: 390
-- Data for Name: ma_giam_gia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ma_giam_gia (id, ma, ten, loai_giam_gia, gia_tri, don_hang_toi_thieu, tien_giam_toi_da, so_luot_su_dung_toi_da, so_luot_da_su_dung, moi_nguoi_su_dung_toi_da, bat_dau_luc, ket_thuc_luc, dang_hoat_dong, ngay_tao, ngay_cap_nhat) FROM stdin;
\.


--
-- TOC entry 4197 (class 0 OID 17725)
-- Dependencies: 384
-- Data for Name: mau_sac; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.mau_sac (id, ten, ma_hex, thu_tu_hien_thi, dang_hoat_dong) FROM stdin;
c226de22-9f57-4234-ad65-61fb3412d260	Đen	#000000	1	t
e1fa879c-5a35-4e55-9fa3-7296e77c01a3	Trắng	#FFFFFF	2	t
389e8a71-a352-463c-b5ce-8791a1e9337a	Xám	#808080	3	t
9ed677f0-6e2d-4b58-a174-49a25288cb3e	Đỏ	#FF0000	4	t
ceba73f6-a8af-4a49-99ba-2c99db2b14b4	Xanh navy	#000080	5	t
6c1d3a15-32d5-485a-8a80-b35e7353ee69	Be	#DCC7A1	6	t
8dcf36a3-99a5-410f-b49c-d67b8a623efb	Hồng	#FF69B4	7	t
0517bdc0-d0a9-419e-b757-6032ae231911	Xanh	#003366	8	t
8dbdeb66-fab5-44a4-95b8-e9ea1b9be4b7	Tím than	#3C005A	9	t
\.


--
-- TOC entry 4190 (class 0 OID 17617)
-- Dependencies: 377
-- Data for Name: nguoi_dung; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.nguoi_dung (id, ho_ten, email, mat_khau_hash, so_dien_thoai, email_da_xac_minh, dang_hoat_dong, ngay_tao, ngay_cap_nhat) FROM stdin;
5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	Trần Minh Sĩ	si023101039@tgu.edu.vn	AQAAAAIAAYagAAAAENbRhjwbyICG1LeYGSxBaF1SzGQr4LmaMbRRhatRuIrWZ9awvaTQfJ+zVVQAtEdWdA==	0378482794	f	t	2026-11-02 03:35:06.135697+00	2026-11-02 03:35:06.135697+00
8010b6d4-d599-40c5-a01d-a0f425109f83	Khách test 1	khachtest1@gmail.com	AQAAAAIAAYagAAAAEKWHg6TMh/mI4Xj1CdjrHMZVVnSuRpJDWYg4thVlLl5WXM92txBrHcV7vA5iAYL26w==	02938472849	f	t	2026-11-02 13:14:15.697182+00	2026-11-02 13:14:15.697182+00
1a62b00c-4e39-4d80-82d5-98161c17368c	Kha	mkha4366@gmail.com	AQAAAAIAAYagAAAAEKyBBc/PoNBXNW/1TTPeX1Bf0IstVUnK9MF/KSyumH/5TlBSmu1vlgXEO6dFH85yEw==	0826802859	f	t	2026-11-09 13:01:29.260077+00	2026-11-09 13:01:29.260077+00
d6bc85a0-9354-4011-ac8c-477ad7314059	hhhhh	khang10@gmail.com	AQAAAAIAAYagAAAAEBmFibsd9YkJQn2w7Y/Uh3WYyaHQvt1UFiReM5b3mwHFnJujUtOKawnokW8mEuxWAA==	01234567	f	t	2026-11-20 00:56:55.773201+00	2026-11-20 00:56:55.773201+00
2be6c284-4589-4d04-a2fb-6701c64c8a56	huyenem	huyenanh205643@gmail.com	AQAAAAIAAYagAAAAENRBAmJeMJROy6bVXzjf2robkhHrvQoM18MOEzmnjMg3P+6qpGeRqorsCsfLcS0ArA==	0787625678	f	t	2026-12-04 07:22:38.658886+00	2026-12-04 07:22:38.658886+00
7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	Bé Sĩ	nguyenvantruc2607@gmail.com	AQAAAAIAAYagAAAAEKA++d1jGWaQn6oBC/kgqPvppA4k5tvcv3HSOH04CZ+WMWkzD+bVMuoEZN6sSG56/Q==	+84777331314	f	t	2026-12-04 07:13:10.149425+00	2026-12-04 07:13:10.149425+00
aa0414eb-2052-4efc-bb9a-05833c6db52a	bé sĩ 1	khang123@gmail.com	AQAAAAIAAYagAAAAENarLbLVJelH+56MunfganRiFtS6dZoo4xW4vdaUOqG6yVdSLuTMlEOPJ3YGXmxuVg==	0912345678	f	t	2026-12-04 06:24:58.050744+00	2026-12-04 06:24:58.050744+00
bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	Khang	khangzz12323@gmail.com	AQAAAAIAAYagAAAAEAeukPb6CJi9nXfn3H8uLG94lXxMRqXxrspv7SB/MGAAAQVC00iYSoan/Jn2rPl+kA==	0387411477	f	t	2026-12-08 10:56:38.357464+00	2026-12-08 10:56:38.357464+00
\.


--
-- TOC entry 4191 (class 0 OID 17630)
-- Dependencies: 378
-- Data for Name: nguoi_dung_vai_tro; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.nguoi_dung_vai_tro (nguoi_dung_id, vai_tro_id, ngay_gan) FROM stdin;
5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-11-02 03:35:06.135697+00
5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	150d56ca-9242-4ef4-9d98-c0d565a3f8fc	2026-11-02 12:32:33.12764+00
8010b6d4-d599-40c5-a01d-a0f425109f83	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-11-02 13:14:15.697182+00
1a62b00c-4e39-4d80-82d5-98161c17368c	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-11-09 13:01:29.260077+00
d6bc85a0-9354-4011-ac8c-477ad7314059	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-11-20 00:56:55.773201+00
aa0414eb-2052-4efc-bb9a-05833c6db52a	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-12-04 06:24:58.050744+00
7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-12-04 07:13:10.149425+00
2be6c284-4589-4d04-a2fb-6701c64c8a56	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-12-04 07:22:38.658886+00
bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	07a9f8b0-dabc-45ea-b335-f7cebef15b1d	2026-12-08 10:56:38.357464+00
\.


--
-- TOC entry 4213 (class 0 OID 18112)
-- Dependencies: 400
-- Data for Name: nhat_ky_quan_tri; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.nhat_ky_quan_tri (id, nguoi_thuc_hien_id, hanh_dong, doi_tuong, doi_tuong_id, du_lieu_truoc, du_lieu_sau, dia_chi_ip, ngay_tao) FROM stdin;
\.


--
-- TOC entry 4192 (class 0 OID 17646)
-- Dependencies: 379
-- Data for Name: phien_dang_nhap; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.phien_dang_nhap (id, nguoi_dung_id, refresh_token_hash, thay_the_boi_hash, thiet_bi, dia_chi_ip, het_han_luc, da_thu_hoi_luc, ngay_tao) FROM stdin;
b6ef3417-3532-4317-b902-d788e3d405ed	8010b6d4-d599-40c5-a01d-a0f425109f83	C84C821FA61C2A14AA0FF0AC128EA04DC4625A5CFB871CC66126D05940D011CC	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 13:23:17.71121+00	\N	2026-11-02 13:23:17.71121+00
10f84c24-e4ce-43e7-bd8d-4d8222732920	8010b6d4-d599-40c5-a01d-a0f425109f83	8189F742AABE68D18CBCA48045C620B4C57CC3B67B7BF837F9FD95825D7BC5B3	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 13:47:37.56958+00	\N	2026-11-02 13:47:37.56958+00
0f71c69c-4bfb-4188-834e-dbebd0b4f3c6	8010b6d4-d599-40c5-a01d-a0f425109f83	0C559D4D318F9378CF5A045FED2C4209DC1F44E6090FD3A532E058EA6B774FAB	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 15:44:16.587212+00	\N	2026-11-02 15:44:16.587212+00
00d0a3ff-7970-416e-a247-1269bf881426	8010b6d4-d599-40c5-a01d-a0f425109f83	05324EAC5E0BC8ABD6FC70DF65D02DACE5BABD1B60C09EF5E41183D549A8416A	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 14:35:02.878986+00	\N	2026-11-03 14:35:02.878986+00
7d3af5c2-f135-417b-a488-1b17a5dbeffb	8010b6d4-d599-40c5-a01d-a0f425109f83	C4BC9D4F0B326A43A11CA91D0EEC9054A746A60EE01BFD5715A7BE7E783AC800	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 14:50:39.392853+00	\N	2026-11-03 14:50:39.392853+00
9b9c5ef6-395f-49fd-b76c-9695b30f5b8f	8010b6d4-d599-40c5-a01d-a0f425109f83	35455CF1B6BECE193C3FB38505C23CCE456512D47D5796A771DDC52209BAAB90	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 15:03:17.141664+00	\N	2026-11-03 15:03:17.141664+00
d5a3a4df-18e8-4f6a-b523-cc5cb0b668f4	8010b6d4-d599-40c5-a01d-a0f425109f83	32CBF092966D25455F6631317410D0977816DDC2E02D642D85C2779580499D5E	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 15:06:58.984893+00	\N	2026-11-03 15:06:58.984893+00
97fa1176-fd26-45db-a7c3-97755a7a04ee	8010b6d4-d599-40c5-a01d-a0f425109f83	2DA2D60F8B7A749AADB0AF4A84189CE18596E0683B1AC5D23807197658E3F518	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 15:22:09.359584+00	\N	2026-11-03 15:22:09.359584+00
455c6bf4-ff7a-4648-894c-68ec9fa8bd89	8010b6d4-d599-40c5-a01d-a0f425109f83	94EBF7A2D7F4714B87851C75CD6019E6BBEEB2F3E0D96264F2AAD2191F7B18BA	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-11 14:26:34.898296+00	\N	2026-11-04 14:26:34.898296+00
ac86752b-b4f0-471e-a0b3-2125a401c893	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	0A0ED550F831EE91D11671820EB7CE78E7FF6E720C2EFCA5B39D148205B3283C	ECE12B18583D0A465DB2782AE01469A185CBD131D8947B905259375CEF5A96CB	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 05:28:14.440824+00	2026-11-05 06:09:05.513476+00	2026-11-05 05:28:14.440824+00
bba467ae-51a2-43ec-bf91-8fb2dbd4081d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ECE12B18583D0A465DB2782AE01469A185CBD131D8947B905259375CEF5A96CB	C0DFFD83E8ECB7AAC6652E367F75E2D2F57EDE0289AD1F1BD359786461A2B513	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:09:05.513476+00	2026-11-05 06:09:27.822828+00	2026-11-05 06:09:05.513476+00
0e319d24-1104-4287-9893-88573b711ab3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C0DFFD83E8ECB7AAC6652E367F75E2D2F57EDE0289AD1F1BD359786461A2B513	C49C46EBACC6445982F2F8F527DADBA6574C1AEB869B8F7C847559263A71ADAD	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:09:27.822828+00	2026-11-05 06:09:46.65443+00	2026-11-05 06:09:27.822828+00
0ad01ee6-b89c-4a20-9e68-4f2710beb441	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C49C46EBACC6445982F2F8F527DADBA6574C1AEB869B8F7C847559263A71ADAD	4CEEC305C7F570C6CD89AECB57934B98C77AACAE2ED73FD4035C0F181C83011C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:09:46.65443+00	2026-11-05 06:09:47.621285+00	2026-11-05 06:09:46.65443+00
2294b666-5c5a-4839-9677-fe8a90f4beaa	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4CEEC305C7F570C6CD89AECB57934B98C77AACAE2ED73FD4035C0F181C83011C	3FD9A6C5E3775C441ABD465AE8CDB07AACA6CBAD955F72CAA79954AB5E0B5616	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:09:47.621285+00	2026-11-05 06:09:48.43812+00	2026-11-05 06:09:47.621285+00
47ae5dc9-1a6c-495f-a24e-63cf99425859	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E34D402F0A633EFE2BA7892E5ADAE8BEE58F8E8A97015AA54239C59B32AC717D	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 03:35:35.714441+00	2026-11-11 15:01:16.116908+00	2026-11-02 03:35:35.714441+00
071838ef-7b8b-4c36-8ce1-9c2c1c7eb102	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3FD9A6C5E3775C441ABD465AE8CDB07AACA6CBAD955F72CAA79954AB5E0B5616	B99A52F54FF390B300F99CA1DB32F37B0E578FF8317C796ED9A95F0163285C7C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:09:48.43812+00	2026-11-05 06:11:20.60351+00	2026-11-05 06:09:48.43812+00
f3dac00e-8089-463d-b9d2-1d83aa57cb0c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9779A66876826D728B9BC532869A84FF10B5129008C8F2F2122C247D9A4A0F11	2357D78FB157BB94D15F4A0BD881A75ABAED9B19DBC03CB6C864D94B48FA5664	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:12:03.455296+00	2026-11-05 06:12:30.987372+00	2026-11-05 06:12:03.455296+00
2e9b6a51-6bbd-42db-94f0-f3255fedc6ca	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2357D78FB157BB94D15F4A0BD881A75ABAED9B19DBC03CB6C864D94B48FA5664	1517C5F8B0F22BBACB461E2B698EFC5FFCA746170E8362AD9EEC3AFBEBB5CBE5	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:12:30.987372+00	2026-11-05 12:34:04.479377+00	2026-11-05 06:12:30.987372+00
bac2c5f0-a087-49ad-a8d2-d38434ee1698	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1517C5F8B0F22BBACB461E2B698EFC5FFCA746170E8362AD9EEC3AFBEBB5CBE5	2671269DDB87E5308E70484FB897E116BB3B842A7E53ECEAA3923B8A64FF63F2	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 12:34:04.479377+00	2026-11-05 13:13:30.255675+00	2026-11-05 12:34:04.479377+00
355145b8-15c0-440a-be92-495699d56175	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2671269DDB87E5308E70484FB897E116BB3B842A7E53ECEAA3923B8A64FF63F2	F87B250B3D5C198DD9BC02171E1182FF24C29DEAC0705E9B057865920EC4D782	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 13:13:30.255675+00	2026-11-05 13:54:43.785237+00	2026-11-05 13:13:30.255675+00
2fcdcec2-fc8b-4856-9d24-c9f1d54f8d8f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F87B250B3D5C198DD9BC02171E1182FF24C29DEAC0705E9B057865920EC4D782	F979E9D57BC2822F8FE7FC6CC314A1C580F1AE4AC6B1FAEE7A74DBD6A06C452A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 13:54:43.785237+00	2026-11-05 13:59:03.447867+00	2026-11-05 13:54:43.785237+00
3824a091-1586-4e81-9e07-490791d97a89	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F979E9D57BC2822F8FE7FC6CC314A1C580F1AE4AC6B1FAEE7A74DBD6A06C452A	9B5676D2B104B3B81937EF88FEF483DE7B87D40DBFB3BFEEB568B3B581ACD222	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 13:59:03.447867+00	2026-11-05 14:32:01.527603+00	2026-11-05 13:59:03.447867+00
5716ad92-9b18-4ad8-a4fd-fb8e99889561	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9B5676D2B104B3B81937EF88FEF483DE7B87D40DBFB3BFEEB568B3B581ACD222	75443A60D725A22E80301CDC7720DA6CCE8AE12FF35D985A394CE23162B7E2AB	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 14:32:01.527603+00	2026-11-05 14:32:50.140122+00	2026-11-05 14:32:01.527603+00
dea9e358-e5c5-4ebe-bbbe-cbd5cffd449a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	75443A60D725A22E80301CDC7720DA6CCE8AE12FF35D985A394CE23162B7E2AB	6D7D604E1C0EDE1E2C23181B7F67407180FDA859E527F7D23F426E2D3E317059	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 14:32:50.140122+00	2026-11-05 15:05:15.311597+00	2026-11-05 14:32:50.140122+00
8d13fa19-b349-4479-aece-cb6442ab7de0	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6D7D604E1C0EDE1E2C23181B7F67407180FDA859E527F7D23F426E2D3E317059	A33258AEE79ACAB0DC42E4FE2568ECAFBC50033609F369E9D07531031662458C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:05:15.311597+00	2026-11-05 15:05:51.293621+00	2026-11-05 15:05:15.311597+00
81bf2310-a407-40c1-9a37-0e48be5b394d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	A33258AEE79ACAB0DC42E4FE2568ECAFBC50033609F369E9D07531031662458C	0D7AE7772808B2DB9E89C8DDC9C57ECFA16842713A5F0EB3C1E7676860392E01	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:05:51.293621+00	2026-11-05 15:06:30.018536+00	2026-11-05 15:05:51.293621+00
9949e762-a63e-4332-8322-2414d23a34f6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	0D7AE7772808B2DB9E89C8DDC9C57ECFA16842713A5F0EB3C1E7676860392E01	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:06:30.018536+00	2026-11-05 15:06:31.388606+00	2026-11-05 15:06:30.018536+00
246fde65-e4e8-46a6-869d-375d2e5a06b4	8010b6d4-d599-40c5-a01d-a0f425109f83	EF7E09427FBC0827EB200A7BAC907A94565158787E2B19072C3AA3F641ED4C96	D6B02C5DEC457BAB2C81A3D6DE9CDF053DDF1B4D389FA189587D014E311AE286	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:08:01.694881+00	2026-11-05 15:08:13.838122+00	2026-11-05 15:08:01.694881+00
9a96ab1d-1703-4915-a410-0a0b6325429a	8010b6d4-d599-40c5-a01d-a0f425109f83	D6B02C5DEC457BAB2C81A3D6DE9CDF053DDF1B4D389FA189587D014E311AE286	B7D3B23CA703647B253306516B9C2CB53995A0FE8DFEB8DED9ACF824863503CC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:08:13.838122+00	2026-11-05 15:13:22.33435+00	2026-11-05 15:08:13.838122+00
c78a1d4a-b870-49c2-abe6-f11219e1a392	8010b6d4-d599-40c5-a01d-a0f425109f83	B7D3B23CA703647B253306516B9C2CB53995A0FE8DFEB8DED9ACF824863503CC	1E830A0AFF7BF5BDF4356B81234B8D7238AC5CB69664E96B7CD75460E39FE099	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:13:22.33435+00	2026-11-05 15:13:24.07775+00	2026-11-05 15:13:22.33435+00
3c58d80e-1af5-4b19-ae44-e335e4f20458	8010b6d4-d599-40c5-a01d-a0f425109f83	1E830A0AFF7BF5BDF4356B81234B8D7238AC5CB69664E96B7CD75460E39FE099	8BDD10F624FC4E6C269BDEBBC6DF70274EB57B8EBE2DD5F607E652D70298BC0D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:13:24.07775+00	2026-11-05 15:13:40.42388+00	2026-11-05 15:13:24.07775+00
534494e6-ac27-46cf-a579-71f29267e47f	8010b6d4-d599-40c5-a01d-a0f425109f83	8BDD10F624FC4E6C269BDEBBC6DF70274EB57B8EBE2DD5F607E652D70298BC0D	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:13:40.42388+00	\N	2026-11-05 15:13:40.42388+00
0df062e1-a47e-448e-b29e-3ce8424ad06e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D593E4B1D58E3A1E4EEF28FB43E1F2AC1C1C6E33CC5C290726BF95EF2136960D	441E44FD40DC756EAF2EB794459D583E8118F3D37735A65DFDE6273EB0397C89	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:14:01.354575+00	2026-11-05 15:14:06.426786+00	2026-11-05 15:14:01.354575+00
657be5cd-50b2-45f4-a5a2-8e04167cf4d1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	441E44FD40DC756EAF2EB794459D583E8118F3D37735A65DFDE6273EB0397C89	C4492C4303408C85CF17002017A9CD1A25B8317F78BFF1BF9C9A16895FAF541E	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 15:14:06.426786+00	2026-11-06 06:46:24.380914+00	2026-11-05 15:14:06.426786+00
efd6d938-a1da-439b-9b3f-495f63b56aff	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C4492C4303408C85CF17002017A9CD1A25B8317F78BFF1BF9C9A16895FAF541E	D65F66B3F252C94D9BF8A85CE563865125310FCBD8E09AC68D982066FB2BBE44	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 06:46:24.380914+00	2026-11-06 06:46:43.569519+00	2026-11-06 06:46:24.380914+00
f92f16af-c30e-42e9-9f16-857e45f6ad6d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D65F66B3F252C94D9BF8A85CE563865125310FCBD8E09AC68D982066FB2BBE44	F9C7841B68352C1024C0618E4603942A5BD50026C956027191865C76B619B44F	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 06:46:43.569519+00	2026-11-06 06:46:51.457976+00	2026-11-06 06:46:43.569519+00
04b13cca-56a5-4c73-95ef-e6206ac880f1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B99A52F54FF390B300F99CA1DB32F37B0E578FF8317C796ED9A95F0163285C7C	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-12 06:11:20.60351+00	2026-11-11 15:01:16.116908+00	2026-11-05 06:11:20.60351+00
cbb542ab-0c84-4db9-9983-e3c170214230	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F9C7841B68352C1024C0618E4603942A5BD50026C956027191865C76B619B44F	E909315AA7FB8042775D1B4B46A2DC0CF328BD0F627206E243DAA6C7F277DCFB	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 06:46:51.457976+00	2026-11-06 06:49:34.827481+00	2026-11-06 06:46:51.457976+00
024be8b7-d32b-4bcc-afa4-942690b09736	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E909315AA7FB8042775D1B4B46A2DC0CF328BD0F627206E243DAA6C7F277DCFB	601F476E240D6D5C46BC12FBC7655510225E104B769F663F4BEA4A18C3738415	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 06:49:34.827481+00	2026-11-06 07:23:31.189479+00	2026-11-06 06:49:34.827481+00
db4271e5-7735-4ad8-a8c0-c3dac4353af4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	601F476E240D6D5C46BC12FBC7655510225E104B769F663F4BEA4A18C3738415	1A1E617A3DABADAEEEE9ABEC7F0A9DE95307948630F47A548204697C4B74D2D1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 07:23:31.189479+00	2026-11-06 08:39:34.080539+00	2026-11-06 07:23:31.189479+00
59d26857-6efd-4e7d-ba8f-cdd156e47ac2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1A1E617A3DABADAEEEE9ABEC7F0A9DE95307948630F47A548204697C4B74D2D1	9F5C69C3798E480979360FEFC1C47826385AF3D0952D6318E6B9E47E420E2CEA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:39:34.080539+00	2026-11-06 08:39:43.427468+00	2026-11-06 08:39:34.080539+00
648a2655-7668-4f12-981e-b50ebd047648	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9F5C69C3798E480979360FEFC1C47826385AF3D0952D6318E6B9E47E420E2CEA	7D8152D463FEF96539C980AA20F724DECB9E5062368739F9E652A27A51E1BFE8	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:39:43.427468+00	2026-11-06 08:39:48.941404+00	2026-11-06 08:39:43.427468+00
8417b382-2cde-43d0-a83f-ffd9455ea867	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7D8152D463FEF96539C980AA20F724DECB9E5062368739F9E652A27A51E1BFE8	688C84C2DC9DE4F6D5A95CB22C898A35A6E65117445267367987653A56D65C4D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:39:48.941404+00	2026-11-06 08:47:52.734314+00	2026-11-06 08:39:48.941404+00
a800df38-e49f-4f74-9986-d6974725d6fd	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	688C84C2DC9DE4F6D5A95CB22C898A35A6E65117445267367987653A56D65C4D	7D050A48E78D0A2E572D6CCE5F16E987A5EA9689E21C3A4CFCA7EF1988A0B423	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:47:52.734314+00	2026-11-06 08:50:51.366297+00	2026-11-06 08:47:52.734314+00
2b150a68-519a-4c8c-9b18-0d55a276149b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7D050A48E78D0A2E572D6CCE5F16E987A5EA9689E21C3A4CFCA7EF1988A0B423	291568DCDD1702A7EBF40AB23548F13BAC17DFB66F84E9EF334C337DD93FC811	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:50:51.366297+00	2026-11-06 08:51:21.78971+00	2026-11-06 08:50:51.366297+00
076bad8e-03cd-429f-913e-6c23bdb021ee	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	291568DCDD1702A7EBF40AB23548F13BAC17DFB66F84E9EF334C337DD93FC811	9C5B88B14FF0C1EA36B085AF82702F389F5FB99696D1A928FF08E3A75BDB9B21	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:51:21.78971+00	2026-11-06 08:54:03.320141+00	2026-11-06 08:51:21.78971+00
c06a5f1f-63d0-47d6-ad86-82e1c91b882a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9C5B88B14FF0C1EA36B085AF82702F389F5FB99696D1A928FF08E3A75BDB9B21	64035A89B222AE4F6C88DF0287ACE4FCBC343C833C24065FA3AB1A63F64FAF88	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:54:03.320141+00	2026-11-06 08:57:14.567508+00	2026-11-06 08:54:03.320141+00
33f7b64e-65c1-497c-9c72-1b657f16ba87	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	64035A89B222AE4F6C88DF0287ACE4FCBC343C833C24065FA3AB1A63F64FAF88	D764E6F77FF911E89828CBD73C542347C2B576A93D765C842528508F9CB92F78	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:57:14.567508+00	2026-11-06 08:57:19.656699+00	2026-11-06 08:57:14.567508+00
c142175e-ba4c-42c6-ba29-880c3122c637	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D764E6F77FF911E89828CBD73C542347C2B576A93D765C842528508F9CB92F78	8D7A00935FBBD0899C0AA07CD9372AAFDFE218FBDFEC25FE8EEC8EED3D5F3ACA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:57:19.656699+00	2026-11-06 08:57:25.615632+00	2026-11-06 08:57:19.656699+00
01863738-77f0-43a3-bd32-2a2cda754aef	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8D7A00935FBBD0899C0AA07CD9372AAFDFE218FBDFEC25FE8EEC8EED3D5F3ACA	029E6466688168F41EC8E713C91306B22A5C19B557FE2907233E9A2C00959F46	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 08:57:25.615632+00	2026-11-06 09:02:37.069122+00	2026-11-06 08:57:25.615632+00
3d8ee9f0-61dc-441c-9d8e-507ca95a3ec4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	029E6466688168F41EC8E713C91306B22A5C19B557FE2907233E9A2C00959F46	6E792E6C274F436AEB96F0C3C3C707BD4C5770D0037B62365EC5D3DF028AE805	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 09:02:37.069122+00	2026-11-06 09:05:04.270131+00	2026-11-06 09:02:37.069122+00
91ab63d9-25a0-4b57-bf35-3e68d8d2f045	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6E792E6C274F436AEB96F0C3C3C707BD4C5770D0037B62365EC5D3DF028AE805	3F52431E0136923ACE16396666CACA787A96C5DC40C2B54997BB32EBAB43121D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 09:05:04.270131+00	2026-11-06 09:05:09.901038+00	2026-11-06 09:05:04.270131+00
5bb54656-c499-49e2-8042-1767508173c3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3F52431E0136923ACE16396666CACA787A96C5DC40C2B54997BB32EBAB43121D	DCCFC8C13A1E37938877E415033DE66216E5B390DD2A2B67E3E90A3E73A3358A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 09:05:09.901038+00	2026-11-06 09:05:24.473164+00	2026-11-06 09:05:09.901038+00
75ba6804-b013-40ef-b608-b2aa578fe61c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DCCFC8C13A1E37938877E415033DE66216E5B390DD2A2B67E3E90A3E73A3358A	C38B385857BABA4A1E7EBDFE28FC19AD9F026D225C2C4BA82CE7A06FDAB471AD	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 09:05:24.473164+00	2026-11-06 09:05:53.041875+00	2026-11-06 09:05:24.473164+00
3dc3479a-e8f6-40c5-a834-85742244188c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C38B385857BABA4A1E7EBDFE28FC19AD9F026D225C2C4BA82CE7A06FDAB471AD	2FA127BC22D98C8A245883FC6FFE4BFC7DC5BC3C6D9A9C63AFB3E4E4B78E4C92	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 09:05:53.041875+00	2026-11-06 09:05:57.905887+00	2026-11-06 09:05:53.041875+00
3abb43f7-61dc-451c-9c83-6618e26ac82c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2FA127BC22D98C8A245883FC6FFE4BFC7DC5BC3C6D9A9C63AFB3E4E4B78E4C92	954F9F507F1C326492E06B3E024919B4BC9578373042588AB7B513405CEDC4AD	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 09:05:57.905887+00	2026-11-06 11:55:36.751117+00	2026-11-06 09:05:57.905887+00
296ca2b6-eb26-4d51-8e7d-fd81890dba6d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	954F9F507F1C326492E06B3E024919B4BC9578373042588AB7B513405CEDC4AD	65F4FFC5C616924D01CA4AAB238A69F50E60A7232048DAB4328BCA6464F5A1E0	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 11:55:36.751117+00	2026-11-06 11:56:01.983044+00	2026-11-06 11:55:36.751117+00
963a9491-ba0d-4958-8fb5-c1fd8c1e3277	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	65F4FFC5C616924D01CA4AAB238A69F50E60A7232048DAB4328BCA6464F5A1E0	3FE7F53167B4A22153887D3DB98F1E54BDFBC4F67582D7591104E06640E4A222	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 11:56:01.983044+00	2026-11-06 11:58:54.276962+00	2026-11-06 11:56:01.983044+00
318f8c6f-2387-476d-ada3-963afaf70745	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3FE7F53167B4A22153887D3DB98F1E54BDFBC4F67582D7591104E06640E4A222	EC073DC124B9B9F88A97208B5EF212D2380A3C3061ECF5B72852E3F4609ED2D9	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 11:58:54.276962+00	2026-11-06 12:00:32.646874+00	2026-11-06 11:58:54.276962+00
e6340603-f68c-4027-8c98-6209d5aaf633	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	EC073DC124B9B9F88A97208B5EF212D2380A3C3061ECF5B72852E3F4609ED2D9	2154DF61A339005C5AA2C9B9BE6C8D69365EEEE75E0691B2A680E6D802581593	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:00:32.646874+00	2026-11-06 12:04:09.940443+00	2026-11-06 12:00:32.646874+00
7e9f211e-f14f-452d-9f7b-97528a8f48b4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2154DF61A339005C5AA2C9B9BE6C8D69365EEEE75E0691B2A680E6D802581593	7D2C2781EFEDD1B60EC12805787D80E641C4631BFFFD53E34C1285DF9A9FD63A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:04:09.940443+00	2026-11-06 12:06:45.898198+00	2026-11-06 12:04:09.940443+00
96cf3c7d-0943-403e-9f9d-a6bae5e5e752	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7D2C2781EFEDD1B60EC12805787D80E641C4631BFFFD53E34C1285DF9A9FD63A	23D69F1ADD248169C235FFFD014DCF7059EC42464B10A6794B0327E118A32D02	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:06:45.898198+00	2026-11-06 12:06:53.227459+00	2026-11-06 12:06:45.898198+00
9a5892c3-0582-42db-9a50-802e73856e7b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	23D69F1ADD248169C235FFFD014DCF7059EC42464B10A6794B0327E118A32D02	00068715CF6D2AFDAD96488C9A8F6F141A51B5C91BF9445F654F9D2D8FC60B52	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:06:53.227459+00	2026-11-06 12:07:10.89992+00	2026-11-06 12:06:53.227459+00
80795ed3-92ab-422a-b188-c9de96776317	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	00068715CF6D2AFDAD96488C9A8F6F141A51B5C91BF9445F654F9D2D8FC60B52	C20DA1BBCB5D73E7E2413C21CCAE6EF868F050F44A5D5D9D1F485D45A0BEFC03	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:07:10.89992+00	2026-11-06 12:13:56.314465+00	2026-11-06 12:07:10.89992+00
0c0b287f-6d4f-4aa8-9b1d-ec42f57b9d69	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C20DA1BBCB5D73E7E2413C21CCAE6EF868F050F44A5D5D9D1F485D45A0BEFC03	8C76170179983E8EE507C259FFCB801F287D78107509BBEA601AAE3743DABE9B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:13:56.314465+00	2026-11-06 12:39:02.44273+00	2026-11-06 12:13:56.314465+00
88ad66d1-d595-4cef-b919-8cf5ffc04c72	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8C76170179983E8EE507C259FFCB801F287D78107509BBEA601AAE3743DABE9B	8B9B768EDDD7BE8B8F5A0821987B6ABB30F9464A4517F720B67F8CD36AAA7335	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:39:02.44273+00	2026-11-06 12:45:47.514707+00	2026-11-06 12:39:02.44273+00
9e6d633f-6c3c-4a72-a881-38d739e3e9a0	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8B9B768EDDD7BE8B8F5A0821987B6ABB30F9464A4517F720B67F8CD36AAA7335	B7970BDC36AD863242D16508916E77F7D955419DE1988E8E4AAED16A503C8737	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:45:47.514707+00	2026-11-06 12:49:14.18611+00	2026-11-06 12:45:47.514707+00
78080c41-1af6-42f0-a178-ef235d650faa	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B7970BDC36AD863242D16508916E77F7D955419DE1988E8E4AAED16A503C8737	08CA96B959C80030D18B2B96A6016864DA2734ABA5D7A0FC9BBF4D44C580E973	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:49:14.18611+00	2026-11-06 12:49:35.432363+00	2026-11-06 12:49:14.18611+00
ff7a9d2b-2ddf-4e5a-8f99-44540ef9258a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	52F05536903AD2FCCBC2EB9C980448CAE9DDF572A02CC860D167880209B5A978	17E54F8CE2E12D404AF55A1881A6321DB89BF24B2258A495C3586278C672658E	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 13:52:06.238608+00	2026-11-06 13:52:27.361028+00	2026-11-06 13:52:06.238608+00
f2961eec-72b9-4344-a773-ee8a32fda5ed	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F134D2E5AD9C7E021B15043D1332FAD7E2950AAB47902E97C5E60986E3AFE0F8	092F6BF75DB7C63401EEDA7C503C33AC5B623A183D9A566A5BEED84DB1A90E88	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 13:52:40.737342+00	2026-11-06 13:52:54.930881+00	2026-11-06 13:52:40.737342+00
2dc20a8f-aa1b-4315-b2a2-41e27b85bf9c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	17E54F8CE2E12D404AF55A1881A6321DB89BF24B2258A495C3586278C672658E	361C4368A34944649977634B8084B70F6A0B872E3159752B18773F7DA715CF80	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 13:52:27.361028+00	2026-11-06 13:53:15.4576+00	2026-11-06 13:52:27.361028+00
b92eb46d-c253-4347-b4fc-90078f2e442f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	361C4368A34944649977634B8084B70F6A0B872E3159752B18773F7DA715CF80	5C4E52E38C8AD9DF354A54FB9877BB02F852EAD3B9B9F6266AB3E86AF7B421B0	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 13:53:15.4576+00	2026-11-06 15:26:43.052861+00	2026-11-06 13:53:15.4576+00
70fe61bf-17e6-4e23-8851-5b753d1d88d3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5C4E52E38C8AD9DF354A54FB9877BB02F852EAD3B9B9F6266AB3E86AF7B421B0	4BA8E1D71A0F5DDC4C9E9E2982F8134804B47BFA36521988525629CCF93C351E	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 15:26:43.052861+00	2026-11-06 15:27:32.874057+00	2026-11-06 15:26:43.052861+00
2d98a72d-6fac-4678-931a-b7e0695b9a5d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4BA8E1D71A0F5DDC4C9E9E2982F8134804B47BFA36521988525629CCF93C351E	B94C3AB5CB0C9D4DF98BE0740B18803BF58E99C8ED87893D64826382C795C35C	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 15:27:32.874057+00	2026-11-06 17:30:50.732722+00	2026-11-06 15:27:32.874057+00
c2dec84d-6d82-4f59-8e22-d22c9cb90118	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B94C3AB5CB0C9D4DF98BE0740B18803BF58E99C8ED87893D64826382C795C35C	48F36B5FBD84046461D12CC79A963463481810A8A26F966DFB99BBD95C4D048A	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 17:30:50.732722+00	2026-11-06 17:32:07.495384+00	2026-11-06 17:30:50.732722+00
8474cbef-7139-493d-99bc-28ca40795a3b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	48F36B5FBD84046461D12CC79A963463481810A8A26F966DFB99BBD95C4D048A	414CB5787A31E49AAAA96F71252DF2FBC50281B78E46F00F99D526B2255AC4ED	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 17:32:07.495384+00	2026-11-06 22:49:41.358018+00	2026-11-06 17:32:07.495384+00
3e448ee4-1cbc-48d6-bf3f-8123fe63cc21	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	414CB5787A31E49AAAA96F71252DF2FBC50281B78E46F00F99D526B2255AC4ED	B386046FB0B38750ADD4FE48F951A410204ECD470BBB55AAAAC1D48B772F0EE6	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-13 22:49:41.358018+00	2026-11-07 03:03:55.413129+00	2026-11-06 22:49:41.358018+00
b57dd513-bbce-4cfd-b547-30ccd702d8bb	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B386046FB0B38750ADD4FE48F951A410204ECD470BBB55AAAAC1D48B772F0EE6	F941256936C0E10D1DD4343ABDC2FF84AA82624B706D91327E861537F89B3287	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-14 03:03:55.413129+00	2026-11-07 03:04:48.117911+00	2026-11-07 03:03:55.413129+00
2cd214c4-7cac-4c8d-a0fb-b1638153e6d5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	08CA96B959C80030D18B2B96A6016864DA2734ABA5D7A0FC9BBF4D44C580E973	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 12:49:35.432363+00	2026-11-11 15:01:16.116908+00	2026-11-06 12:49:35.432363+00
c46a7094-7769-4dff-9191-c02dd5795a4d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F941256936C0E10D1DD4343ABDC2FF84AA82624B706D91327E861537F89B3287	848B2506639588F18A9352A3150E6E817E5CE24B15850EB69CBF086276824717	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-14 03:04:48.117911+00	2026-11-07 10:52:26.006009+00	2026-11-07 03:04:48.117911+00
1499b31d-0b1c-4f2e-9686-7b85d4e85bb2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	848B2506639588F18A9352A3150E6E817E5CE24B15850EB69CBF086276824717	24A0A275B34C5BEE2DA5B350AAF4FC34D39842EFE42356814AC2CB20DA265A8B	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-14 10:52:26.006009+00	2026-11-07 12:50:06.797853+00	2026-11-07 10:52:26.006009+00
8ebc470b-88ea-4129-ba94-101f44e8c0c6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B2F8CC1BD65B4F1C6BC0BB17E6AB66DDD737C332E6A8E003BED30A38D6AF80D9	FABA2979FDA4267224EA6CD0CFEB77390A59B2F4B66A679A045F1288ABBF1ECE	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-15 06:07:56.143276+00	2026-11-08 06:13:16.826431+00	2026-11-08 06:07:56.143276+00
a8821610-48df-4441-bb72-a4031c211a94	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FABA2979FDA4267224EA6CD0CFEB77390A59B2F4B66A679A045F1288ABBF1ECE	29B975B65323D2655D6249E9902B55ADEBC6EA6413ED42F7EF4A4B3C9BF71377	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-15 06:13:16.826431+00	2026-11-08 06:30:34.422796+00	2026-11-08 06:13:16.826431+00
72c48471-4dce-4b11-b50a-7fd1c81bd347	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	29B975B65323D2655D6249E9902B55ADEBC6EA6413ED42F7EF4A4B3C9BF71377	AE756B63681B05BCA2D2163006FAD4463DD801EC7212D724A61CA215E2A11115	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-15 06:30:34.422796+00	2026-11-08 06:32:53.965068+00	2026-11-08 06:30:34.422796+00
4dbf560a-2ab9-4129-b6ff-7d123c29ddbd	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	AE756B63681B05BCA2D2163006FAD4463DD801EC7212D724A61CA215E2A11115	359E138BA39D7E06AC2C26839EB2957940C880CC42BA760F870B403C81FA6BBC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-15 06:32:53.965068+00	2026-11-08 06:33:27.278054+00	2026-11-08 06:32:53.965068+00
94fc16fc-7e5c-4b37-9102-cca3ad82d5ed	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	359E138BA39D7E06AC2C26839EB2957940C880CC42BA760F870B403C81FA6BBC	84B2E2CABB0076D259FA05D1B6E29EC1E1F52D37BAE84490177A1E02F64DD0B6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-15 06:33:27.278054+00	2026-11-08 06:37:46.450629+00	2026-11-08 06:33:27.278054+00
eefe33bb-a93a-40cb-883c-4d4640bc3aee	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	24A0A275B34C5BEE2DA5B350AAF4FC34D39842EFE42356814AC2CB20DA265A8B	6130C852552715AE999CF71FC40A4B1598489075826D57A99FD05578B708A1C7	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-14 12:50:06.797853+00	2026-11-08 07:42:59.354224+00	2026-11-07 12:50:06.797853+00
5c01fa0e-e37a-4101-a60b-47cd8a36d1c8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6130C852552715AE999CF71FC40A4B1598489075826D57A99FD05578B708A1C7	41E9CB29595506D5AE4B85C97EB7EC55FE245DAE76CB31565A8161098FAD6A9A	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 07:42:59.354224+00	2026-11-08 07:43:25.477047+00	2026-11-08 07:42:59.354224+00
090c95da-ffa8-4901-8b78-b358606b746e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	41E9CB29595506D5AE4B85C97EB7EC55FE245DAE76CB31565A8161098FAD6A9A	B1FE3583799B939B1D26F88B07B4EA5945CFA0E27AF00DC4D5ABE0D6A5C0F5DF	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 07:43:25.477047+00	2026-11-08 07:43:39.015064+00	2026-11-08 07:43:25.477047+00
d140c577-13da-49f3-aa79-508338b5b821	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B1FE3583799B939B1D26F88B07B4EA5945CFA0E27AF00DC4D5ABE0D6A5C0F5DF	18B9CE7E0F8F0338D17084494433446152C4280078DEAB45F462057A3236B03A	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 07:43:39.015064+00	2026-11-08 11:12:54.567883+00	2026-11-08 07:43:39.015064+00
a700f9e1-1a49-4d96-8288-f801f278fa34	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	18B9CE7E0F8F0338D17084494433446152C4280078DEAB45F462057A3236B03A	9F352B802E95916213C2F25694C2A56AF6B32070EDE8F827FD3539EF6787D9C2	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 11:12:54.567883+00	2026-11-08 11:13:01.692491+00	2026-11-08 11:12:54.567883+00
11a83179-d3e9-425c-89a5-1d99f60788f3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9F352B802E95916213C2F25694C2A56AF6B32070EDE8F827FD3539EF6787D9C2	C419D71266E26716708A684437CCAE0FF6E2820B768288FD0EEA3FD9D339285C	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 11:13:01.692491+00	2026-11-08 11:13:10.469976+00	2026-11-08 11:13:01.692491+00
1cd209f0-f477-41d8-9657-2dc8ca954e84	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C419D71266E26716708A684437CCAE0FF6E2820B768288FD0EEA3FD9D339285C	6A54D0C6721DB3C0DDEB9F795AB2233861FFB05FF76D036F39799DEE73B810E6	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 11:13:10.469976+00	2026-11-08 11:14:17.074256+00	2026-11-08 11:13:10.469976+00
cfce390a-239e-4d3b-845a-684893f2f1d7	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6A54D0C6721DB3C0DDEB9F795AB2233861FFB05FF76D036F39799DEE73B810E6	93B4B367E13654FD72FD35A6ADD27F8628D748D8000317553C18783B66667507	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 11:14:17.074256+00	2026-11-08 11:14:20.549779+00	2026-11-08 11:14:17.074256+00
cfb52565-8a82-4c6d-9f35-f330f22b4396	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	93B4B367E13654FD72FD35A6ADD27F8628D748D8000317553C18783B66667507	4EFB8A76A7489E03679C870EF2AFCFEA373104DCFD8CDADD7DE37C16D097D702	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 11:14:20.549779+00	2026-11-08 11:16:48.343942+00	2026-11-08 11:14:20.549779+00
841fae24-328a-44d6-9fb8-f7c22dc60b36	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4EFB8A76A7489E03679C870EF2AFCFEA373104DCFD8CDADD7DE37C16D097D702	96DD9F5B797491BE5E0D8FA7692930B5BFDC0A20330A957803333985B2E395D0	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 11:16:48.343942+00	2026-11-08 11:16:55.410205+00	2026-11-08 11:16:48.343942+00
40e19e16-4451-41e8-8f9f-47932a44f65d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	96DD9F5B797491BE5E0D8FA7692930B5BFDC0A20330A957803333985B2E395D0	620802B4C5DBD80BB8F1FEFD79B1C68CADE9D888B53FE139EE24996E01AE83B0	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 11:16:55.410205+00	2026-11-08 15:59:24.26523+00	2026-11-08 11:16:55.410205+00
71604036-2598-438c-a7eb-07e03ede3fe5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	620802B4C5DBD80BB8F1FEFD79B1C68CADE9D888B53FE139EE24996E01AE83B0	18F513543FD548316094AEA0AD20067D6FDE4180E2B7A8CBE3C90B089CF4E1D9	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 15:59:24.26523+00	2026-11-08 15:59:46.280131+00	2026-11-08 15:59:24.26523+00
513e0771-bce2-4528-8ac4-485ff3c7ffb4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	18F513543FD548316094AEA0AD20067D6FDE4180E2B7A8CBE3C90B089CF4E1D9	7D90F91936BE3B63A4507D5B7730AE6C52680F140B8AE939E37FA180CC5F0130	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-15 15:59:46.280131+00	2026-11-09 02:34:20.015234+00	2026-11-08 15:59:46.280131+00
18fe9323-8c5f-4f4a-8f5c-1cda2dc8f43d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	84B2E2CABB0076D259FA05D1B6E29EC1E1F52D37BAE84490177A1E02F64DD0B6	CB95A5F625692A49CC4E6F2DF570C1F7B8561A11BCF48046CAA5A1E6C0C62D96	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-15 06:37:46.450629+00	2026-11-09 05:32:47.088259+00	2026-11-08 06:37:46.450629+00
bb84dee8-8553-41c5-9151-6d4e0ec3a7e3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7D90F91936BE3B63A4507D5B7730AE6C52680F140B8AE939E37FA180CC5F0130	EBC12DF47864D343CABF6796F8ABB7B4D19826BBD7B4C98D8F5EEE4A2EFCEB39	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-16 02:34:20.015234+00	2026-11-09 06:15:24.885994+00	2026-11-09 02:34:20.015234+00
76c8c5e1-76c6-47fe-a252-ece2436a4657	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	28EB93E20C07ECD6429EE8261C069577C9BBC073699813C404221D53CEEC65CE	440CA24F1D86EA9DEDF8984A2E872AA49F3534182661F01CA871928400382E0E	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 06:21:26.73367+00	2026-11-09 06:31:10.462638+00	2026-11-09 06:21:26.73367+00
392b8a68-941a-41b3-972d-56d0a5c788e9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	EBC12DF47864D343CABF6796F8ABB7B4D19826BBD7B4C98D8F5EEE4A2EFCEB39	DBDAB35F4F6A82C231478C4144D89D4C86952F4A7B9514D12EAE43B953EF2645	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-16 06:15:24.885994+00	2026-11-09 06:31:43.862965+00	2026-11-09 06:15:24.885994+00
feb9ca1c-0601-4b04-b8df-25c409ad94b8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	CB95A5F625692A49CC4E6F2DF570C1F7B8561A11BCF48046CAA5A1E6C0C62D96	3D6D009C9F47E9372984A4471175AFF0E4E0FE6AB1933745B43C74CAA237E6BA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 05:32:47.088259+00	2026-11-09 06:37:46.582888+00	2026-11-09 05:32:47.088259+00
ba0216b1-621b-4724-a3bc-2ac04bd03443	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3D6D009C9F47E9372984A4471175AFF0E4E0FE6AB1933745B43C74CAA237E6BA	89569871DEFAC95A9819D880D26ED1F32B8B88D55DB7F7C3186904E155F8780B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 06:37:46.582888+00	2026-11-09 06:37:53.429434+00	2026-11-09 06:37:46.582888+00
bc367a09-da1f-4ed8-ad8d-1636ea447771	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	89569871DEFAC95A9819D880D26ED1F32B8B88D55DB7F7C3186904E155F8780B	289EFFB82DA3DA2E0ACE34BD6C555A932C463F0AA2D1BF83A21C11B8B97A655D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 06:37:53.429434+00	2026-11-09 06:40:18.630888+00	2026-11-09 06:37:53.429434+00
d9a3a343-0175-4f94-afb8-1931c6e3c641	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	440CA24F1D86EA9DEDF8984A2E872AA49F3534182661F01CA871928400382E0E	B4C830B077D0944BB9C087FADF68F19AF4483758D8B5B1B14ADF0B39BD609DA4	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 06:31:10.462638+00	2026-11-09 06:47:35.258774+00	2026-11-09 06:31:10.462638+00
42e24966-7251-479c-8821-ce999a7d4c28	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	289EFFB82DA3DA2E0ACE34BD6C555A932C463F0AA2D1BF83A21C11B8B97A655D	E677DC607584FBCCEDAD38B922D1623B426CA3DEA11DD218B4B263A99375851D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 06:40:18.630888+00	2026-11-09 06:56:07.948613+00	2026-11-09 06:40:18.630888+00
f384c68e-e99b-4cfd-9e52-641ed720f620	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E677DC607584FBCCEDAD38B922D1623B426CA3DEA11DD218B4B263A99375851D	AE73237F511EBA1956343F40619CCBEF46E2C83B21663AF505054FC23E533826	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 06:56:07.948613+00	2026-11-09 06:56:35.011544+00	2026-11-09 06:56:07.948613+00
8bbe20af-faf5-4d24-a82e-341a141c5a1d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	AE73237F511EBA1956343F40619CCBEF46E2C83B21663AF505054FC23E533826	97B2521EB2193B80D9AE5E4A6160175AB799515D496F0AD0051CD1616B256A12	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 06:56:35.011544+00	2026-11-09 07:00:00.673231+00	2026-11-09 06:56:35.011544+00
28819649-4364-41cf-83ce-20bf1e768218	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	97B2521EB2193B80D9AE5E4A6160175AB799515D496F0AD0051CD1616B256A12	F8BF4C426DC253804884AF29FCB3C7E0EBAFBFAAF087DE0F652D94EE31DD5AD0	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:00:00.673231+00	2026-11-09 07:00:16.297991+00	2026-11-09 07:00:00.673231+00
1b688228-9c60-454b-bd51-ca5dd3374538	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F8BF4C426DC253804884AF29FCB3C7E0EBAFBFAAF087DE0F652D94EE31DD5AD0	661B459B7945596E31DBA4F6426367F09EB20FCE4E412F929697D734D168AB23	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:00:16.297991+00	2026-11-09 07:04:15.994798+00	2026-11-09 07:00:16.297991+00
5a671a08-da62-4b98-9384-cea6a78982b2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	661B459B7945596E31DBA4F6426367F09EB20FCE4E412F929697D734D168AB23	ACFF3B8681844A975AB9E3E560885B473F896FD548A52E9A6A86F32DB3AE942B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:04:15.994798+00	2026-11-09 07:04:24.966705+00	2026-11-09 07:04:15.994798+00
3620979f-e727-473f-b0ff-7f7e0a2d4402	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B4C830B077D0944BB9C087FADF68F19AF4483758D8B5B1B14ADF0B39BD609DA4	05672636B4A1A29C848057595824A7AD4CED53E735906B3557A2B117633B186B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 06:47:35.258774+00	2026-11-09 07:04:38.972262+00	2026-11-09 06:47:35.258774+00
77d28b0a-d900-4c92-9ec2-684fa670ca0e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ACFF3B8681844A975AB9E3E560885B473F896FD548A52E9A6A86F32DB3AE942B	F6FE12C68339A13CDAD2D3A4115FD8704A35D337065D6DCA0AA737C5FACDAFAF	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:04:24.966705+00	2026-11-09 07:04:50.009598+00	2026-11-09 07:04:24.966705+00
57c88209-a7c7-4d66-9466-9984938b9826	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	05672636B4A1A29C848057595824A7AD4CED53E735906B3557A2B117633B186B	328E6788F92553362E3258FA6DAC01057B0F0CD5BCFDBDDBAA0DCC46D57F87B7	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 07:04:38.972262+00	2026-11-09 07:05:36.630781+00	2026-11-09 07:04:38.972262+00
1534176d-75a0-4c08-9d5c-349f2d1be26f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	328E6788F92553362E3258FA6DAC01057B0F0CD5BCFDBDDBAA0DCC46D57F87B7	18C105EB6BB52EB33B8E61805ADC96AA98F8E1AB18F41711C2E029700EA83A38	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 07:05:36.630781+00	2026-11-09 07:05:48.405413+00	2026-11-09 07:05:36.630781+00
8d165cdf-e346-42d1-90ce-2c97ff762b6f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F6FE12C68339A13CDAD2D3A4115FD8704A35D337065D6DCA0AA737C5FACDAFAF	9703CBFD31BDC6F3DC289A950CE57AF1368402B80D16F9CA7E549DA296A635A6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:04:50.009598+00	2026-11-09 07:18:45.148077+00	2026-11-09 07:04:50.009598+00
6be2e6e3-8bdf-4bee-8592-fad8d8845ae2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9703CBFD31BDC6F3DC289A950CE57AF1368402B80D16F9CA7E549DA296A635A6	70EAB3F5292C86729027CA92BE8641426EAD8D9A70F47ACC4B06992BC4D6F65A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:18:45.148077+00	2026-11-09 07:18:47.552337+00	2026-11-09 07:18:45.148077+00
bc933c9b-3fac-43e9-a3f4-45822014cfdb	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	70EAB3F5292C86729027CA92BE8641426EAD8D9A70F47ACC4B06992BC4D6F65A	ECF7CA262FB4DC0FBDABE05C6CDA2D16D0EA31C2DF4559C5FB84A02DD6035BC3	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:18:47.552337+00	2026-11-09 07:19:00.981105+00	2026-11-09 07:18:47.552337+00
7d2874a3-3a66-41a5-9c86-a2bafb77b4c9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ECF7CA262FB4DC0FBDABE05C6CDA2D16D0EA31C2DF4559C5FB84A02DD6035BC3	F7987865856219DBBB1486564FD5EAD87966BC4A1AC1FF926EFE2F6F22143403	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:19:00.981105+00	2026-11-09 07:19:04.311976+00	2026-11-09 07:19:00.981105+00
07133bc4-5277-45d7-ab9a-64c2731178e6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F7987865856219DBBB1486564FD5EAD87966BC4A1AC1FF926EFE2F6F22143403	3222B3249B61164AD31A36B71B07777D63BE47EFCEBCCD9F9B75968CD69C8854	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:19:04.311976+00	2026-11-09 07:27:13.032718+00	2026-11-09 07:19:04.311976+00
a5a6506e-4274-4641-9582-a7dbb1ffcfb4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DBDAB35F4F6A82C231478C4144D89D4C86952F4A7B9514D12EAE43B953EF2645	B2B0A44A91652D20B9DB9DE3B88B1F30C79D8A23CB3B59C604222570348B5C0E	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-16 06:31:43.862965+00	2026-11-09 07:44:32.86415+00	2026-11-09 06:31:43.862965+00
1f187053-982e-4107-8706-ebcdbfa45d3a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	18C105EB6BB52EB33B8E61805ADC96AA98F8E1AB18F41711C2E029700EA83A38	DFD1EDCF67A9A1F268402BE6D07F7A02425FE29740F048BDFD43A5E00874E9F6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 07:05:48.405413+00	2026-11-09 07:20:11.692366+00	2026-11-09 07:05:48.405413+00
71dbe4cc-c519-49d8-9288-1db3ee567387	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DFD1EDCF67A9A1F268402BE6D07F7A02425FE29740F048BDFD43A5E00874E9F6	B839CE8EBBC02B46ECEA1B9B226DA34DC4F54C97912BA83261F534087684A0CA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 07:20:11.692366+00	2026-11-09 07:20:23.848996+00	2026-11-09 07:20:11.692366+00
3c30c5af-7df2-4ef4-b99e-6021665c6614	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3222B3249B61164AD31A36B71B07777D63BE47EFCEBCCD9F9B75968CD69C8854	2825D66D72E2D3CC69D5FE50B4C5560FBD1805F718DACC416A314D5A3AD8F3A7	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:27:13.032718+00	2026-11-09 07:27:51.725913+00	2026-11-09 07:27:13.032718+00
cbdf2e2c-e154-49c6-8f04-6d44ed2cfe2e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2825D66D72E2D3CC69D5FE50B4C5560FBD1805F718DACC416A314D5A3AD8F3A7	B8F2D51F9EAA680FF1E76511AAF68B57FABAE99B13CF9FEEED4E240B4C2314DE	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:27:51.725913+00	2026-11-09 07:27:55.445+00	2026-11-09 07:27:51.725913+00
e069a8aa-71a5-4f94-a38d-10057d892da7	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B8F2D51F9EAA680FF1E76511AAF68B57FABAE99B13CF9FEEED4E240B4C2314DE	816F7E19CBE34EC261F8B7F0E9C85FBB09D9B2D68777FDCE742C8D2984DD5863	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:27:55.445+00	2026-11-09 07:28:43.238259+00	2026-11-09 07:27:55.445+00
aa07c6b3-3d4a-4079-975a-b2dcafa7f53a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	816F7E19CBE34EC261F8B7F0E9C85FBB09D9B2D68777FDCE742C8D2984DD5863	FE852BF4D37A4E82A94BFB634B7C263A924A13A8210DCC98529030F732540235	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:28:43.238259+00	2026-11-09 07:31:01.433349+00	2026-11-09 07:28:43.238259+00
ee9b373a-cdc4-4127-a0f3-4189acd76aaa	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FE852BF4D37A4E82A94BFB634B7C263A924A13A8210DCC98529030F732540235	6B9E8D0A95AD8C068D86F7549E1FA3A9511E9629843050E2059E8B58F69EC871	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:31:01.433349+00	2026-11-09 07:34:14.539098+00	2026-11-09 07:31:01.433349+00
13dd1f30-ab96-4237-9b53-8d13eec650ae	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6B9E8D0A95AD8C068D86F7549E1FA3A9511E9629843050E2059E8B58F69EC871	7D13FD876B03E0A8DE9AAD179BEEE9C181DA6A56D8DD53293FBFF2AB1DB02D70	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:34:14.539098+00	2026-11-09 07:34:18.195953+00	2026-11-09 07:34:14.539098+00
febd6028-5e31-40f4-bcff-6074dc8cdccb	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7D13FD876B03E0A8DE9AAD179BEEE9C181DA6A56D8DD53293FBFF2AB1DB02D70	88CA761CEBED024F9E7CC6254771D871628EC1D77363E868F94184DB4F65E645	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:34:18.195953+00	2026-11-09 07:36:27.166549+00	2026-11-09 07:34:18.195953+00
6d20fa04-a964-4b97-9597-72c1d405ed96	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	88CA761CEBED024F9E7CC6254771D871628EC1D77363E868F94184DB4F65E645	B395C1E192E2851CEAA5DA5253030A9A613C52C3C67725CDCB9D43C71FFAB879	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 07:36:27.166549+00	2026-11-09 08:13:05.324747+00	2026-11-09 07:36:27.166549+00
0502a8d5-c107-4b90-aed3-6c2a689c56f7	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B395C1E192E2851CEAA5DA5253030A9A613C52C3C67725CDCB9D43C71FFAB879	27B5BBF9F5F62BAB79E4B82A076A5AACA2EA61A8825A7A88E97B069C84409EE0	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 08:13:05.324747+00	2026-11-09 08:13:10.54324+00	2026-11-09 08:13:05.324747+00
c0a0698f-441f-4d35-a6e1-6b7b322419fc	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B2B0A44A91652D20B9DB9DE3B88B1F30C79D8A23CB3B59C604222570348B5C0E	4C492E54314DA60BFD2BB2A2CD7AE2691605599E21373A79611C9376A8FFE12E	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-16 07:44:32.86415+00	2026-11-09 12:55:16.234553+00	2026-11-09 07:44:32.86415+00
ff7a27f7-d182-4558-8452-03484cf7a774	1a62b00c-4e39-4d80-82d5-98161c17368c	E6FEBAAAF86AF8F8A2A2C8EB91C933967BFB7C570C3B2172A3E5C61E74145A05	\N	Mozilla/5.0 (Linux; Android 13; SM-A225F Build/TP1A.220624.014;) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/156.0.8078.47 Mobile Safari/537.36 Zalo android/261002903 ZaloTheme/light ZaloLanguage/vi	::1	2026-11-16 13:01:50.941747+00	\N	2026-11-09 13:01:50.941747+00
55b9ffea-41f7-430a-ba91-1db3ae222b8c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	27B5BBF9F5F62BAB79E4B82A076A5AACA2EA61A8825A7A88E97B069C84409EE0	CD4B5BD602FCF22DE48672C5AE0141966190B8B0294E4902FFA497FE33004014	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 08:13:10.54324+00	2026-11-09 13:22:11.892488+00	2026-11-09 08:13:10.54324+00
8eb99f1a-3629-452d-b863-03133ca33aa2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	CD4B5BD602FCF22DE48672C5AE0141966190B8B0294E4902FFA497FE33004014	16A289C1631E39043685525083D4D2BD090958A2B59CA60718C0CA7842FAE4A7	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 13:22:11.892488+00	2026-11-09 15:34:42.200882+00	2026-11-09 13:22:11.892488+00
4959f0d9-1f40-4dc7-bc0d-eaf0ae33250b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4C492E54314DA60BFD2BB2A2CD7AE2691605599E21373A79611C9376A8FFE12E	D7A5D962CC115308F3128CF5E1CAADE16E8FBCFF275B08695E3249A5C64AAB0B	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-16 12:55:16.234553+00	2026-11-10 01:00:03.065271+00	2026-11-09 12:55:16.234553+00
92b97967-bf4f-4037-82d9-6fa1ad776ef5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B839CE8EBBC02B46ECEA1B9B226DA34DC4F54C97912BA83261F534087684A0CA	5BC340FD303D56AD651D6C746D506E36A69830DDF84C06E380EC84C9A8523512	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-16 07:20:23.848996+00	2026-11-10 06:52:59.279275+00	2026-11-09 07:20:23.848996+00
4db7ccec-f68b-4107-9853-ac7739e2f331	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5BC340FD303D56AD651D6C746D506E36A69830DDF84C06E380EC84C9A8523512	23CAAFA17238E034BA66F409F60A0AAE0A48A23CDAF3C7D047B5493570BA3455	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 06:52:59.279275+00	2026-11-10 07:08:58.585448+00	2026-11-10 06:52:59.279275+00
662ab82f-3342-4c55-81dd-de9f21fe3a8f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	23CAAFA17238E034BA66F409F60A0AAE0A48A23CDAF3C7D047B5493570BA3455	BC28CC6D549172D3FD97BCB69D927B5D435D4FC97FD417E6D1D4D471F039197F	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:08:58.585448+00	2026-11-10 07:09:37.87099+00	2026-11-10 07:08:58.585448+00
69cc53a7-54e2-4078-af03-78960a27a4b8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BC28CC6D549172D3FD97BCB69D927B5D435D4FC97FD417E6D1D4D471F039197F	9FFBB11E33EC45B06281EEF1B7A898ACDD7B6101043A7F85B6B6E4CBC79F0B60	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:09:37.87099+00	2026-11-10 07:10:23.160517+00	2026-11-10 07:09:37.87099+00
05cd2050-29c2-4f94-9783-69e57cb595b9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D7A5D962CC115308F3128CF5E1CAADE16E8FBCFF275B08695E3249A5C64AAB0B	0A44C2FED17CB7B503E233D42402B7F5EF2DD6114E4A99BD91659787331E4C68	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-17 01:00:03.065271+00	2026-11-11 01:09:03.105017+00	2026-11-10 01:00:03.065271+00
692deb04-2120-4f9f-ba24-25f2e6cc8d0f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	16A289C1631E39043685525083D4D2BD090958A2B59CA60718C0CA7842FAE4A7	344ECECB64B6D88B07B3C66E121005ADF2B46C87FE476B2E99F4463D9D05A35C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-16 15:34:42.200882+00	2026-11-11 06:38:19.330747+00	2026-11-09 15:34:42.200882+00
77db1000-5e7a-4ad0-afe5-f7ed1f2eee1b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9FFBB11E33EC45B06281EEF1B7A898ACDD7B6101043A7F85B6B6E4CBC79F0B60	2D0B6D93A2BE795BE6914DD184454371A1763B3FFC4A1FC3D952661410E84637	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:10:23.160517+00	2026-11-10 07:24:35.302721+00	2026-11-10 07:10:23.160517+00
67adb14c-274c-48c9-9257-55d572062b47	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2D0B6D93A2BE795BE6914DD184454371A1763B3FFC4A1FC3D952661410E84637	DACA709BB33C3A0BCA1C3A37CDD9A4378DF645780AAB1FDD9A2229A8E87DB9B6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:24:35.302721+00	2026-11-10 07:31:51.929207+00	2026-11-10 07:24:35.302721+00
4490795a-1904-4ec9-9f34-e8d95c15e327	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DACA709BB33C3A0BCA1C3A37CDD9A4378DF645780AAB1FDD9A2229A8E87DB9B6	17C89E0297457380C3448BC7A0C02128809154DCFB1F574B4735AA6DF5373D88	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:31:51.929207+00	2026-11-10 07:32:41.160892+00	2026-11-10 07:31:51.929207+00
2bae3372-ff1a-4f6d-9c44-92f666e1fecf	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	17C89E0297457380C3448BC7A0C02128809154DCFB1F574B4735AA6DF5373D88	9477A1B4385E74EAAC52C0302A8AD5648F93929291C0A94DFA7F240DB60D85DE	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:32:41.160892+00	2026-11-10 07:40:11.995161+00	2026-11-10 07:32:41.160892+00
4c129a39-318f-4bd0-9dc3-69463fa533a7	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9477A1B4385E74EAAC52C0302A8AD5648F93929291C0A94DFA7F240DB60D85DE	B6FCC719C372FEADAAA83259D2AA5E034015AD66831D70EC2A33F6CD33F2A909	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:40:11.995161+00	2026-11-10 07:45:24.830044+00	2026-11-10 07:40:11.995161+00
4d16ef2d-956a-40af-83b3-339aabb452b2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B6FCC719C372FEADAAA83259D2AA5E034015AD66831D70EC2A33F6CD33F2A909	1883F5E263424942AD1249D4EC43691B045347DD3519CC1FE329E9F7C71BF478	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:45:24.830044+00	2026-11-10 07:56:27.796932+00	2026-11-10 07:45:24.830044+00
1ba18d6b-39c8-43a9-96b3-044ce6dbecb8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1883F5E263424942AD1249D4EC43691B045347DD3519CC1FE329E9F7C71BF478	6150C7CD725A29D28073C7AE3C44BE9A944043B4A5F5AA92A1DC8CC4DB5DA0A8	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 07:56:27.796932+00	2026-11-10 08:12:59.761917+00	2026-11-10 07:56:27.796932+00
e621e9d3-00a6-4b70-97d6-027ce2e0c3ff	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6150C7CD725A29D28073C7AE3C44BE9A944043B4A5F5AA92A1DC8CC4DB5DA0A8	DC9684DA6099184B752818A02A75B01761E0777B48FD3AF14DB6410FF926D0CC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 08:12:59.761917+00	2026-11-10 08:14:10.203242+00	2026-11-10 08:12:59.761917+00
3fd72cdb-d256-4d12-9963-4300d6b87e9b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DC9684DA6099184B752818A02A75B01761E0777B48FD3AF14DB6410FF926D0CC	9C8D170B199B4196FD835DAC05E37CC74A36B53CA8CF8367BCC57BA5DB0352AB	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 08:14:10.203242+00	2026-11-10 08:15:04.797182+00	2026-11-10 08:14:10.203242+00
99c7f5cc-528d-488c-b995-f9bc1ace6bf8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9C8D170B199B4196FD835DAC05E37CC74A36B53CA8CF8367BCC57BA5DB0352AB	45D0F8465907F323409AECF36F5FCB24FFAEC3C7A685252E7815AD0847E1A55B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 08:15:04.797182+00	2026-11-10 08:23:09.030786+00	2026-11-10 08:15:04.797182+00
7d627b6c-640f-4afa-a55e-87c393586faf	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	45D0F8465907F323409AECF36F5FCB24FFAEC3C7A685252E7815AD0847E1A55B	A2948DDC62552EBA81E6F30F33554176919B003935346C3863AC6D339D25FAB1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 08:23:09.030786+00	2026-11-10 08:29:20.486096+00	2026-11-10 08:23:09.030786+00
9f3c1292-b60b-4de3-95c9-22e3515b3c45	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	A2948DDC62552EBA81E6F30F33554176919B003935346C3863AC6D339D25FAB1	EFC32AA64B20F9C1B28FC0C4527DCF8BF13C25318CF2B0FF08A97BCAAD2EF996	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 08:29:20.486096+00	2026-11-10 08:30:41.613056+00	2026-11-10 08:29:20.486096+00
5f8b967b-f6c5-4905-ba27-f8ec0e1f5ed8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	EFC32AA64B20F9C1B28FC0C4527DCF8BF13C25318CF2B0FF08A97BCAAD2EF996	9D33D67EE260B74EBCA84FFCF45147CAFC2CDCCB1778D0E11CCF70FED6D3A945	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-17 08:30:41.613056+00	2026-11-11 03:03:19.661214+00	2026-11-10 08:30:41.613056+00
8ae0a084-0ff2-4a52-ba71-31556ed23159	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9D33D67EE260B74EBCA84FFCF45147CAFC2CDCCB1778D0E11CCF70FED6D3A945	60C2BF110A76B75DDCA3D19CAC79C1D234C64848EF3FB428AA41DD1669A40077	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:03:19.661214+00	2026-11-11 03:03:22.362674+00	2026-11-11 03:03:19.661214+00
02c1a485-8746-477b-8769-6e9345cbdac0	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	60C2BF110A76B75DDCA3D19CAC79C1D234C64848EF3FB428AA41DD1669A40077	6599D1A67DC9DA7D6B31C7C6D583390B0F2FE9F6F868DB4B71C682E019F60390	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:03:22.362674+00	2026-11-11 03:14:10.057758+00	2026-11-11 03:03:22.362674+00
50cc1051-9fa9-4480-9aba-2dcc98ae69e6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6599D1A67DC9DA7D6B31C7C6D583390B0F2FE9F6F868DB4B71C682E019F60390	DC3FC7DA1655270795BFE6AF812729288DF8263D365F5016CEFB66A2C1D3F238	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:14:10.057758+00	2026-11-11 03:19:05.013208+00	2026-11-11 03:14:10.057758+00
4fe199e5-e05a-4103-b833-7504fb4fa7cf	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DC3FC7DA1655270795BFE6AF812729288DF8263D365F5016CEFB66A2C1D3F238	59DEB1AA263BEE65E981234FBE8EE8264ABFBF8DFCA4294DCBE02E93C58D58DC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:19:05.013208+00	2026-11-11 03:20:56.831125+00	2026-11-11 03:19:05.013208+00
6dc1a130-509b-4038-9e45-1f3d57f2b352	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	59DEB1AA263BEE65E981234FBE8EE8264ABFBF8DFCA4294DCBE02E93C58D58DC	7FABB99AE6375381CFDAB0961D9144FF795EC3C85ABD07CDFCBEC7CBAB135760	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:20:56.831125+00	2026-11-11 03:22:26.243202+00	2026-11-11 03:20:56.831125+00
568a3036-3ae6-4edc-8a71-15cf75ead69b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7FABB99AE6375381CFDAB0961D9144FF795EC3C85ABD07CDFCBEC7CBAB135760	94F9725A4BDDFAE1A7CA689C200F983A031452A667310B4F25F2152047535ADC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:22:26.243202+00	2026-11-11 03:31:24.793377+00	2026-11-11 03:22:26.243202+00
d5bbd400-4c7b-45fb-8768-22e9ec57dac2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	94F9725A4BDDFAE1A7CA689C200F983A031452A667310B4F25F2152047535ADC	79A4294E18B35584A15ADFC7E93B80968EC9D2957E945AC9374DF5D2A67A77A5	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:31:24.793377+00	2026-11-11 03:31:25.875797+00	2026-11-11 03:31:24.793377+00
7b708bc4-01c9-41bc-b60e-841f74e481a3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	79A4294E18B35584A15ADFC7E93B80968EC9D2957E945AC9374DF5D2A67A77A5	8E281839944CCD6397EB74421468B5B8971E38C5153DF5757B00B1E7DD6569D6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:31:25.875797+00	2026-11-11 03:36:28.384862+00	2026-11-11 03:31:25.875797+00
d3473df4-2538-4b43-b262-9cefa9a03108	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	0A44C2FED17CB7B503E233D42402B7F5EF2DD6114E4A99BD91659787331E4C68	BDB81E4339B05EEA70B6E8272F8E38A5DA8B266C84AE3DDD4BBBAC056307F142	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-18 01:09:03.105017+00	2026-11-11 04:07:33.792194+00	2026-11-11 01:09:03.105017+00
40d8a5e8-86f1-4288-ac54-b0fc964ffcb1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8E281839944CCD6397EB74421468B5B8971E38C5153DF5757B00B1E7DD6569D6	2250D0F752F6B31CAFA925F9572AAED115B22A339B884005CAEC950E841B7A73	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:36:28.384862+00	2026-11-11 03:40:18.557983+00	2026-11-11 03:36:28.384862+00
b434e8c8-1516-491d-a0a6-175b91708974	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2250D0F752F6B31CAFA925F9572AAED115B22A339B884005CAEC950E841B7A73	12E401235F90D5672C3B88BDA6AB1AC3D3B960194FC72DA524712D2F16EFB86C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:40:18.557983+00	2026-11-11 03:55:49.939533+00	2026-11-11 03:40:18.557983+00
58ab1e06-9bd5-4c39-a11b-396208a4441c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	12E401235F90D5672C3B88BDA6AB1AC3D3B960194FC72DA524712D2F16EFB86C	87DCDFBF5A8401E71C5AB43D80964824E6E33A8677B17C67DD3778FB2A5EC0A6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:55:49.939533+00	2026-11-11 03:57:26.033789+00	2026-11-11 03:55:49.939533+00
41c6af78-43ea-414e-b130-e6cbda068475	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	87DCDFBF5A8401E71C5AB43D80964824E6E33A8677B17C67DD3778FB2A5EC0A6	C4A43018B951BB646B910FF18A29EB36AA58129A45E780FB7D846382DB7E6F03	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 03:57:26.033789+00	2026-11-11 04:03:14.265624+00	2026-11-11 03:57:26.033789+00
bfc1c591-2bbf-4693-86c0-e1319b5a07a3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BDB81E4339B05EEA70B6E8272F8E38A5DA8B266C84AE3DDD4BBBAC056307F142	F79D8A72BF6ACE927C6D653AE9B6B40FD52EE051F278001EB0CD99557FC9E2CF	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-18 04:07:33.792194+00	2026-11-11 04:07:36.408679+00	2026-11-11 04:07:33.792194+00
48c4ae96-6524-43fd-90fb-7fc48a2c7845	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F79D8A72BF6ACE927C6D653AE9B6B40FD52EE051F278001EB0CD99557FC9E2CF	F8FB59762FCEDDFB6AE15B9D7E027AF6386F3A9C85F8E7745320691725F61DFA	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-18 04:07:36.408679+00	2026-11-11 04:09:03.980818+00	2026-11-11 04:07:36.408679+00
42927326-2dc2-48ad-b94a-5961f0174c4f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C4A43018B951BB646B910FF18A29EB36AA58129A45E780FB7D846382DB7E6F03	7CDACC80ABAFC1340980FB7BBDB99374CE5CC104A4E0B979449B5382CE9C4996	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:03:14.265624+00	2026-11-11 04:13:44.948871+00	2026-11-11 04:03:14.265624+00
211d1145-ed7e-4cbd-bfd5-234665a24e1f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7CDACC80ABAFC1340980FB7BBDB99374CE5CC104A4E0B979449B5382CE9C4996	A50FE7C99465EF0E28BC3E241AAF92182C071164C3A1E0C975ABEAD7F7EC7B6C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:13:44.948871+00	2026-11-11 04:26:18.866829+00	2026-11-11 04:13:44.948871+00
a4130c89-5a90-4228-bc3b-ede6813bca6a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	A50FE7C99465EF0E28BC3E241AAF92182C071164C3A1E0C975ABEAD7F7EC7B6C	7A6E1D802888C27CE64AA77E918C57BC954A71B153B4824AD3A8F39CD7914AE8	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:26:18.866829+00	2026-11-11 04:29:17.130666+00	2026-11-11 04:26:18.866829+00
a4af1ed8-11cc-4449-bf37-89a0ed807194	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7A6E1D802888C27CE64AA77E918C57BC954A71B153B4824AD3A8F39CD7914AE8	076BD4666B1BFC41D273876638C533B5A2EAD8DE051541400E1683CDB83A16BD	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:29:17.130666+00	2026-11-11 04:38:26.758172+00	2026-11-11 04:29:17.130666+00
3b053029-3302-4f96-845b-aa7de9dd1cbe	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	076BD4666B1BFC41D273876638C533B5A2EAD8DE051541400E1683CDB83A16BD	8E0156E9C7941398CB34E51902BCE1AE0CF8340CB02897597F1FA4220BE9BCA9	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:38:26.758172+00	2026-11-11 04:41:36.079136+00	2026-11-11 04:38:26.758172+00
81f5b7b0-cc8f-4d75-be2e-b8e72f82fb2e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8E0156E9C7941398CB34E51902BCE1AE0CF8340CB02897597F1FA4220BE9BCA9	8BB79249A6D79BD8025EA4904E3B766500FE29666B2EA02E447FB9633B4B056D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:41:36.079136+00	2026-11-11 04:44:47.850894+00	2026-11-11 04:41:36.079136+00
3533c5a3-9f6a-4992-97d9-e160b88b114e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8BB79249A6D79BD8025EA4904E3B766500FE29666B2EA02E447FB9633B4B056D	5873F7F7D16D1C15E45586D042FE1865976D696386987E54962043B507021FA0	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:44:47.850894+00	2026-11-11 04:48:51.830509+00	2026-11-11 04:44:47.850894+00
81ee18a0-fb66-4959-a165-3c62685d2363	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5873F7F7D16D1C15E45586D042FE1865976D696386987E54962043B507021FA0	C014D6397576386C62AFF6771A5797579245BAF81372FBD491D2A4F132B91E57	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:48:51.830509+00	2026-11-11 04:54:51.880532+00	2026-11-11 04:48:51.830509+00
79caac66-6f56-4994-9af4-a1747e540226	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C014D6397576386C62AFF6771A5797579245BAF81372FBD491D2A4F132B91E57	AF9C819AD6DD8D1468566B5370C83669D97E6AF671B0EB8B701081FB1AA70816	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:54:51.880532+00	2026-11-11 04:56:33.634531+00	2026-11-11 04:54:51.880532+00
ee956ad2-ab8f-4e87-9218-b84814fcc28d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	AF9C819AD6DD8D1468566B5370C83669D97E6AF671B0EB8B701081FB1AA70816	0F02E068A60400F64ED81D2FF898F42A83EF2A0CABFB61919E4DC4F2CAECEB5B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:56:33.634531+00	2026-11-11 04:56:41.527288+00	2026-11-11 04:56:33.634531+00
b9107113-d73b-4a97-ada5-b71ab7412c28	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	0F02E068A60400F64ED81D2FF898F42A83EF2A0CABFB61919E4DC4F2CAECEB5B	43C98E52AF58091C66DD7704AE28BBE825E404CDC36A170A941982B92C4D0B9D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:56:41.527288+00	2026-11-11 04:57:02.38379+00	2026-11-11 04:56:41.527288+00
4fdc47ee-29fc-41ec-a968-c13c710ffd44	1a62b00c-4e39-4d80-82d5-98161c17368c	E9FE184E40EAC18E434604E304996324DB973BA2FA0E6FB09375E08D321CF780	\N	Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-18 06:46:04.333511+00	\N	2026-11-11 06:46:04.333511+00
b8cd7bc2-a14f-4c60-8f91-3523a68fc85e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F8FB59762FCEDDFB6AE15B9D7E027AF6386F3A9C85F8E7745320691725F61DFA	87E9EF30E5966CEE3688DA9E68B2DF737E924B3E0D8E6790DDCE745BFC9508DF	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-18 04:09:03.980818+00	2026-11-11 14:04:37.935791+00	2026-11-11 04:09:03.980818+00
50cf7f7c-f820-4b42-8b93-56dffd28e04d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	87E9EF30E5966CEE3688DA9E68B2DF737E924B3E0D8E6790DDCE745BFC9508DF	CC268EAB1124386EDC2CC74B63A1B2DDE8331E5A0FD692340DC1296B67D63EDB	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-18 14:04:37.935791+00	2026-11-11 14:05:17.705679+00	2026-11-11 14:04:37.935791+00
b7ed7e49-db9f-4d64-9dd0-07893e4e4b7c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	43C98E52AF58091C66DD7704AE28BBE825E404CDC36A170A941982B92C4D0B9D	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	::1	2026-11-18 04:57:02.38379+00	2026-11-11 15:01:16.116908+00	2026-11-11 04:57:02.38379+00
b4b04a30-5084-402e-b76f-380a45a6d888	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	99345EDBBC72A5128DC45C132433FBD126195A9AD96E852BD5D45EA522DEA16A	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 12:17:32.563439+00	2026-11-11 15:01:16.116908+00	2026-11-02 12:17:32.563439+00
23e129b3-8b0d-4e7c-987e-2b99eaaa1708	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	787FC013B9825090384E36B2826A291ACFFF40A0BC5FCB295B518114E6D8368E	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 12:35:09.975258+00	2026-11-11 15:01:16.116908+00	2026-11-02 12:35:09.975258+00
d3fb61d1-c4ce-4229-a6f4-2f27851fdc32	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B9F3999E4A69B7190F6E2210D593135A79273297D535A470330178B786DEEBE7	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 13:16:38.181856+00	2026-11-11 15:01:16.116908+00	2026-11-02 13:16:38.181856+00
36de33b0-5577-4dde-839a-2bce406f5135	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7C91D066FF1D0F17BA6F60DD16FD7BEC115BFEBE38517C11CFE1F2D5EE95C6E5	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 13:27:26.745822+00	2026-11-11 15:01:16.116908+00	2026-11-02 13:27:26.745822+00
b4328855-7fcd-43f0-888f-43a4b0fb66ed	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E6BFB9F67EA27AB9963DD41CC86C0FFB2B99A25B08E2EBB4FB4566B51E19BB4A	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 15:10:34.885265+00	2026-11-11 15:01:16.116908+00	2026-11-02 15:10:34.885265+00
2cd946fd-eb53-45ec-9094-c9e97afcf066	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D58DC9E1CE7447959D9DE4DF379E6B7FB2C6435D35BC666040BD40CD12ADD61D	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-09 15:46:08.981484+00	2026-11-11 15:01:16.116908+00	2026-11-02 15:46:08.981484+00
000ee160-7838-4d9a-8505-e968695ed779	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	94B72D321372666414EB158701633A7E491232F70794233CF9392277A3FB0929	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 04:33:39.823971+00	2026-11-11 15:01:16.116908+00	2026-11-03 04:33:39.823971+00
5d3fe6c3-8fc8-4773-b080-1f9da8d96bf3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BE25A09B3879BF5878B5C39DC81CAB88746B0DFD21D09B7B3C48D68E64C6365B	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 04:40:19.650496+00	2026-11-11 15:01:16.116908+00	2026-11-03 04:40:19.650496+00
37cd58b1-ad08-4ecb-b347-2fb1fb71e96d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	79E169C703CCCE37D600D15CF3B08D11B229E0785C2D9C70282966D5D1C3FC5E	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 05:08:04.200553+00	2026-11-11 15:01:16.116908+00	2026-11-03 05:08:04.200553+00
e10a92d5-e344-405c-94ab-6a5f2019bc4d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7C1F9B9E48E56B0034C771899909912E7A4E59CD5BB6599004840FA5110B0C49	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-10 13:49:14.658605+00	2026-11-11 15:01:16.116908+00	2026-11-03 13:49:14.658605+00
cfa7a34c-ccca-4b00-9ac3-22998c82f429	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5FC28DA47FF6173FFE9189DDF8D43CBB0F6690EA63B35E3B3EECA8DBFA7AFC78	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-11 14:30:08.603811+00	2026-11-11 15:01:16.116908+00	2026-11-04 14:30:08.603811+00
d97d4761-4132-4e3f-8210-d4fadd237c60	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	092F6BF75DB7C63401EEDA7C503C33AC5B623A183D9A566A5BEED84DB1A90E88	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	::1	2026-11-13 13:52:54.930881+00	2026-11-11 15:01:16.116908+00	2026-11-06 13:52:54.930881+00
20a0bcaa-a145-4f48-91ac-b068a4771420	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B054F5DFB514B99B3BDFE8AC89F55CB7C06882944DF37A62B6A2121F2025B614	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-11-13 15:03:56.837216+00	2026-11-11 15:01:16.116908+00	2026-11-06 15:03:56.837216+00
18880708-6c45-4773-aa66-1581f88bbf84	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C121B19D9016DB8D371A58BCFDAA24A950135D502F337E97BF511F5C4347A4F8	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0	::1	2026-11-13 16:08:34.540494+00	2026-11-11 15:01:16.116908+00	2026-11-06 16:08:34.540494+00
63e628da-5595-479e-bc3b-55d7e743cc3f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	344ECECB64B6D88B07B3C66E121005ADF2B46C87FE476B2E99F4463D9D05A35C	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-18 06:38:19.330747+00	2026-11-11 15:01:16.116908+00	2026-11-11 06:38:19.330747+00
7072f2e1-46c8-45ca-9d07-bfea5a65161e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	CC268EAB1124386EDC2CC74B63A1B2DDE8331E5A0FD692340DC1296B67D63EDB	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36	::1	2026-11-18 14:05:17.705679+00	2026-11-11 15:01:16.116908+00	2026-11-11 14:05:17.705679+00
323dfb74-62f3-4471-9dc4-9eb3f6fb47db	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2E35048EDB1F2C3867A340F47DA9233E71658382340B78FED5C8D007ADCC3DC6	AD774BC590E763DCFD980FCDDBB4229AE7B352E0C7A1C8A1AE5F503CB4F28B4C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-20 02:01:35.539709+00	2026-11-13 02:02:01.745674+00	2026-11-13 02:01:35.539709+00
4d3423e2-a07f-4822-a012-7b967689c258	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3F95D43D85568DD13CABBD9DDAE6A9D3A9B7202810AFA0BB8D8E0B05CDAF305B	B62018815AC5B8DABAF08C97CC5DEEBDF6509F33DB22E706B5DF62B45C35993B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-20 02:00:54.831839+00	2026-11-13 02:11:23.306216+00	2026-11-13 02:00:54.831839+00
cad3e0c9-aead-47fd-9195-cd9658bfd962	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	AD774BC590E763DCFD980FCDDBB4229AE7B352E0C7A1C8A1AE5F503CB4F28B4C	69D12118D769F7A5A7F421D84911E28FD63F9916F59B3EFBC3F9B1A00BD560C9	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-20 02:02:01.745674+00	2026-11-13 02:12:02.461779+00	2026-11-13 02:02:01.745674+00
9f191423-ccdc-43a9-85b5-0dd2dc149bf5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B62018815AC5B8DABAF08C97CC5DEEBDF6509F33DB22E706B5DF62B45C35993B	E526E2F5263359EA42451777B7551C29E5856CC9DA4DA7D7D56E0533471BA7C4	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-20 02:11:23.306216+00	2026-11-13 02:14:15.82186+00	2026-11-13 02:11:23.306216+00
9acf5f93-859f-49e5-b387-7d8048143605	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	69D12118D769F7A5A7F421D84911E28FD63F9916F59B3EFBC3F9B1A00BD560C9	86AB1D97066F2DF98ED3A8677F153AB4F86470D7966BEE545F705EAD8C44D29F	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-20 02:12:02.461779+00	2026-11-13 02:14:43.53229+00	2026-11-13 02:12:02.461779+00
5e7c32ed-058e-431d-ab22-bb4c22c65d85	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	86AB1D97066F2DF98ED3A8677F153AB4F86470D7966BEE545F705EAD8C44D29F	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-20 02:14:43.53229+00	2026-11-13 02:30:10.485338+00	2026-11-13 02:14:43.53229+00
eef4a6b7-0196-4ee5-9557-7ad4cba3d06d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E526E2F5263359EA42451777B7551C29E5856CC9DA4DA7D7D56E0533471BA7C4	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-20 02:14:15.82186+00	2026-11-13 02:30:54.322545+00	2026-11-13 02:14:15.82186+00
9ebc18b1-fd0b-415c-b919-a5ac54b44090	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	331CBF4FE834179BC5DBB774AC128CDD132474AC6CBF18FC97E566CD5C1E10B7	ECA36AC923DCD5EB86619DCD450688DE5D8D089E3AB59C90955712DEEBDD7576	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 02:29:11.942661+00	2026-11-15 03:48:47.452699+00	2026-11-15 02:29:11.942661+00
4f84269d-9ff4-4c07-9b2b-9c6c80019901	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ECA36AC923DCD5EB86619DCD450688DE5D8D089E3AB59C90955712DEEBDD7576	71E69262E11CFE6011555545C7035F9208C229538A975D0D56EEE7C16AE0A2F8	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 03:48:47.452699+00	2026-11-15 03:49:00.304378+00	2026-11-15 03:48:47.452699+00
fd8e5287-bf88-4517-8849-862a5073b5f4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	71E69262E11CFE6011555545C7035F9208C229538A975D0D56EEE7C16AE0A2F8	FF57DEDF3D5EA8AD57C9A24380CD08B213D3A214D48325FBD720B2442A120E6B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 03:49:00.304378+00	2026-11-15 03:49:01.872923+00	2026-11-15 03:49:00.304378+00
51aa0c16-34f5-4676-80a8-cab36dfec1bc	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6716B522D538FD2451D1228C46B88D266CE2B3A00386DFFC74AB1D35BB583319	211DE0B54C27CA28B40D51EC55BB3CD0CE5706E2A8F4550268551D54B5938591	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 04:17:12.809081+00	2026-11-15 04:18:05.207631+00	2026-11-15 04:17:12.809081+00
300c7a5a-b0b1-4489-8ea1-b29a64051a83	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	211DE0B54C27CA28B40D51EC55BB3CD0CE5706E2A8F4550268551D54B5938591	7454F8C4986E81A3E8A8E900E1AE20336AC8C35A81C61003F3EF53EDD35A2490	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 04:18:05.207631+00	2026-11-15 04:18:21.002813+00	2026-11-15 04:18:05.207631+00
b7e7f221-f37d-4fa9-825b-3e4495fb9c4d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7454F8C4986E81A3E8A8E900E1AE20336AC8C35A81C61003F3EF53EDD35A2490	EFA4FC92EBBD66F5CCA0E4F88051C4E393D372DCE9E058D3067D1855B7CFDF0F	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 04:18:21.002813+00	2026-11-15 04:18:24.726046+00	2026-11-15 04:18:21.002813+00
347a59bb-8f73-45ae-9d01-6e280979637e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FA5002955E55CC318A1C71473DACAC33A78A0FF2748B1BE2F80C2DECD941B84E	48A582E09E1D41ABD23F30BA1CB89D7932AF8D74CBAA0ADF759B105D8A7947DC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 06:00:41.946227+00	2026-11-17 15:17:53.469621+00	2026-11-15 06:00:41.946227+00
240c15f7-7a47-4b1b-bc02-cfb42c1ce842	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FD1983A405A7FBC99536BBF79C31160AEF1D166152A934B9C25BEABB100F3FE1	DC204153DBB5D9ABBE80B2CAC6491239C6C503BF94AAAA44593595A07067F1A9	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 04:24:51.803811+00	2026-11-15 04:26:04.920956+00	2026-11-15 04:24:51.803811+00
961bf781-dda8-4657-aed1-b383154c655f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	EA51B6911A1C401F3632001D7F6E026DDF22BC6B6C313029EBCE7E0573B45045	728CE11822C2911E0AED773BED1C33357E55A7EF1FE32B7EE44DE864B8E868C6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 05:19:50.754356+00	2026-11-15 05:23:05.707075+00	2026-11-15 05:19:50.754356+00
1022cf3e-4a82-4ffc-b92d-de6415b7de4c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FF57DEDF3D5EA8AD57C9A24380CD08B213D3A214D48325FBD720B2442A120E6B	D111F1B28FB71318DE72DC36E4799B657877703913288BA79497237CC2A08766	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 03:49:01.872923+00	2026-11-15 05:59:30.842669+00	2026-11-15 03:49:01.872923+00
39713e8c-1395-4035-b373-751cce2dbd8e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D111F1B28FB71318DE72DC36E4799B657877703913288BA79497237CC2A08766	FA5002955E55CC318A1C71473DACAC33A78A0FF2748B1BE2F80C2DECD941B84E	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 05:59:30.842669+00	2026-11-15 06:00:41.946227+00	2026-11-15 05:59:30.842669+00
5aa4e535-52db-489c-9830-8025ca4ba03a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	24CD01FC34974ADE0A5DD297BC6851B681B4F8662FA5B3385DC57F0CC2B785F4	9A18A2F2365B46153A889136846D4F08BBA3C00C99EF60477D378E251956153D	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-11-22 06:26:55.154282+00	2026-11-15 06:27:35.535965+00	2026-11-15 06:26:55.154282+00
488e4833-ee84-49f3-8421-b0fd648d1857	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	48A582E09E1D41ABD23F30BA1CB89D7932AF8D74CBAA0ADF759B105D8A7947DC	DC9D5FBA2E850FB27FB6B72DE0D390F4F375DB9994A0255E8A447664426DB13B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-24 15:17:53.469621+00	2026-11-17 15:26:50.622457+00	2026-11-17 15:17:53.469621+00
f54b1ab4-3bb8-4768-91bb-81c50e221495	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DC9D5FBA2E850FB27FB6B72DE0D390F4F375DB9994A0255E8A447664426DB13B	293D8F8DF2581021D13CD15AF4AA94FF05557B881663AB8DFD22BE86AE0D1FA1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-24 15:26:50.622457+00	2026-11-17 15:27:59.12186+00	2026-11-17 15:26:50.622457+00
1f9c8667-a220-4601-82d7-92ec69533c7f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	293D8F8DF2581021D13CD15AF4AA94FF05557B881663AB8DFD22BE86AE0D1FA1	32C7608BFBA57FF5252AF91E45190C2597B94C7FD726C59B622D2A619CE61A0B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-24 15:27:59.12186+00	2026-11-17 15:29:11.291869+00	2026-11-17 15:27:59.12186+00
7217a56d-9e74-4062-9dd5-2c3f3b280596	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	32C7608BFBA57FF5252AF91E45190C2597B94C7FD726C59B622D2A619CE61A0B	8779FFEE1E3E7494B07B57A670ECAD47AD4F2D83BCEADBB3D5FF3998F97360E1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-24 15:29:11.291869+00	2026-11-17 15:36:15.644659+00	2026-11-17 15:29:11.291869+00
10c299e3-54c1-42f7-a69c-41c2afb91c3c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9A18A2F2365B46153A889136846D4F08BBA3C00C99EF60477D378E251956153D	E3F11791E9B3B1231363E19FF2B6348A613738161BC94115376FB7DA64484308	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-11-22 06:27:35.535965+00	2026-11-18 14:15:40.617781+00	2026-11-15 06:27:35.535965+00
29d8fb83-33bb-425e-9499-eec27f202dce	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E3F11791E9B3B1231363E19FF2B6348A613738161BC94115376FB7DA64484308	B2C31817492823FC1BBBDEEE15C10ABC0DF793BB355157E6D0A8ADC43DA6A464	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-11-25 14:15:40.617781+00	2026-11-18 14:17:10.833538+00	2026-11-18 14:15:40.617781+00
356efee0-5d4c-4997-aeef-0818957b4aa0	d6bc85a0-9354-4011-ac8c-477ad7314059	9A544BD0E1C7EFD86509DEE91814A3895D4CAEDED315F813AE2991F3F155E5F7	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36	::1	2026-11-27 00:57:13.34588+00	\N	2026-11-20 00:57:13.34588+00
daa85142-e977-46d1-8e4c-1d1c094a09b7	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	EFA4FC92EBBD66F5CCA0E4F88051C4E393D372DCE9E058D3067D1855B7CFDF0F	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 04:18:24.726046+00	2026-12-09 07:45:59.806011+00	2026-11-15 04:18:24.726046+00
125e26a4-4b84-4b02-84fd-adc6404f5cff	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DC204153DBB5D9ABBE80B2CAC6491239C6C503BF94AAAA44593595A07067F1A9	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-22 04:26:04.920956+00	2026-12-09 07:45:59.806011+00	2026-11-15 04:26:04.920956+00
0d4cdbc1-8b61-4c0f-a551-fb2c6401c721	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3CB164EFEB3CE30CD9EBBB14128DCAE71927C1B56A86D7C51A3B4B4F4A088B83	1E689239020924E9B6899A174F44F4DFCF03E574E147E9D006753D131C4D3C85	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-11-28 14:30:47.805046+00	2026-11-26 14:17:56.060064+00	2026-11-21 14:30:47.805046+00
4236ab0e-a07c-45a7-b4ea-e5c8103dcc8e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	76722334DE99CC5EB9D3D8961AF527D0AE38CFE1706A5D6CFC0EE294C322C849	1EFE67EEC630222F983DC4E9D5ECC2DFBDD96321330992EFD011DFDD256E2A50	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-08 08:32:10.93409+00	2026-12-01 08:35:00.544689+00	2026-12-01 08:32:10.93409+00
3333abd3-b283-4720-bf25-89914d8c33a9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1EFE67EEC630222F983DC4E9D5ECC2DFBDD96321330992EFD011DFDD256E2A50	FA1C9B45DBD47635DC3C2932A8FD69F067F0E391CACF2D0CB33DB2C251A02760	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-08 08:35:00.544689+00	2026-12-01 08:35:09.625642+00	2026-12-01 08:35:00.544689+00
fe9d97fd-76f6-466d-ac80-0b0da9261fa6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FA1C9B45DBD47635DC3C2932A8FD69F067F0E391CACF2D0CB33DB2C251A02760	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-08 08:35:09.625642+00	2026-12-01 08:35:31.716915+00	2026-12-01 08:35:09.625642+00
3b1eedc7-4000-48cc-8dd0-77aeaab30907	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	565DB070038CA475AB3FCFEEFDF55AC8DB0518A585BABB3568B8E71D0E03AA18	F0ED6612D43A6603A340C8E1BBEB47F9DEFE2E537587A714DB90AC62F1656706	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 14:44:52.392101+00	2026-12-01 14:53:05.543575+00	2026-12-01 14:44:52.392101+00
4ea5f2c4-322c-46c7-bca5-68e785fd047b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F0ED6612D43A6603A340C8E1BBEB47F9DEFE2E537587A714DB90AC62F1656706	BF3619CB15E52C1687335D1F40B2153A94E1CBA2155851B9A31BDF8B64F2BEA4	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 14:53:05.543575+00	2026-12-01 14:54:50.997354+00	2026-12-01 14:53:05.543575+00
59f9712b-534a-4b56-8671-2939b7418685	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BF3619CB15E52C1687335D1F40B2153A94E1CBA2155851B9A31BDF8B64F2BEA4	B7082677DEC5699CD1FE2801ED8EA0D6BDD6C0235FEE4F04C89D574031992FC7	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 14:54:50.997354+00	2026-12-01 14:55:02.538883+00	2026-12-01 14:54:50.997354+00
6b45afcb-fb16-4c4a-9d80-f70518785b3c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B7082677DEC5699CD1FE2801ED8EA0D6BDD6C0235FEE4F04C89D574031992FC7	C3E4B30B25628C69FB22A1094EF6FEAF05B82A3984151F53EDED91A3834D3F0B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 14:55:02.538883+00	2026-12-01 14:59:13.695707+00	2026-12-01 14:55:02.538883+00
2bb78898-8435-4dc1-b686-1faf47956e99	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C3E4B30B25628C69FB22A1094EF6FEAF05B82A3984151F53EDED91A3834D3F0B	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 14:59:13.695707+00	2026-12-01 15:08:26.124148+00	2026-12-01 14:59:13.695707+00
0d839fbf-fb05-4bff-87bf-8513b8f7a53f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BFEDC46FF103513E0074A51249FE68FBBFDFCB479B24D3CE77F184881032B0A2	849A082404B7592A9267DFB6F7379EE91806E3B05CF31D72AFD90A21A2FD9696	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 15:08:33.077308+00	2026-12-01 15:11:53.665191+00	2026-12-01 15:08:33.077308+00
a7173d14-ca14-4eda-b8cd-86358fe5bcb6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	849A082404B7592A9267DFB6F7379EE91806E3B05CF31D72AFD90A21A2FD9696	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 15:11:53.665191+00	2026-12-01 15:14:27.900122+00	2026-12-01 15:11:53.665191+00
931ff769-4c07-4a0d-86f3-1d693347e2ae	8010b6d4-d599-40c5-a01d-a0f425109f83	736B8D131D217FF3096729AFDB828D536EAE15B1B22FC252FC45A3C03DF1DB61	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 15:14:57.691865+00	\N	2026-12-01 15:14:57.691865+00
cf7f6e2f-7012-4055-9f20-21e1a94175a0	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	0DBF45050DDFF92BFCCCAC8DED6CA6C7DFCAB98FADCFC2060B0643A6FDF21024	637C85927397224D69CDB9ABAF8DD7DF3B141DFE0BFF8F515F45EE4D0F44BD3B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-08 15:21:00.006667+00	2026-12-02 04:49:25.185556+00	2026-12-01 15:21:00.006667+00
5d8447e3-5019-4255-a9fe-25aa50ff9950	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	637C85927397224D69CDB9ABAF8DD7DF3B141DFE0BFF8F515F45EE4D0F44BD3B	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-09 04:49:25.185556+00	2026-12-02 04:50:22.085375+00	2026-12-02 04:49:25.185556+00
f2bf7e38-6761-46db-8a90-984415de0612	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E46AE20CEA5F23C8856E8B4D46F8F3719D0756D0828FA8C28E9FCA728542481B	E00DDDAD8977B06CB931C70AD339DB3500BDEF9FB25B09A1C487087E14BF8B12	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 05:20:43.342729+00	2026-12-04 05:24:29.32932+00	2026-12-04 05:20:43.342729+00
cca2a33d-06a9-427d-8aa8-8b436f1889e2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E00DDDAD8977B06CB931C70AD339DB3500BDEF9FB25B09A1C487087E14BF8B12	830F768E7B5AE3198F2CA1A964D5B6A875E8CD8964FC588CF19F4EEBCC686EB3	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 05:24:29.32932+00	2026-12-04 05:42:41.64665+00	2026-12-04 05:24:29.32932+00
9e1c96fb-e6e0-43b7-a795-dce884df9fda	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	830F768E7B5AE3198F2CA1A964D5B6A875E8CD8964FC588CF19F4EEBCC686EB3	F9A2FDC7559BB3419517BA1A5D4BBCA45D48D4E89C411374AAA6714B5DE6D5F1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 05:42:41.64665+00	2026-12-04 05:43:13.341351+00	2026-12-04 05:42:41.64665+00
c9c36410-73d2-4f76-960e-243c4e8cbb78	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F9A2FDC7559BB3419517BA1A5D4BBCA45D48D4E89C411374AAA6714B5DE6D5F1	FA820FE76E848CBC6424BAD4633592EE3E311FE1FBAE1B79258FA5EDD9D199C9	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 05:43:13.341351+00	2026-12-04 05:44:09.752565+00	2026-12-04 05:43:13.341351+00
f170ffc8-5b89-445e-8a33-2962a65a4d23	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2DF6F68C5D7533708A33A29D44DD2A6C4A06FC009DAC27A38E2FE80017ECD34B	31F6C131C25495D8EE96A0A985A0A9033BFF34B8B8653335C90372C16722BA9A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 05:48:56.408737+00	2026-12-04 05:50:42.435359+00	2026-12-04 05:48:56.408737+00
37e26586-ef86-42d1-9802-6c775eb6f385	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FA820FE76E848CBC6424BAD4633592EE3E311FE1FBAE1B79258FA5EDD9D199C9	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 05:44:09.752565+00	2026-12-04 06:00:17.657592+00	2026-12-04 05:44:09.752565+00
15a4e00c-cc60-479b-8b74-65fa2e6c019d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	A1D111DB1DDF59C2479F49BF4640CF7C00E472D237B1D7D7449C8262C63970CE	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-28 11:23:57.323372+00	2026-12-09 07:45:59.806011+00	2026-11-21 11:23:57.323372+00
b158a1dc-ab89-4331-b5dc-108247c7c913	8010b6d4-d599-40c5-a01d-a0f425109f83	A9AAF791245D14C161DCD449490B25E736C5796E410701DC6974D1C55D3046C2	438C585BAA4A95589E4BB0F8112FEB557511B423A3838B2BDE5817FBF26BD1CC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 06:00:22.833932+00	2026-12-04 06:00:33.898469+00	2026-12-04 06:00:22.833932+00
d62557c4-560f-4a77-b5a7-3d35b0a5c53d	8010b6d4-d599-40c5-a01d-a0f425109f83	438C585BAA4A95589E4BB0F8112FEB557511B423A3838B2BDE5817FBF26BD1CC	F3929C75BD0334B1F4DF1B2D0B849B92144605316521DD7D972049FE81C897E5	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 06:00:33.898469+00	2026-12-04 06:26:05.07446+00	2026-12-04 06:00:33.898469+00
e134852d-88ee-46da-bce1-d7ea865366cc	1a62b00c-4e39-4d80-82d5-98161c17368c	B85B2051B4FA548634CF49A19AD27CDB449452318D69F4B1F644CF1B595FD1D5	2DB295A88CBA446E862E96B436453E4D6E5F5B94803AC89D5BBFF14DBE25E882	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-11 06:25:32.577643+00	2026-12-04 06:27:53.573692+00	2026-12-04 06:25:32.577643+00
0200842e-2b31-488d-92fe-c78d80d64662	8010b6d4-d599-40c5-a01d-a0f425109f83	F3929C75BD0334B1F4DF1B2D0B849B92144605316521DD7D972049FE81C897E5	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 06:26:05.07446+00	2026-12-04 06:29:45.774016+00	2026-12-04 06:26:05.07446+00
1e83b2de-4bf5-4bd5-9e97-6bff43d4696e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6E4F7191FF147D6CB941A7758D3319094E703AC1D0DCE6A5DF12C9835B10B754	6F9144814340BACC76AC85CEF1F9B30D897D1046FFC18876AB33C4847804C3DA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 06:29:48.686249+00	2026-12-04 06:45:29.647168+00	2026-12-04 06:29:48.686249+00
f0026cf5-a62b-4f66-a760-16492ff33e9e	aa0414eb-2052-4efc-bb9a-05833c6db52a	F5EF141F023B337106EC7E9BCC293A6D665261DCCA1AE970C293C4B0B93DFA31	8F05AF0D310F42362A4E52B6F85B416BD9A79BFDFC82A8C90F025D18AEDF8B1D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-11 06:26:25.58111+00	2026-12-04 06:51:48.847695+00	2026-12-04 06:26:25.58111+00
010c79f8-27c0-4666-b44a-f375b3e50a95	aa0414eb-2052-4efc-bb9a-05833c6db52a	8F05AF0D310F42362A4E52B6F85B416BD9A79BFDFC82A8C90F025D18AEDF8B1D	AD992FE217DDD8BC35068E699AA99ABA4CA06D8A25AB6DDF9E22DB3249146691	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-11 06:51:48.847695+00	2026-12-04 07:12:51.050351+00	2026-12-04 06:51:48.847695+00
c22e5e8f-4414-4ec5-aabd-46edf1a49d4b	7f73e5a2-88e4-43b5-b82e-6d4e31a1dcc8	6A25F050BDFDDC0A1D2C3F04C2959054AFC3C190A6410CB9AEA18427E108BB21	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:13:15.457894+00	\N	2026-12-04 07:13:15.457894+00
39c29806-8019-4fdd-baee-e912680ca9df	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6F9144814340BACC76AC85CEF1F9B30D897D1046FFC18876AB33C4847804C3DA	3C170E798B1DE90BD86FF44B9A933AD831AEFCF597312C0CE699F2E56FA6A236	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 06:45:29.647168+00	2026-12-04 07:16:37.573018+00	2026-12-04 06:45:29.647168+00
fe0cd026-981a-4fc8-bd62-20172316d03f	1a62b00c-4e39-4d80-82d5-98161c17368c	2DB295A88CBA446E862E96B436453E4D6E5F5B94803AC89D5BBFF14DBE25E882	80E22E2C2E6E5347AC8A4E963CA7E68BC9BDA30AAE38BBB0B79ED379E03D8B59	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-11 06:27:53.573692+00	2026-12-04 07:17:34.73024+00	2026-12-04 06:27:53.573692+00
76b2ee13-e0e7-4963-90bb-4475b92588a1	1a62b00c-4e39-4d80-82d5-98161c17368c	80E22E2C2E6E5347AC8A4E963CA7E68BC9BDA30AAE38BBB0B79ED379E03D8B59	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-11 07:17:34.73024+00	\N	2026-12-04 07:17:34.73024+00
0f022d12-ca76-4c1a-aa3e-1eb566f20a3e	aa0414eb-2052-4efc-bb9a-05833c6db52a	AD992FE217DDD8BC35068E699AA99ABA4CA06D8A25AB6DDF9E22DB3249146691	0DE14B8E4B61A7F43FA80A9D4F5411FD279A58151BE91E43DE2E298490DE5374	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-11 07:12:51.050351+00	2026-12-04 07:19:04.55384+00	2026-12-04 07:12:51.050351+00
a164d62a-0883-495b-96e3-2e7b152f93c9	aa0414eb-2052-4efc-bb9a-05833c6db52a	0DE14B8E4B61A7F43FA80A9D4F5411FD279A58151BE91E43DE2E298490DE5374	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36	::1	2026-12-11 07:19:04.55384+00	\N	2026-12-04 07:19:04.55384+00
ae0a95cf-f497-4dda-ba6f-aa846e021201	2be6c284-4589-4d04-a2fb-6701c64c8a56	B3240C5CEB5935FB3B65FF6440C966AA850FD5159D2BA6F06ACC62A064855218	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-11 07:22:48.053623+00	\N	2026-12-04 07:22:48.053623+00
2ee9dc9a-6dae-45cd-9c48-c750c7532169	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3C170E798B1DE90BD86FF44B9A933AD831AEFCF597312C0CE699F2E56FA6A236	5BF0EE51CA2A03D784615741AD5D35C1A35001E541695A34FCF638681686A840	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:16:37.573018+00	2026-12-04 07:30:40.302482+00	2026-12-04 07:16:37.573018+00
e2c438a7-60c2-41d6-bd11-f9491fb914a5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5BF0EE51CA2A03D784615741AD5D35C1A35001E541695A34FCF638681686A840	83AFC554FCD70FFC37616E185EB45FFBBC5D10CD8DBA40F8C2D657CD831B922D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:30:40.302482+00	2026-12-04 07:31:32.537943+00	2026-12-04 07:30:40.302482+00
2194f294-0fa1-4813-a62b-22b7734a72c6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	83AFC554FCD70FFC37616E185EB45FFBBC5D10CD8DBA40F8C2D657CD831B922D	8BD22BB992CEFF5CBDEBF9E36B1B6F78F3A3F4761F86D22A26604DAADA127658	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:31:32.537943+00	2026-12-04 07:32:30.07153+00	2026-12-04 07:31:32.537943+00
fb6ce61d-c861-40a2-ba33-63df4f20e77a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8BD22BB992CEFF5CBDEBF9E36B1B6F78F3A3F4761F86D22A26604DAADA127658	4CCAD381EE61FECA58459CBA35ACFBE2370756E07B345B4119BD7BDAA8526C00	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:32:30.07153+00	2026-12-04 07:33:19.303404+00	2026-12-04 07:32:30.07153+00
f90d8f34-9cba-4335-8e66-ded50811efa9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4CCAD381EE61FECA58459CBA35ACFBE2370756E07B345B4119BD7BDAA8526C00	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:33:19.303404+00	2026-12-04 07:38:52.550899+00	2026-12-04 07:33:19.303404+00
32aaa351-e13a-4741-9c9c-9f153cb3f2eb	8010b6d4-d599-40c5-a01d-a0f425109f83	AC4965CE8F6F9AF7F4FCDD4843C9804BD7DC80038F26F716475E45586CADF6FA	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:38:57.855303+00	2026-12-04 07:51:27.204955+00	2026-12-04 07:38:57.855303+00
ba1efb7f-986f-4a8c-b613-33744ba3ea0f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	83E90B39747B44AC5209CB5811C2BB2BEF1B8EB3C0C5484B75A91583E3EBCC36	ECD39527E469590AE81D8DCEA45A0B9044598BF17DA78F242F13054F6EE5A66E	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:51:34.666542+00	2026-12-04 08:10:29.65763+00	2026-12-04 07:51:34.666542+00
bc01892a-3aa4-4c51-bc71-1c7bd8f19503	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	CE59C5F949B59CD30B9AF7690F420AA9692A43AB548E98D91BB348CC95FEE209	1C4EB14C8DE25C9F70A5187A429DA82A0E0BC28CFE8CFD38D652F8FAD41D379C	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-11 12:53:25.252706+00	2026-12-04 12:53:35.157635+00	2026-12-04 12:53:25.252706+00
6d46311e-a8fe-48a8-9498-863406162644	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	39C194277D55C682835E9711D05CBC3B6622E6F4C087D884AFE26037CFC2861A	8982AA03019FC560DF62DCFFE615752E5C903C24FB7E720A99E0A664FBC5A5F3	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 15:08:05.249569+00	2026-12-07 15:29:33.235672+00	2026-12-07 15:08:05.249569+00
5c733015-ba33-4d69-ac6a-bc1b14cd704b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BD79CEDDC0FD3CED2D267C5EBC7A92CF995BE87A4FA880BC58AA700AB5AF0778	3FE39B1D7A0CD187E4C3637DEB6F170D187E4D3E67A423204C2F6AB4840A805A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 13:35:14.220601+00	2026-12-07 13:59:32.219178+00	2026-12-07 13:35:14.220601+00
3ad05f69-9ab4-4ec5-8b61-742ddf08fd23	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B9297EAF2A391C1C0E8A38C903FE8D015C393387C9CDFFAB0FFD1BBBDFD69F17	C7F51BDF48801E3A03DE531B8C1E679B2E920E79ADF3423C78F9D03AD31F70C1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:00:33.814472+00	2026-12-07 14:03:15.74706+00	2026-12-07 14:00:33.814472+00
9453c48b-4016-4685-8011-bae97b21be70	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C7F51BDF48801E3A03DE531B8C1E679B2E920E79ADF3423C78F9D03AD31F70C1	2A3427313B551A17320D0EEA41061EF79BFF4D5750168A08878CE3263EE1E338	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:03:15.74706+00	2026-12-07 14:04:10.451207+00	2026-12-07 14:03:15.74706+00
75b5585e-b65e-4628-82ef-3ee9b3981080	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2A3427313B551A17320D0EEA41061EF79BFF4D5750168A08878CE3263EE1E338	0B2E310D61B24F090E379734A888004CEDF26840EE4B1F2399096F0647E4E696	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:04:10.451207+00	2026-12-07 14:12:10.42002+00	2026-12-07 14:04:10.451207+00
f3abedbd-3478-4e01-923b-523af75f0c3c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	0B2E310D61B24F090E379734A888004CEDF26840EE4B1F2399096F0647E4E696	29E7AEEF75D48A4C4336A11B23BC55F0AA8012A8A09A004340D7684BBB9CB5B2	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:12:10.42002+00	2026-12-07 14:13:56.562544+00	2026-12-07 14:12:10.42002+00
c89d02b5-561a-41a5-9a75-816f6223fc7f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	29E7AEEF75D48A4C4336A11B23BC55F0AA8012A8A09A004340D7684BBB9CB5B2	6FD46C53C0B4E6E7D7868CB3EEE59E16BBA6B6F332DC2823700DE1C6225A56A2	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:13:56.562544+00	2026-12-07 14:14:28.459045+00	2026-12-07 14:13:56.562544+00
d0eec92a-4aad-4a63-985d-f324ac699c5f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6FD46C53C0B4E6E7D7868CB3EEE59E16BBA6B6F332DC2823700DE1C6225A56A2	211A57A15A87AD1C8520DBC5BEB2DE9B53C142C071931FDD473F0F1930A60939	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:14:28.459045+00	2026-12-07 14:46:47.965793+00	2026-12-07 14:14:28.459045+00
4e0f3795-47d5-43c3-8831-810af586f352	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	211A57A15A87AD1C8520DBC5BEB2DE9B53C142C071931FDD473F0F1930A60939	CCB71D7B1C1D48E2B0907AF20B43DF470577B32C815B951ED556486522BC8B7C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:46:47.965793+00	2026-12-07 15:07:57.958925+00	2026-12-07 14:46:47.965793+00
e70b9eed-95ee-44a9-a64f-0f957d3fe225	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	CCB71D7B1C1D48E2B0907AF20B43DF470577B32C815B951ED556486522BC8B7C	39C194277D55C682835E9711D05CBC3B6622E6F4C087D884AFE26037CFC2861A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 15:07:57.958925+00	2026-12-07 15:08:05.249569+00	2026-12-07 15:07:57.958925+00
d0a21bdd-381d-432a-acc9-95f0cbe9750a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E735FE7C640D172FD57C5E7A310EA1D13994C3ED18C0CD19D06BFAD97B8564F7	B09BDBA04E8B73A0651618772C6A67F34EFF55B72C2F1EADD025ED181FBAFDC4	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-14 15:11:34.22481+00	2026-12-07 15:38:26.614705+00	2026-12-07 15:11:34.22481+00
eab18771-7872-4bd6-ab0a-6e4ae337ea89	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B09BDBA04E8B73A0651618772C6A67F34EFF55B72C2F1EADD025ED181FBAFDC4	444DFA17E1E4A0973A59D8228D2F3F790555E9FB304F0FCE2B5A8D593713B2B7	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-14 15:38:26.614705+00	2026-12-07 15:42:04.461373+00	2026-12-07 15:38:26.614705+00
b4cc8e32-9e83-4edc-b9c4-1f18b1ae7f87	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	444DFA17E1E4A0973A59D8228D2F3F790555E9FB304F0FCE2B5A8D593713B2B7	8DF25B3FF00B86179C6D2F6047D46F7F72BF7DC2FFAC9CA0FD9474F78C092E20	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-14 15:42:04.461373+00	2026-12-07 15:42:30.97022+00	2026-12-07 15:42:04.461373+00
274416a5-ab32-4768-b21d-c4396ae537ee	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8DF25B3FF00B86179C6D2F6047D46F7F72BF7DC2FFAC9CA0FD9474F78C092E20	09F674CBEB13D4B91A2DC0C0F9402DCB11D5BAFAEBF12C5E87B29C2AFE09160B	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-14 15:42:30.97022+00	2026-12-07 15:50:26.089278+00	2026-12-07 15:42:30.97022+00
2d188d87-584b-4928-8fed-615ea7121aae	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	09F674CBEB13D4B91A2DC0C0F9402DCB11D5BAFAEBF12C5E87B29C2AFE09160B	3A6F8ED22557CD99089CBB73EF26186B10CC42155D0AC0598D6316677F812159	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-14 15:50:26.089278+00	2026-12-07 15:50:28.194418+00	2026-12-07 15:50:26.089278+00
6e82c117-c90a-4fa4-af55-157ce5aa8ee7	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8982AA03019FC560DF62DCFFE615752E5C903C24FB7E720A99E0A664FBC5A5F3	74EFCE06F36CE66437A26F87702E948C61167F4496016FA07902951D696CD281	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 15:29:33.235672+00	2026-12-08 04:48:02.314432+00	2026-12-07 15:29:33.235672+00
27495828-b3c3-4ded-bf94-f4392f7a527e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3A6F8ED22557CD99089CBB73EF26186B10CC42155D0AC0598D6316677F812159	6358EFBF5BB26A1EE819D2A580B22A8CE3D6E6866BE770CA78A4A4321E476349	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-14 15:50:28.194418+00	2026-12-08 04:53:44.615061+00	2026-12-07 15:50:28.194418+00
15357c81-f8ce-4bb2-9ce0-7c613f5f50fc	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	74EFCE06F36CE66437A26F87702E948C61167F4496016FA07902951D696CD281	9AA65661CA07048AAE09B0C7BF0F54A9DA3883CE044B02E5E3CDBDB375386D6A	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 04:48:02.314432+00	2026-12-08 13:25:59.320196+00	2026-12-08 04:48:02.314432+00
37a90ee4-be04-439e-8e8c-0673221996c6	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1C4EB14C8DE25C9F70A5187A429DA82A0E0BC28CFE8CFD38D652F8FAD41D379C	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-11 12:53:35.157635+00	2026-12-09 07:45:59.806011+00	2026-12-04 12:53:35.157635+00
89699303-d6cb-4ebe-ada8-62feec911181	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6358EFBF5BB26A1EE819D2A580B22A8CE3D6E6866BE770CA78A4A4321E476349	79CD49BD4232F32E738DF82E8F4A3F01909E22128A602F9DA6D43BECD57E62A2	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-15 04:53:44.615061+00	2026-12-08 05:52:07.614656+00	2026-12-08 04:53:44.615061+00
9f8deca1-05c4-48be-bf8c-371e78a199fb	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	79CD49BD4232F32E738DF82E8F4A3F01909E22128A602F9DA6D43BECD57E62A2	D855FFF2D8D3A4C677ED3FCB1D4575D7D0D8EFD7CEC54C42A13ED4EDAD49C0B0	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-15 05:52:07.614656+00	2026-12-08 05:52:43.217524+00	2026-12-08 05:52:07.614656+00
28877e16-6391-4420-a4c3-1410ea3b8e15	bcbaf3cb-5b56-4d95-9445-d2a90ab8629a	3B3536AB8E945020BC3F65080B83477EAE2BB4F67B96F7BD893FEF4A4371E9C4	\N	Mozilla/5.0 (Linux; Android 13; SM-A127F Build/TP1A.220624.014;) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/158.0.8127.92 Mobile Safari/537.36 Zalo android/261001905 ZaloTheme/light ZaloLanguage/vi	::1	2026-12-15 10:56:57.122971+00	\N	2026-12-08 10:56:57.122971+00
0be52411-c15c-4846-a10b-bdfd11f134cf	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9AA65661CA07048AAE09B0C7BF0F54A9DA3883CE044B02E5E3CDBDB375386D6A	2E6192D980E5527A1CD8533821B972FF1E3251B6E6E3D32B0D3D296E1A6F6A98	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 13:25:59.320196+00	2026-12-08 13:29:33.743244+00	2026-12-08 13:25:59.320196+00
4aa15786-a0b5-419b-a5b2-c51053bacc99	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2E6192D980E5527A1CD8533821B972FF1E3251B6E6E3D32B0D3D296E1A6F6A98	53AE9B0DADA494B800D9194F5198C3C15F15A9F936EB2E6ACF471BD29940B457	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 13:29:33.743244+00	2026-12-08 15:33:43.937717+00	2026-12-08 13:29:33.743244+00
1bc86247-9632-4bba-a823-87e84b6db8c4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	53AE9B0DADA494B800D9194F5198C3C15F15A9F936EB2E6ACF471BD29940B457	8F2B66C4520FE70EB3B1A884286E6A1097351C76EE767ABFF620EE00DB5199C8	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:33:43.937717+00	2026-12-08 15:33:47.075283+00	2026-12-08 15:33:43.937717+00
e3df5f55-a14f-4cc8-b984-161c5b193751	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8F2B66C4520FE70EB3B1A884286E6A1097351C76EE767ABFF620EE00DB5199C8	185BD6388D11B1021991B65D0069587EFF565A2C96CCC272C7B883D483FC7A9D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:33:47.075283+00	2026-12-08 15:33:51.40584+00	2026-12-08 15:33:47.075283+00
fae993f9-3169-4176-8e95-95e2d3d4c2b8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	185BD6388D11B1021991B65D0069587EFF565A2C96CCC272C7B883D483FC7A9D	F2B45251203B0C85B756BE851BF564D33A51D6F250770AB419CBDE56E2DF6FC8	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:33:51.40584+00	2026-12-08 15:34:34.35789+00	2026-12-08 15:33:51.40584+00
b7fca017-cb5c-4ee3-8312-0ba1f828425b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F2B45251203B0C85B756BE851BF564D33A51D6F250770AB419CBDE56E2DF6FC8	7CFC526B5F7BA1F0E6C399D83E08743E0FADA3F158B618989D30538FF5431B92	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:34:34.35789+00	2026-12-08 15:34:36.682662+00	2026-12-08 15:34:34.35789+00
cc791f10-8354-4300-a83e-771ff292654e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7CFC526B5F7BA1F0E6C399D83E08743E0FADA3F158B618989D30538FF5431B92	B1A63D84497517C7747B82E17233E2890CA638374DB2CB7E4F0B07749887384C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:34:36.682662+00	2026-12-08 15:34:45.735185+00	2026-12-08 15:34:36.682662+00
e7a6cf0f-ad9f-43e2-9384-b9596c13fa0a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B1A63D84497517C7747B82E17233E2890CA638374DB2CB7E4F0B07749887384C	FDC9ADE9E16D9D8BDE211DE9ED16CD1FD7AE5F24232CDAFBD2B91315AE58295E	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:34:45.735185+00	2026-12-08 15:42:24.222249+00	2026-12-08 15:34:45.735185+00
68fea61c-309c-4763-8e12-57e73b714d67	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FDC9ADE9E16D9D8BDE211DE9ED16CD1FD7AE5F24232CDAFBD2B91315AE58295E	4F7635794A74B65479EB0B0F43696E5A5F72887A125E6969BD7C6E1787A47A15	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:42:24.222249+00	2026-12-08 15:42:38.524479+00	2026-12-08 15:42:24.222249+00
d94a8f33-b33c-482d-bc17-d5bdb934bf6f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4F7635794A74B65479EB0B0F43696E5A5F72887A125E6969BD7C6E1787A47A15	7D128D9C16C173BD2AE915799ADF9C35B4FEAFB1C3C3CBC2601C1A9984E336C8	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:42:38.524479+00	2026-12-08 15:43:33.315515+00	2026-12-08 15:42:38.524479+00
a8574352-2c22-463e-946d-503a3d92ed5b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	7D128D9C16C173BD2AE915799ADF9C35B4FEAFB1C3C3CBC2601C1A9984E336C8	A6105E4D481AE45D26DE5D919BAE62464AB9830992FD3ACA9E3E87C2AD73B031	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:43:33.315515+00	2026-12-08 15:44:00.638534+00	2026-12-08 15:43:33.315515+00
3188896f-d10d-46ed-8d57-d7b2b0d561bf	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	A6105E4D481AE45D26DE5D919BAE62464AB9830992FD3ACA9E3E87C2AD73B031	8B3C804F2C3D7F01A3A7DB8983D0DD2CEDAAC7A27754092BE9B8DAFA58EA2CDA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:44:00.638534+00	2026-12-08 15:44:33.051853+00	2026-12-08 15:44:00.638534+00
aac0eb87-503d-4d10-b73f-e3ca30037c73	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D855FFF2D8D3A4C677ED3FCB1D4575D7D0D8EFD7CEC54C42A13ED4EDAD49C0B0	5D8170DA937AECC7A64FCB1D70AF4482F6A6EB84D2CA0C7AF388682C0C902E41	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-15 05:52:43.217524+00	2026-12-08 15:48:56.614653+00	2026-12-08 05:52:43.217524+00
c80d3f36-7c00-4ddc-ba5c-080340d09435	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5D8170DA937AECC7A64FCB1D70AF4482F6A6EB84D2CA0C7AF388682C0C902E41	FA0DCBD3CD28C1471C042914CDF4B4FFA03762B5234DB2F8D0DFB255FB46CDF0	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-15 15:48:56.614653+00	2026-12-08 16:03:56.862285+00	2026-12-08 15:48:56.614653+00
2696772e-1715-499a-ba63-3e1a2529879f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FA0DCBD3CD28C1471C042914CDF4B4FFA03762B5234DB2F8D0DFB255FB46CDF0	1A00C062454A9201CB93B30D6D1FF6EADEF1AA8616CAE70D8DF84587044EB612	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-15 16:03:56.862285+00	2026-12-09 04:43:32.742752+00	2026-12-08 16:03:56.862285+00
1343b12c-6aff-44ba-94ac-c0beb98507b9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8B3C804F2C3D7F01A3A7DB8983D0DD2CEDAAC7A27754092BE9B8DAFA58EA2CDA	C713BEDB34B38C8D7392B88D39580F1AE3B404715EC763E963A14B7019F55AA9	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 15:44:33.051853+00	2026-12-09 05:32:40.133564+00	2026-12-08 15:44:33.051853+00
b4901fbd-3962-4131-ab6a-f3bce8190bb2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C713BEDB34B38C8D7392B88D39580F1AE3B404715EC763E963A14B7019F55AA9	B5724DC06C3FFD3E6E57050D8BBC52A29671CD4AD847B18DEBF50702A784B94F	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 05:32:40.133564+00	2026-12-09 05:48:23.076815+00	2026-12-09 05:32:40.133564+00
22ee3e65-1b31-413c-a7be-d27c18679152	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E805304BE94F6444B3CD34ACA71F471F7909CE76FA21870D645892EABD2E9CCA	A814503831E14EB24FE01275B0CED953233D24AF81D75922E8E07A57A3304D95	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:48:08.92562+00	2026-12-09 05:48:30.306859+00	2026-12-09 05:48:08.92562+00
09286aee-07a5-442e-bcd2-0b1e72eee3c3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1A00C062454A9201CB93B30D6D1FF6EADEF1AA8616CAE70D8DF84587044EB612	94AADD5AD872041C5B6886B63E03E3FBA9D2E88485AD473E28FFB830FD1EBE82	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 04:43:32.742752+00	2026-12-09 07:21:34.642539+00	2026-12-09 04:43:32.742752+00
48dd54cd-97d2-4e8e-8360-971f985a76e9	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9E5D27A8D8936CE6CA7E61CA5408B37392881A42EDCD9890D6BE523078399079	6F0E13C9FFB4283251098695136440475E02088241795208925690114C52A8FC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:49:31.97458+00	2026-12-09 05:59:16.691538+00	2026-12-09 05:49:31.97458+00
a6ae9c76-9cad-4c51-853a-3e09a2195194	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B5724DC06C3FFD3E6E57050D8BBC52A29671CD4AD847B18DEBF50702A784B94F	99390FCF5BFA8DB4933ECE94194DB9596E2BD16D3FBE16D38AC86F4B015F7C83	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 05:48:23.076815+00	2026-12-09 06:04:07.083734+00	2026-12-09 05:48:23.076815+00
87642886-8411-44a2-a0e3-eeb2ceffe170	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	A814503831E14EB24FE01275B0CED953233D24AF81D75922E8E07A57A3304D95	E6570A0A971ABA4A273717EFBE5825B5C58EDD19E4A9FDA3AA1B90AA7CD6DD20	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:48:30.306859+00	2026-12-09 05:48:58.52866+00	2026-12-09 05:48:30.306859+00
28d3eb3f-2880-4e7a-a170-ada263e82fb5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E6570A0A971ABA4A273717EFBE5825B5C58EDD19E4A9FDA3AA1B90AA7CD6DD20	9E5D27A8D8936CE6CA7E61CA5408B37392881A42EDCD9890D6BE523078399079	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:48:58.52866+00	2026-12-09 05:49:31.97458+00	2026-12-09 05:48:58.52866+00
31e83d64-f94c-40ce-8835-0f561316c662	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6F0E13C9FFB4283251098695136440475E02088241795208925690114C52A8FC	C521A7E9A1C22A0AAA04E9A1729E4C07F58C2D5BCC39106BD73680668E1C67B2	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:59:16.691538+00	2026-12-09 05:59:21.005813+00	2026-12-09 05:59:16.691538+00
c3ecf85a-2d28-41a0-8c8f-a1c4f9764f09	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C521A7E9A1C22A0AAA04E9A1729E4C07F58C2D5BCC39106BD73680668E1C67B2	6C1664708A231B4D127713C9729A15FCE08D42A3F5455E00B9182115323D6A42	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:59:21.005813+00	2026-12-09 05:59:22.98173+00	2026-12-09 05:59:21.005813+00
8fe90c2b-ad8c-4e44-9190-be19b076b391	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6C1664708A231B4D127713C9729A15FCE08D42A3F5455E00B9182115323D6A42	FCD87E0FFF1EBB10355F0DEEC9FAE21A3B8F87FB83C2B3088CE7F7584DEC07E9	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:59:22.98173+00	2026-12-09 05:59:23.577605+00	2026-12-09 05:59:22.98173+00
8b675cd6-1361-4522-923f-6dcbfbc4ada4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FCD87E0FFF1EBB10355F0DEEC9FAE21A3B8F87FB83C2B3088CE7F7584DEC07E9	45F38F44154ADF2139DECEC218040C5DB144E10CEBBE5EE0B1DD4CC124EDD81D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:59:23.577605+00	2026-12-09 05:59:23.996541+00	2026-12-09 05:59:23.577605+00
60eec2bf-2f8a-4c96-9b00-d6791e72a5d4	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	45F38F44154ADF2139DECEC218040C5DB144E10CEBBE5EE0B1DD4CC124EDD81D	5181F1FB0A34860407717DEF249624DE136CA287A80F48872D5BADE048BE45A4	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:59:23.996541+00	2026-12-09 05:59:24.639758+00	2026-12-09 05:59:23.996541+00
fa757b9a-cb99-43ba-b959-7372b96548a0	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5181F1FB0A34860407717DEF249624DE136CA287A80F48872D5BADE048BE45A4	6250E619C21E812EDAC546C12B78A23BDFA178433C13CFE60B1FCC9690FB6402	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:59:24.639758+00	2026-12-09 05:59:25.36876+00	2026-12-09 05:59:24.639758+00
d2917f43-e513-45a3-b8c0-701ea820dc44	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6250E619C21E812EDAC546C12B78A23BDFA178433C13CFE60B1FCC9690FB6402	8E2B21785D0363BFAD39B8257E6D9EA76F5CF33C2342CD92BE315F4B4218E5A5	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 05:59:25.36876+00	2026-12-09 06:10:29.284933+00	2026-12-09 05:59:25.36876+00
f57c40c8-df08-4094-a6b6-4f79f2a2ef3b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8E2B21785D0363BFAD39B8257E6D9EA76F5CF33C2342CD92BE315F4B4218E5A5	F3EF7C5E34D1F2F10C55E0B2CEB53BA88A162B0B7F3C30769682F9D679C6132C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:10:29.284933+00	2026-12-09 06:11:07.053051+00	2026-12-09 06:10:29.284933+00
b9c8ca74-5704-4511-bdb9-058b2e353e79	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F3EF7C5E34D1F2F10C55E0B2CEB53BA88A162B0B7F3C30769682F9D679C6132C	098FA7065A3948866D8DB39BAC4B8BBC6C33EAB4BF2F4F9BFFDB5DDF8B24571C	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:11:07.053051+00	2026-12-09 06:15:28.414639+00	2026-12-09 06:11:07.053051+00
7026a68e-e730-4ab8-9768-3d600bec5827	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	098FA7065A3948866D8DB39BAC4B8BBC6C33EAB4BF2F4F9BFFDB5DDF8B24571C	BF641CDC4CB2CF08C52CB79076FB8EBF72F30A370A4045A997F4C9F1B019E3F3	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:15:28.414639+00	2026-12-09 06:15:37.713812+00	2026-12-09 06:15:28.414639+00
50c65274-1a04-478d-a338-17a243c3ee93	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BF641CDC4CB2CF08C52CB79076FB8EBF72F30A370A4045A997F4C9F1B019E3F3	52D8539A84C0B151B43E9758E7AD2ADC4BD8EBEDCE99B7C5DD2B569920E5D2C3	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:15:37.713812+00	2026-12-09 06:19:55.325359+00	2026-12-09 06:15:37.713812+00
82136358-2637-4c14-b8fc-8071cbf5e881	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	99390FCF5BFA8DB4933ECE94194DB9596E2BD16D3FBE16D38AC86F4B015F7C83	405036A895FB03B0EBC03E6689123F9536707B1140B80ADC6850E66041E712F5	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 06:04:07.083734+00	2026-12-09 06:22:52.226857+00	2026-12-09 06:04:07.083734+00
fcb313ab-04e1-4b97-8c37-a62646d22a02	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	52D8539A84C0B151B43E9758E7AD2ADC4BD8EBEDCE99B7C5DD2B569920E5D2C3	B66E4F5CA75881A120A274D94D37792573DE58DB5427B192E361660FA0DC45AE	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:19:55.325359+00	2026-12-09 06:23:37.683385+00	2026-12-09 06:19:55.325359+00
4fe45a29-3517-43be-9644-dddc60b85149	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B66E4F5CA75881A120A274D94D37792573DE58DB5427B192E361660FA0DC45AE	5A197D4BCB47F6FA9ACD4F74FF732D2DC1D8639F5C30F71051590400DCCF02B0	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:23:37.683385+00	2026-12-09 06:23:39.614578+00	2026-12-09 06:23:37.683385+00
c22d19cb-e482-4e60-a041-15b1db8d36bb	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	5A197D4BCB47F6FA9ACD4F74FF732D2DC1D8639F5C30F71051590400DCCF02B0	772AF259D97AC58A5DF83592D6DE5490E26D72193E54620BB2780EFE7C92FFD1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:23:39.614578+00	2026-12-09 06:23:40.292184+00	2026-12-09 06:23:39.614578+00
63bdf8fe-86ed-4eaf-9cdd-fc2dba458517	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	405036A895FB03B0EBC03E6689123F9536707B1140B80ADC6850E66041E712F5	17354D636D07642A657288DFCA5E81DC31A44CE42D91695F82679202CC0CFB40	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 06:22:52.226857+00	2026-12-09 06:25:09.006583+00	2026-12-09 06:22:52.226857+00
bde7824d-9beb-45a5-9fab-e753c9f660cd	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	17354D636D07642A657288DFCA5E81DC31A44CE42D91695F82679202CC0CFB40	0B9DF0C2B49D821F37CCB5D61F3DA47357BAE1FEBA5ECCC0BE4A1A46DD6BBCDD	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 06:25:09.006583+00	2026-12-09 06:32:17.349794+00	2026-12-09 06:25:09.006583+00
2dec4856-870f-4dc7-9ff0-1a793c552ecd	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	0B9DF0C2B49D821F37CCB5D61F3DA47357BAE1FEBA5ECCC0BE4A1A46DD6BBCDD	CD2E988C6842E14D862FCA6F90EA76B45A8118A6017927C5E5D7088C0829187E	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 06:32:17.349794+00	2026-12-09 06:50:56.118512+00	2026-12-09 06:32:17.349794+00
52dde280-e8d0-4f1c-ab90-b25b65a0e135	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	728CE11822C2911E0AED773BED1C33357E55A7EF1FE32B7EE44DE864B8E868C6	\N	Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-11-22 05:23:05.707075+00	2026-12-09 07:45:59.806011+00	2026-11-15 05:23:05.707075+00
c4b24fa5-21ba-41df-8241-2e01c55d1950	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8779FFEE1E3E7494B07B57A670ECAD47AD4F2D83BCEADBB3D5FF3998F97360E1	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	::1	2026-11-24 15:36:15.644659+00	2026-12-09 07:45:59.806011+00	2026-11-17 15:36:15.644659+00
f927165c-c9eb-4e98-9673-f948c525a1b5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	B2C31817492823FC1BBBDEEE15C10ABC0DF793BB355157E6D0A8ADC43DA6A464	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-11-25 14:17:10.833538+00	2026-12-09 07:45:59.806011+00	2026-11-18 14:17:10.833538+00
16055371-cd3f-43bf-877d-52a069beafe3	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1E689239020924E9B6899A174F44F4DFCF03E574E147E9D006753D131C4D3C85	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36	::1	2026-12-03 14:17:56.060064+00	2026-12-09 07:45:59.806011+00	2026-11-26 14:17:56.060064+00
9a86c660-74e6-436c-bc49-88cf0f9655d8	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1269F9E62D030C3DC03DF4EA1803831D850F365A4597664C3BF56FCFBB1299EF	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-10 03:38:09.180894+00	2026-12-09 07:45:59.806011+00	2026-12-03 03:38:09.180894+00
456221b8-740d-4258-9469-eb09c83de554	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	31F6C131C25495D8EE96A0A985A0A9033BFF34B8B8653335C90372C16722BA9A	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 05:50:42.435359+00	2026-12-09 07:45:59.806011+00	2026-12-04 05:50:42.435359+00
36210947-9110-40a3-899e-388ff0d544ad	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ED8A48247805FAFCC116AF65501FC9540CABBEC1344086EDF23B7F163FE2BE21	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 07:40:17.459787+00	2026-12-09 07:45:59.806011+00	2026-12-04 07:40:17.459787+00
f119a52f-dbfd-457b-8127-0cf1ac0500f5	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	ECD39527E469590AE81D8DCEA45A0B9044598BF17DA78F242F13054F6EE5A66E	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-11 08:10:29.65763+00	2026-12-09 07:45:59.806011+00	2026-12-04 08:10:29.65763+00
32cd31f9-d7b5-4bdc-94e0-6825263b0c8b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	EF494A9A0E11D3ADF538D7B76AF9D4E6A627CE43C510AFD51181E03A421E685B	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-12 14:21:28.058873+00	2026-12-09 07:45:59.806011+00	2026-12-05 14:21:28.058873+00
181d2bcb-ad41-49a0-9977-9a555aa2671b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3FE39B1D7A0CD187E4C3637DEB6F170D187E4D3E67A423204C2F6AB4840A805A	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 13:59:32.219178+00	2026-12-09 07:45:59.806011+00	2026-12-07 13:59:32.219178+00
012174ce-e19f-4d9d-a804-0f24fa442f80	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6187E802CA842EE551A36F813207F775EB592D36B5FB222A948006B3CCE5DE77	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-14 14:43:41.459421+00	2026-12-09 07:45:59.806011+00	2026-12-07 14:43:41.459421+00
d5a9d8b5-9489-48f7-8c5e-710b71a73aa7	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	76D2641420EF1CCF471AB1827E47AED4D1A52A64C7911D9C3B0B4AE51791D8A7	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-15 04:50:09.62703+00	2026-12-09 07:45:59.806011+00	2026-12-08 04:50:09.62703+00
0f127beb-4465-4396-8c6d-bf807522286d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	772AF259D97AC58A5DF83592D6DE5490E26D72193E54620BB2780EFE7C92FFD1	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0	::1	2026-12-16 06:23:40.292184+00	2026-12-09 07:45:59.806011+00	2026-12-09 06:23:40.292184+00
c282f5c4-aa16-43ab-b858-76a77e8f81ad	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	CD2E988C6842E14D862FCA6F90EA76B45A8118A6017927C5E5D7088C0829187E	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 06:50:56.118512+00	2026-12-09 07:45:59.806011+00	2026-12-09 06:50:56.118512+00
258092bd-d4c4-4eba-89f9-b7d490bc7e31	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	94AADD5AD872041C5B6886B63E03E3FBA9D2E88485AD473E28FFB830FD1EBE82	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 07:21:34.642539+00	2026-12-09 07:45:59.806011+00	2026-12-09 07:21:34.642539+00
2df55bb8-1bc1-4cd3-9f57-4cf543014518	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6EF306402E51D5DF1DA2D38A0EA173B86804DDBB9F45867B03C2BC8AD171F6C0	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 07:31:08.209204+00	2026-12-09 07:45:59.806011+00	2026-12-09 07:31:08.209204+00
44f69c41-6655-4ce1-b684-5b2391da671e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	20A8811BFAF53C3100D9FD84A365D715E403C7E03CE4EAB48537B67D27B9F742	2871656DD8C43901E2CF553B16EAAB1889AD60A94CCE75D0E6E79F3A761F1B69	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 07:47:07.207534+00	2026-12-09 08:13:44.533636+00	2026-12-09 07:47:07.207534+00
41b00a0f-d73f-4045-815b-06b38e8bdd3e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2871656DD8C43901E2CF553B16EAAB1889AD60A94CCE75D0E6E79F3A761F1B69	8FDAB3E26E8F136790E27ED131D8C4D1E89BFA5BB80A839E87149C922EDA9D70	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 08:13:44.533636+00	2026-12-09 10:34:17.561351+00	2026-12-09 08:13:44.533636+00
bee7d6c4-8a81-4199-9903-6193841fe25a	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8FDAB3E26E8F136790E27ED131D8C4D1E89BFA5BB80A839E87149C922EDA9D70	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 10:34:17.561351+00	2026-12-09 10:34:18.70935+00	2026-12-09 10:34:17.561351+00
3862aeeb-e2fe-4fd6-9cf0-45c18a5096d1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	FF36759235B0071FB0D8EA8B0F79C5A409FE324D6A420BD50B7399645A927E05	782E2C723B4806703D9CC6C9512C2D2BF939D846167838422FE870D53C641B84	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 10:38:25.919773+00	2026-12-09 10:45:14.340351+00	2026-12-09 10:38:25.919773+00
c4a96e7c-4413-4f16-baa5-292212ea0021	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	062786FFC837A3ED47E61A347FA7E7FD2BD73C95351F2E7A7FB2707ED954FF7F	434810472B0366A388EE46917D885845234758E5E5F89AFC5972FB6F1B2744DB	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 13:34:47.907443+00	2026-12-09 13:34:55.019695+00	2026-12-09 13:34:47.907443+00
0fd1ee11-9090-4bbf-ac24-29ace260a014	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	434810472B0366A388EE46917D885845234758E5E5F89AFC5972FB6F1B2744DB	3C9B854633C6703471D3D7655B08C1FC75BCF6E8F41BA2CB86B553B965A2E729	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 13:34:55.019695+00	2026-12-09 13:39:49.307132+00	2026-12-09 13:34:55.019695+00
337071e6-6fa8-4c44-913f-34a46e58035f	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3C9B854633C6703471D3D7655B08C1FC75BCF6E8F41BA2CB86B553B965A2E729	8BB352467C2C7186A68DD0A48E3537E290210167778C692C26E3A4BEF6FE6F96	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 13:39:49.307132+00	2026-12-09 13:50:57.202389+00	2026-12-09 13:39:49.307132+00
bef08ce4-6108-406a-b473-411fc4038290	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8BB352467C2C7186A68DD0A48E3537E290210167778C692C26E3A4BEF6FE6F96	EBD1E5E30DF97E76FE42F402FB062F2CB10990BB72A3EA7AA804FA020440E1C1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 13:50:57.202389+00	2026-12-09 14:00:27.907598+00	2026-12-09 13:50:57.202389+00
03227015-d4ff-4344-8781-1457501f7105	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	782E2C723B4806703D9CC6C9512C2D2BF939D846167838422FE870D53C641B84	9436D8C4C3E99F817EC623D1CDE61DA0425F57E7F02395F4345CF74747BE3093	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 10:45:14.340351+00	2026-12-09 23:37:18.628367+00	2026-12-09 10:45:14.340351+00
8b5ad573-8cdc-48d4-a13b-ab1b58f5f005	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	EBD1E5E30DF97E76FE42F402FB062F2CB10990BB72A3EA7AA804FA020440E1C1	3C01FCF734028256A2EC3726B5448AEA20B58A46CD01B79214531F86F17A43CC	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 14:00:27.907598+00	2026-12-09 14:18:27.27242+00	2026-12-09 14:00:27.907598+00
03783f59-5fb4-41e8-9961-1f156d79df76	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	3C01FCF734028256A2EC3726B5448AEA20B58A46CD01B79214531F86F17A43CC	299D6341416DDE774CF9552F5F3DED17BB1752A45AC499ADB71526DB52206051	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 14:18:27.27242+00	2026-12-09 14:21:03.182778+00	2026-12-09 14:18:27.27242+00
3933203f-e2aa-4a3b-a4c8-c46f2178a843	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	299D6341416DDE774CF9552F5F3DED17BB1752A45AC499ADB71526DB52206051	CE77C674452443A7361ED91DDA54C49CD1C8F44CA0BC15C1061E603837AF8CAA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 14:21:03.182778+00	2026-12-09 14:25:20.307068+00	2026-12-09 14:21:03.182778+00
fed2e45e-1561-4ff7-af5d-eb0f05bf2b64	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	CE77C674452443A7361ED91DDA54C49CD1C8F44CA0BC15C1061E603837AF8CAA	94B052E008438732A0C2B32D30F1213E840A9D583C067E45DE0738C126C5B3A4	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 14:25:20.307068+00	2026-12-09 14:42:22.292746+00	2026-12-09 14:25:20.307068+00
b833f05f-8ad4-4a43-9611-b2b5943a4ffc	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	94B052E008438732A0C2B32D30F1213E840A9D583C067E45DE0738C126C5B3A4	D66846DB3A9116E5D96EA00E80116569E358FBBFAC2FDBD8989A7A629C5898B5	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 14:42:22.292746+00	2026-12-09 14:42:52.908065+00	2026-12-09 14:42:22.292746+00
98cfce03-f04e-47e5-829f-aabc569beb86	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D66846DB3A9116E5D96EA00E80116569E358FBBFAC2FDBD8989A7A629C5898B5	AFEC09A6B976015528F6C78FAAE860E3CACBF120B85BEC85B843F4A0C3043892	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 14:42:52.908065+00	2026-12-09 14:56:02.167961+00	2026-12-09 14:42:52.908065+00
3c892012-743e-451b-9001-439a450cc2d1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	AFEC09A6B976015528F6C78FAAE860E3CACBF120B85BEC85B843F4A0C3043892	132C61694FEB5FC2BCBB1BAB3F27BDFC5D6147BCD55AA9707CD5BAE272CB5F43	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 14:56:02.167961+00	2026-12-09 15:01:52.982332+00	2026-12-09 14:56:02.167961+00
f38e1522-13ed-4339-a468-78dd9b32ca62	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	132C61694FEB5FC2BCBB1BAB3F27BDFC5D6147BCD55AA9707CD5BAE272CB5F43	F59289C0EA041752B69313F9CE7452933D264ECF20F22BDE4A945C0B6CCDBAF5	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:01:52.982332+00	2026-12-09 15:02:42.445211+00	2026-12-09 15:01:52.982332+00
b52d05b3-7b87-4fa0-8c81-2e183856e5bf	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	F59289C0EA041752B69313F9CE7452933D264ECF20F22BDE4A945C0B6CCDBAF5	01D8204FBC1A4F12F1E182810BB1EAA087C364B7191BAA301F7D1A97BC214D2F	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:02:42.445211+00	2026-12-09 15:15:24.639573+00	2026-12-09 15:02:42.445211+00
45039ac5-a8d0-4cf9-84f0-5be2d73fe773	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	01D8204FBC1A4F12F1E182810BB1EAA087C364B7191BAA301F7D1A97BC214D2F	1DB8F3A18DB19AE7DBA9E33CCB98F083C5CB21FF3DFE75B180914F27519D221B	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:15:24.639573+00	2026-12-09 15:20:51.529323+00	2026-12-09 15:15:24.639573+00
b59f595c-4fa3-495d-9a78-fd089da6050c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	1DB8F3A18DB19AE7DBA9E33CCB98F083C5CB21FF3DFE75B180914F27519D221B	E6734359F566B7ABE070CC8D4C06C074AAED47771869BAC1ADD0B01910C802CA	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:20:51.529323+00	2026-12-09 15:27:52.665266+00	2026-12-09 15:20:51.529323+00
f4ed41b6-25ea-453d-a1cf-a50e6d8615d1	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E6734359F566B7ABE070CC8D4C06C074AAED47771869BAC1ADD0B01910C802CA	4C9A5694B2B17AF98587441FBB49990955FF1EA440A10F5F3CEE342270C5C2BE	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:27:52.665266+00	2026-12-09 15:30:10.699354+00	2026-12-09 15:27:52.665266+00
e08aae0c-0acb-469f-aae6-8c0363c3f3bd	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	4C9A5694B2B17AF98587441FBB49990955FF1EA440A10F5F3CEE342270C5C2BE	D91A728C36258D1B7372E16795F626C62409257ED46BEA8DFA60E4B31717EFC0	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:30:10.699354+00	2026-12-09 15:33:01.966217+00	2026-12-09 15:30:10.699354+00
75f01b3c-3041-406a-8c16-6ec8d7f0841c	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	D91A728C36258D1B7372E16795F626C62409257ED46BEA8DFA60E4B31717EFC0	DC34BE9240951C944BE8AE6420580F3890BA63544C23E5DDC2BC0F944ED6AEC3	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:33:01.966217+00	2026-12-09 15:35:15.516452+00	2026-12-09 15:33:01.966217+00
7119adda-c3be-49b2-814e-239ecf8a1d4b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	9436D8C4C3E99F817EC623D1CDE61DA0425F57E7F02395F4345CF74747BE3093	8C1C7FE4CD1F24478B1D981673B05C80E75E6F50D00A9FE08CD3B7734DE4C98B	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 23:37:18.628367+00	2026-12-09 23:37:24.996722+00	2026-12-09 23:37:18.628367+00
e5cc885e-2ba6-44c5-a7ec-05d743f40b5e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	8C1C7FE4CD1F24478B1D981673B05C80E75E6F50D00A9FE08CD3B7734DE4C98B	6B5DC70EDE8051E98CCA11DD70E0C2730BA37D6C442240663E9F6FAC634726DE	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-16 23:37:24.996722+00	2026-12-10 02:25:27.12686+00	2026-12-09 23:37:24.996722+00
e2d27e4b-4758-4a5d-9686-3a0a067a8c47	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	6B5DC70EDE8051E98CCA11DD70E0C2730BA37D6C442240663E9F6FAC634726DE	2D2555F154EEEA4217A7E3E177176728D8740754579D3D65BBAFD939EC4F4890	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-17 02:25:27.12686+00	2026-12-10 02:26:03.378635+00	2026-12-10 02:25:27.12686+00
105d1435-4fd4-4f6c-8ee0-d3ca73d5a6ea	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	2D2555F154EEEA4217A7E3E177176728D8740754579D3D65BBAFD939EC4F4890	E657FFC66F5D40EE527C0C6FF4FCFA186CE34AA2F791E3613DFC0C8A0FE76156	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-17 02:26:03.378635+00	2026-12-10 05:33:59.218876+00	2026-12-10 02:26:03.378635+00
eced9011-f2ec-49d0-b314-23cf292e4f80	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	E657FFC66F5D40EE527C0C6FF4FCFA186CE34AA2F791E3613DFC0C8A0FE76156	AD6427AB498067378B3751440938A27D03C08B16A6CA7FBA647AAF51BC2787F6	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-17 05:33:59.218876+00	2026-12-10 07:52:59.580531+00	2026-12-10 05:33:59.218876+00
4cde33b3-1e49-42cf-b195-bcf3c2bf757b	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	AD6427AB498067378B3751440938A27D03C08B16A6CA7FBA647AAF51BC2787F6	\N	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36	::1	2026-12-17 07:52:59.580531+00	2026-12-10 07:55:11.197461+00	2026-12-10 07:52:59.580531+00
6557e764-0c80-4c3c-8636-9dab0eddc87d	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	DC34BE9240951C944BE8AE6420580F3890BA63544C23E5DDC2BC0F944ED6AEC3	C34981188BA64E363597D61B5782563F578D9CF92769FBF1B4D9114798006A4D	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	::1	2026-12-16 15:35:15.516452+00	2026-12-10 12:42:00.532097+00	2026-12-09 15:35:15.516452+00
a37b96af-31a6-4dc4-bb29-81f19f9caf66	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	C34981188BA64E363597D61B5782563F578D9CF92769FBF1B4D9114798006A4D	BB5BC9998DFBF356C2D9228011E9E2CD3A62434CDD57E42E6D86BAA0147E3114	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Safari/537.36	::1	2026-12-17 12:42:00.532097+00	2026-12-10 13:03:03.377876+00	2026-12-10 12:42:00.532097+00
5c07f8a7-1e9a-4b51-baad-14380042069e	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	BB5BC9998DFBF356C2D9228011E9E2CD3A62434CDD57E42E6D86BAA0147E3114	63A77A874DE95B7458F20E60EE4CF754292FCA803C4ABC47EC36674C0A3F03BB	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Safari/537.36	::1	2026-12-17 13:03:03.377876+00	2026-12-10 14:54:58.97733+00	2026-12-10 13:03:03.377876+00
8473c94b-311d-4a43-9a00-0777fa33ddc2	5477b2aa-f5e6-45f5-bf77-689fc6da7a6e	63A77A874DE95B7458F20E60EE4CF754292FCA803C4ABC47EC36674C0A3F03BB	\N	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Safari/537.36	::1	2026-12-17 14:54:58.97733+00	\N	2026-12-10 14:54:58.97733+00
\.


--
-- TOC entry 4198 (class 0 OID 17735)
-- Dependencies: 385
-- Data for Name: san_pham; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.san_pham (id, danh_muc_id, thuong_hieu_id, ten, slug, mo_ta, chat_lieu, doi_tuong, trang_thai, noi_bat, ngay_tao, ngay_cap_nhat) FROM stdin;
ed42066b-3a48-4f95-a618-4c27043ec782	c0dcf4b4-ba43-4bc4-a598-4c2cd061d434	bb0fa881-314d-4bed-91bf-93d145b87fd6	Đầm dự tiệc ngắn	dam-du-tiec-ngan	\N	\N	nu	dang_ban	t	2026-12-09 15:14:55.306482+00	2026-12-09 15:15:18.925518+00
44f8ffff-f1e3-4c96-aa51-4ed44f2acbe0	4dae4201-1912-43c0-bc00-69da586291e9	bb0fa881-314d-4bed-91bf-93d145b87fd6	Áo thun Basic 2026	ao-thun-basic-premium	Áo thun cotton cao cấp.	Cotton 100%	unisex	dang_ban	t	2026-11-02 15:17:02.078816+00	2026-11-06 07:24:23.073112+00
ec5f1281-d9e7-4e77-b400-63af1b676a9e	ce518f9f-6c04-47c1-8ed0-2c29786e0354	bb0fa881-314d-4bed-91bf-93d145b87fd6	Áo polo nam	ao-polo-nam	Áo thun polo nam màu xanh navy, thoáng mát, phong cách, hiện đại	Cotton 100%	nam	dang_ban	t	2026-11-06 08:44:09.341291+00	2026-11-06 08:44:40.310401+00
491250a5-37a0-4e1c-8d91-9878337c5086	4dae4201-1912-43c0-bc00-69da586291e9	bb0fa881-314d-4bed-91bf-93d145b87fd6	Áo thun dài tay dáng ôm kèm khăn choàng cổ	ao-thun-dai-tay-dang-om-kem-khan-choang-co	Áo thun dài tay dáng ôm kèm khăn choàng cổ	Cotton 100%	nu	dang_ban	t	2026-11-06 09:04:37.558334+00	2026-11-06 09:05:44.324158+00
ddcef301-1008-4965-b747-0a6f5aeb6ba0	1b5ba09b-76d3-4226-b70c-84f15dd7b9a2	bb0fa881-314d-4bed-91bf-93d145b87fd6	Áo sơ mi nữ	ao-so-mi-nu	Áo sơ mi nữ được làm từ 100% cotton thoáng mát.	Cotton 100%	nu	dang_ban	t	2026-11-06 08:56:43.801939+00	2026-11-06 11:59:48.959281+00
26f8c00a-8dc9-4026-9f70-3ff1bfbf2e6a	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	bb0fa881-314d-4bed-91bf-93d145b87fd6	Set áo sơ mi + quần jean	set-ao-so-mi-quan-jean	\N	Cotton 100%	unisex	dang_ban	t	2026-11-06 12:06:35.211221+00	2026-11-06 12:06:41.221356+00
c1b53769-784f-4365-b1ae-173aedbadf2e	4dae4201-1912-43c0-bc00-69da586291e9	deb15946-49da-4a74-85df-93126d577f30	Áo trễ vai	ao-tre-vai	\N	Cotton 100%	nu	dang_ban	t	2026-11-08 06:30:35.430508+00	2026-11-08 06:32:49.336251+00
a5f7becc-e9aa-4650-97bf-431636728324	d24f7e84-c3e1-4867-b3c1-93b196ac199c	bb0fa881-314d-4bed-91bf-93d145b87fd6	Quần jean nữ	quan-jean-nu	\N	Vải denim	nu	dang_ban	t	2026-11-06 12:12:19.335616+00	2026-11-08 06:33:24.445488+00
d64f24b1-db18-4c40-9ef2-3f8acfb2ddf7	1b5ba09b-76d3-4226-b70c-84f15dd7b9a2	bb0fa881-314d-4bed-91bf-93d145b87fd6	Áo sơ mi trắng	ao-so-mi-trang	Áo sơ mi trắng dành cho nam	Cotton 100%	nam	dang_ban	t	2026-11-06 08:49:44.97501+00	2026-11-08 06:33:45.422223+00
9561ebd1-3a07-4265-a8e1-d77fde8bc50a	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	8a8e9480-248e-42b6-8838-d3c40f1b7839	Set áo khoác + quần xanh trẻ trung	set-ao-khoac-quan-xanh-tre-trung	\N	Cotton	unisex	dang_ban	t	2026-11-09 06:39:39.048397+00	2026-11-09 06:39:57.162586+00
d8093fe4-f473-4e4d-8520-9506913779f3	7f3652e9-b6b4-44e6-806e-0f9174f6c571	e4be3abb-f15b-4381-8fb9-fb9c8fc14644	Giày Nike Air Force 1 Low LE GS All White	giay-nike-air-force-1-low-le-gs-all-white	\N	Da cao cấp	unisex	dang_ban	t	2026-11-09 07:03:01.736969+00	2026-11-09 07:05:17.517615+00
e6ed22ae-c975-4128-823c-7c1c8f11f664	007b0c26-ee82-4ec8-bc8b-ab893b4efd26	a5ff2d8d-9407-4df2-9c1a-54e3a5edd4ee	Áo khoác local brand	ao-khoac-local-brand	Xu hướng diện những chiếc áo khoác local brand cực chất, cool ngầu đang dần được các bạn trẻ ưa chuộng.	Dù cao cấp	nam	dang_ban	t	2026-11-10 07:30:36.241563+00	2026-11-10 07:31:15.199931+00
0525568e-e405-4064-946a-27fa381b1b89	007b0c26-ee82-4ec8-bc8b-ab893b4efd26	a5ff2d8d-9407-4df2-9c1a-54e3a5edd4ee	DSW CROP BOMBER JACKET CLASSY - DẠ HỒNG	dsw-crop-bomber-jacket-classy-da-hong	Áo bomber da báo croptop - Crop Bomber Jacket Classy - Dạ Hồng , hứa hẹn mang đến trải nghiệm thời trang đột phá và trở thành mảnh ghép hoàn hảo cho phong cách đường phố của bạn.	Nỉ dày	unisex	dang_ban	t	2026-11-10 07:44:37.929896+00	2026-11-10 07:45:10.676869+00
08ca8ddd-0afc-4965-978f-9b50a2d9d8dd	007b0c26-ee82-4ec8-bc8b-ab893b4efd26	a5ff2d8d-9407-4df2-9c1a-54e3a5edd4ee	DSW D TRACK BOMBER JACKET	dsw-d-track-bomber-jacket	D Track Bomber Jacket của Davies mang đến một phiên bản mới mẻ, tạo nên sự cân bằng giữa thời trang và công năng. Đây là lựa chọn lý tưởng cho những ai muốn giữ chất ngầu ngay cả khi xuống phố trong tiết trời lạnh.	Vải dù lạnh	unisex	dang_ban	t	2026-11-10 07:52:21.848257+00	2026-11-10 07:54:27.904936+00
671bf33e-c380-4778-b35e-390c4216b5cc	7f3652e9-b6b4-44e6-806e-0f9174f6c571	57f65943-9a58-4b44-a653-eb26d2a38eb1	Giày Pickleball Nam	giay-pickleball-nam	\N	\N	nam	dang_ban	t	2026-11-10 08:13:00.635057+00	2026-11-10 08:13:43.917822+00
5f45bd51-4e61-4392-9176-78cdbc0a70e1	7f3652e9-b6b4-44e6-806e-0f9174f6c571	a013df00-5ac6-48e4-97c2-ba368039c0f2	Giày thể thao nam - Adidas Grand Court trắng	giay-the-thao-nam-adidas-grand-court-trang	Mẫu giày Adidas Grand Court này có thiết kế cổ điển với đặc trưng Adidas và lớp đệm Cloudfoam Comfort, mang lại cảm giác êm ái và thoải mái cho đôi chân	Da cao cấp	unisex	dang_ban	t	2026-11-10 08:21:39.541836+00	2026-11-10 08:22:52.186597+00
7e205ca8-e239-4ff6-acac-ba62439fcd60	1fe56fe4-2b0c-4cc1-85b8-c2d096efc75b	\N	Mũ lưỡi trai golf TaylorMade	mu-luoi-trai-golf-taylormade	Thiết kế gọn nhẹ kết hợp quai điều chỉnh phía sau giúp phù hợp với nhiều kích cỡ đầu, là lựa chọn lý tưởng cho cả luyện tập, thi đấu và sử dụng hằng ngày.	Vải	unisex	dang_ban	t	2026-11-10 08:27:48.429884+00	2026-11-10 08:29:02.079476+00
9548886d-48d1-480a-99f8-9f03fc22abe9	1fe56fe4-2b0c-4cc1-85b8-c2d096efc75b	ac32ef5c-2ea6-438e-ac3b-6b1626de6bf7	Nón vành mùa hè	non-vanh-mua-he	\N	Vải cotton	nu	dang_ban	t	2026-11-10 08:33:33.855936+00	2026-11-10 08:34:05.257386+00
95430f27-6bae-467a-96da-95aeaa271ddf	7f3652e9-b6b4-44e6-806e-0f9174f6c571	6287e23f-c4d8-46aa-9a1f-874060b2922b	Giày thể thao Palermo	giay-the-thao-palermo	Thời trang lưu trữ chính là PUMA Palermo. Giày terrace cổ điển này được xây dựng dựa trên di sản của PUMA	Da cao cấp	unisex	dang_ban	t	2026-11-11 03:09:50.26111+00	2026-11-11 03:10:41.518752+00
612e064e-377c-43c3-a5c9-fe1c392da286	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	015867a3-4a05-413a-850c-d4ddcd0307f7	Áo khoác mỏng + váy xanh	ao-khoac-mong-vay-xanh	\N	Cotton thoáng mát	nu	dang_ban	t	2026-12-09 05:55:05.414278+00	2026-12-09 05:56:35.686332+00
1aac4a8b-d237-4911-b68a-ecd5b4f26825	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	8a8e9480-248e-42b6-8838-d3c40f1b7839	Áo vest nữ thanh lịch	ao-vest-nu-thanh-lich	\N	Cotton	nu	dang_ban	t	2026-12-09 06:09:46.814278+00	2026-12-09 06:10:21.804306+00
a5057248-f867-494f-9356-17da5a589261	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	ac32ef5c-2ea6-438e-ac3b-6b1626de6bf7	Set váy lụa + áo khoác thanh lịch	set-vay-lua-ao-khoac-thanh-lich	\N	Cotton, lụa	nu	dang_ban	t	2026-12-09 06:14:33.220663+00	2026-12-09 06:15:46.532984+00
1cfdc977-9e7b-429c-a5a5-2cba3d298383	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	deb15946-49da-4a74-85df-93126d577f30	Áo khoác da + quần jean ống loe	ao-khoac-da-quan-jean-ong-loe	\N	Da cừu	nu	nhap	t	2026-12-09 06:17:22.824562+00	2026-12-09 06:17:22.824562+00
0ab71a93-5f47-4348-b7d7-85df67705c72	7440fe1e-89fc-4f7a-afff-489cd009e45d	8a8e9480-248e-42b6-8838-d3c40f1b7839	Set đầm hoa xanh	set-dam-hoa-xanh	\N	cotton	nu	dang_ban	t	2026-12-09 14:53:01.105358+00	2026-12-09 14:53:16.207891+00
1d8ce036-ab49-4b5a-abe2-13aad71217a8	7440fe1e-89fc-4f7a-afff-489cd009e45d	bb0fa881-314d-4bed-91bf-93d145b87fd6	Đầm dự tiệc	set-tieu-thu	\N	Cotton	nu	dang_ban	t	2026-12-09 14:48:30.323354+00	2026-12-09 15:02:38.81263+00
6365926c-67d8-4bce-b120-db081609fa90	d24f7e84-c3e1-4867-b3c1-93b196ac199c	e8939049-6cf8-413f-96fa-ea06fb93ae7e	Quần jeans nữ ống suông lưng cao	quan-jeans-nu-ong-suong-lung-cao	QJ-18 là mẫu quần jeans ống suông năng động và cực dễ phối đồ, hơn nữa có thể mix với nhiều kiểu áo khác nhau cực trẻ trung. Quần thiết kế lưng cao, ống suông rộng với ưu điểm che mọi nhược điểm hông, đùi, bắp chân, đặc biệt giấu nhẹm khuyết điểm chân cong. Quần có độ dày vừa phải nên khi mặc rất thoải mái, hai túi lớn tiện lợi, gam màu xanh jean ưa chuộng. Áo sơ mi, áo kiểu nữ hay cả những mẫu áo thun, baby tee, croptop và giày sneaker + quần jeans ống rộng luôn là công thức đơn giản nhưng đảm bảo là sẽ luôn mang lại cảm giác thoải mái, trẻ trung cho người mặc, ai cũng có thể mặc đẹp, chị em rất nên tham khảo nhé.	Jean cao cấp	nu	dang_ban	t	2026-11-11 03:17:04.13318+00	2026-11-11 03:17:19.270379+00
b19c67dc-9735-479f-8783-54f08b634bc2	d24f7e84-c3e1-4867-b3c1-93b196ac199c	e8939049-6cf8-413f-96fa-ea06fb93ae7e	Quần Jeans denim	quan-jeans-denim	Quần dáng ống vảy, loe nhẹ, không có đường may dưới gấu, tạo phong cách phóng khoáng, tự do cho mẫu quần này. Quần jeans ống vảy, mang theo làn sóng retro và tinh thần tự do của thập niên 70. FORMAT đã làm mới chiếc quần biểu tượng ấy bằng chất liệu mềm mại, màu sắc trầm ổn mang theo hơi hướng tối giản hoá. Chiếc quần jeans ống loe nhà FORMAT nhờ vậy mà trở nên dễ phối hơn, dù vẫn mang trong mình chút hoài niệm từ những thập niên xưa.	Jean cao cấp	nu	dang_ban	t	2026-11-11 03:30:06.744342+00	2026-11-11 03:31:18.25555+00
bad6e322-add7-4b26-af3f-7bbfc060e3ce	7440fe1e-89fc-4f7a-afff-489cd009e45d	bb0fa881-314d-4bed-91bf-93d145b87fd6	Set áo tay phồng + đầm dài xinh	set-ao-tay-phong-dam-dai-xinh	\N	Cotton	nu	dang_ban	t	2026-12-10 13:04:23.356356+00	2026-12-10 13:04:48.637472+00
1f3af348-2489-4590-b751-fffa293dff03	de060b5c-c6ec-40e2-b10c-9861463415a3	bb0fa881-314d-4bed-91bf-93d145b87fd6	Quần tây công sở nữ màu đen	quan-tay-cong-so-nu-mau-den	Trong tủ đồ công sở không thể nào thiếu đi những chiếc quần tây ống suông cơ bản như QCS04-16, bởi đây là item cực dễ phối đồ và lúc nào cũng mang đến sự chỉn chu cần có nơi văn phòng. Quần được may từ chất liệu thun tuyết dày dặn đứng form mà không gây cảm giác nóng nực khó chịu. Quần có form suông, cạp cao vừa phải rất tôn chân, hai túi lớn rộng rãi tiện lợi, nút quần cũng được thiết kế độc đáo. Mẫu quần được phối kèm với áo sơ mi, áo kiểu công sở tạo nên những set đồ đậm chất văn phòng chỉn chu và tinh tế.	Thun tuyết	nu	dang_ban	f	2026-11-11 03:36:07.040887+00	2026-11-11 03:36:19.100596+00
f05c7524-c69e-47b6-9b0b-88a14726ce7e	de060b5c-c6ec-40e2-b10c-9861463415a3	bb0fa881-314d-4bed-91bf-93d145b87fd6	Quần ống rộng vải tuytxi dáng suông dài	quan-ong-rong-vai-tuytxi-dang-suong-dai	Quần ống rộng dáng suông dài, cạp rời, khóa trước, cúc, túi chéo/túi cơi giả. Quần ống rộng dáng suông dài mang đến vẻ ngoài hiện đại và thanh lịch với thiết kế túi chéo tiện dụng tạo điểm nhấn tinh tế. Màu đen dễ phối giúp sản phẩm phù hợp với nhiều phong cách từ công sở đến dạo phố. Kiểu dáng ống rộng giúp tạo cảm giác thoải mái khi mặc đồng thời mang lại vẻ ngoài thon gọn và cân đối. Có thể kết hợp quần cùng áo sơ mi, áo kiểu hoặc áo blazer để tạo phong cách thanh lịch và chuyên nghiệp. Phối cùng giày cao gót hoặc giày bệt sẽ giúp hoàn thiện set đồ phù hợp cho đi làm, đi chơi hoặc các buổi gặp gỡ.	Vải tuytxi: 77% Polyester, 18% Rayon, 5% Spandex	nu	dang_ban	t	2026-11-11 03:40:18.681077+00	2026-11-11 03:40:29.180977+00
70337e9c-e16d-4afc-af4b-1e98ce2b3592	de060b5c-c6ec-40e2-b10c-9861463415a3	015867a3-4a05-413a-850c-d4ddcd0307f7	Quần âu nam 1ly công sở cao cấp	quan-au-nam-1ly-cong-so-cao-cap	Thiết kế đứng dáng mang đến cho phái mạnh phong cách lịch lãm, nam tính.	Vải cao cấp	nam	dang_ban	t	2026-11-11 03:45:46.823272+00	2026-11-11 03:45:59.634498+00
1509889f-85f0-4ae7-ba88-79587d3c1e07	de060b5c-c6ec-40e2-b10c-9861463415a3	bb0fa881-314d-4bed-91bf-93d145b87fd6	Quần Tây Nam City Straight Form Straight	quan-tay-nam-city-straight-form-straight	Một hướng công sở mới từ ICONDENIM dành cho Gen Z — gọn gàng để đi làm, form dáng rộng rãi, thoải mái để mặc cả ngày và linh hoạt cho nhiều lịch trình. Đủ các lựa chọn từ sơ mi, quần tây, quần kaki.	95% Polyester và 5% Spandex	nam	dang_ban	t	2026-11-11 03:51:15.791328+00	2026-11-11 03:51:45.095618+00
b84667a6-e053-4932-bc1d-697741ec91f8	f288e9e7-911b-4a55-b379-ce7189e77969	e8939049-6cf8-413f-96fa-ea06fb93ae7e	Quần jeans nam ống suông form straight	quan-jeans-nam-ong-suong-form-straight	Mẫu quần jeans nam form straight là sản phẩm với kiểu dáng thời thượng và chất liệu cao cấp, mang đến vẻ đẹp tinh tế và cuốn hút cho người mặc. Bên cạnh đó, sản phẩm còn tích hợp một số tính năng đặc biệt mà bạn không nên bỏ qua	Chất liệu Denim	nam	dang_ban	t	2026-11-11 03:55:26.82989+00	2026-11-11 03:55:43.209424+00
0c450994-4ec4-4cfa-8951-8ad6452c7881	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	6287e23f-c4d8-46aa-9a1f-874060b2922b	Áo sơ mi cổ sâu + quần đen ống suông	ao-so-mi-co-sau-quan-den-ong-suong	\N	Cotton	nu	dang_ban	t	2026-12-09 06:05:40.53916+00	2026-12-09 06:06:07.704144+00
466bb0a6-15ae-4409-92db-346fd15c1ac5	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	cc93c919-0b10-4ac5-b43e-ca8950480086	Set jean basic	set-jean-basic	\N	Jean	nu	dang_ban	t	2026-12-09 14:42:24.205815+00	2026-12-09 14:42:47.211747+00
44408d42-0db5-47e0-9c4a-85bd8f27fe92	9f924c6b-8faa-4ec6-addf-794294b35d61	bb0fa881-314d-4bed-91bf-93d145b87fd6	Đầm đỏ dự tiệc dáng xòe phối nơ vai	dam-do-du-tiec-dang-xoe-phoi-no-vai	Một mẫu đầm trẻ trung nhưng không kém phần quyến rũ cho quý cô vào dịp tiệc tùng cuối năm là đây - thiết kế đầm đỏ KK165-33. Mẫu đầm được ứng dụng bằng chất liệu tơ si 2 da mềm mại, nhưng không quá rũ, giúp toàn mẫu váy vẫn giữ nguyên phom rập một cách chỉnh chu. Thoải mái nhưng vẫn phải vòng nào ra vòng đó, mẫu đầm đỏ dự tiệc KK165-33 may với dáng ôm sát vừa vặn ngực, eo, xòe nhẹ từ eo cao đến qua gối, nên dù nàng mũm mĩm hay cò hương cũng đều diện đẹp mà vẫn thoải mái mỗi khi di chuyển hay đi xe. Điểm xuyến cho mẫu đầm đỏ đẹp này là chi tiết nơ bản to được đính một bên vai, kết hợp với đường xếp ly nhỏ trải dài rộng đến ngực. Với gam màu đỏ đơn sắc tôn da nổi bật người mặc, thì việc chọn diện cho những ngày lễ, ngày tiệc tùng sắp đến là một gợi ý hay nàng không thể nào bỏ qua.	Tơ si 2 da	nu	dang_ban	t	2026-11-11 03:59:10.866652+00	2026-11-11 03:59:27.684833+00
f15494b9-0f2a-423d-bfb3-4962f67a7c6d	9f924c6b-8faa-4ec6-addf-794294b35d61	bb0fa881-314d-4bed-91bf-93d145b87fd6	Đầm đỏ dự tiệc dáng xòe cổ cutout	dam-do-du-tiec-dang-xoe-co-cutout	Tết là dịp của những chiếc váy đầm đỏ lên ngôi. Mẫu đầm HL26-18 chỉ sử dụng gam màu đỏ đơn sắc nhưng cũng làm cho người mặc trở nên cuốn hút và nổi bật. Chi tiết đắt giá tạo nên chiếc đầm đẹp là thiết kế cổ sơ mi cut-out độc đáo tạo điểm nhấn lạ mắt, dáng đầm ôm ngực vừa vặn, chiết eo tôn lên đường cong và tùng váy xòe qua gối tạo độ phồng khiến vóc dáng trở nên gọn gàng và thon thả. Chất liệu tăm đanh mềm mại, nhưng không rũ, giữ được phom dáng chỉnh chu và đẹp mắt. Với chiếc đầm đỏ đẹp này cho dù nàng có mũm mĩm thì cũng sẽ tôn lên được đường cong vốn có của mình. Nàng chỉ cần phối cùng chiếc túi xách đơn giản và đôi giày cao gót cùng màu, sẽ có ngay outfit thật sang trọng và thu hút rồi đấy.	Tăm đanh	nu	dang_ban	t	2026-11-11 04:02:56.166181+00	2026-11-11 04:03:09.115758+00
8301bfae-f569-4fef-921b-2023f3aff041	635f054a-1c57-46fc-b66f-658dc86105a2	3a80b9eb-2c04-4f29-acff-075df77df2f1	Chân váy Dior Mid-Length Skirt Black Wool and Silk	chan-vay-dior-mid-length-skirt-black-wool-and-silk	SẢN PHẨM CAO CẤP NHẤT CHUẨN AUTHENTIC	Crepe Couture (65% Virgin Wool, 35% Silk) Stretch georgette lining (91% Viscose, 9% Elastane)	nu	dang_ban	t	2026-11-11 04:13:45.807208+00	2026-11-11 04:14:02.640563+00
1a7d3cf0-3835-4583-8f39-f22bd410358b	635f054a-1c57-46fc-b66f-658dc86105a2	cc93c919-0b10-4ac5-b43e-ca8950480086	Chân váy xếp ly xòe chữ a	chan-vay-xep-ly-xoe-chu-a	Chân váy chữ a luôn là thiết kế được nhiều cô nàng công sở săn đón bởi sự thoải mái, đồng thời đáp ứng được tiêu chí lịch sự, chỉn chu nơi văn phòng. Đây cũng chính là lý do K&K Fashion luôn update những chiếc chân váy công sở dáng xòe nhẹ chữ a như CV06-07. Ưu điểm nổi bật của mẫu chân váy này là thiết kế đơn giản, màu sắc trung tính mang đến vẻ đẹp thanh lịch. Được may từ chất vải carolan dày dặn vừa phải và co giãn nhẹ, tạo độ phồng hợp lý cùng chiều dài qua gối nên chân váy dễ dàng kết hợp cùng những items khác. Dù có được mix&match như thế nào thì chân váy xòe chữ a dáng dài CV06-07 vẫn có thể giúp nàng mặc đẹp cả môi trường công sở hay xuống phố dạo chơi cùng bạn.	Carolan	nu	dang_ban	t	2026-11-11 04:17:58.059214+00	2026-11-11 04:18:10.255437+00
e385bd6f-47cb-41fa-ab80-fdb94887bff1	9f924c6b-8faa-4ec6-addf-794294b35d61	cc93c919-0b10-4ac5-b43e-ca8950480086	Đầm Xòe Dạo Phố Lụa Dài Cổ Xéo	dam-xoe-dao-pho-lua-dai-co-xeo	Đầm xòe dạo phố lụa dài cổ xéo mang đến cảm hứng về một nàng quý cô bước đi thật chậm, thật đẹp, và luôn biết cách khiến mình tỏa sáng một cách tinh tế. Sản phẩm dành cho cô nàng yêu phong cách thanh lịch hiện đại, thích vẻ đẹp tối giản.	Lụa	nu	dang_ban	t	2026-11-11 04:24:15.837572+00	2026-11-11 04:26:14.777948+00
d2075e13-b6e4-438e-89eb-16c46687cf83	c0dcf4b4-ba43-4bc4-a598-4c2cd061d434	cc93c919-0b10-4ac5-b43e-ca8950480086	Chân Váy Ngắn Nữ Dệt Kim Xếp Ly Cạp Rộng	chan-vay-ngan-nu-det-kim-xep-ly-cap-rong	Chân váy ngắn nữ dệt kim mang phong cách trẻ trung và nữ tính, dễ dàng phối cùng áo thun, áo sơ mi hoặc áo dệt kim để tạo nhiều outfit đa dạng. Thiết kế đơn giản nhưng tinh tế, phù hợp cho cả đi học, đi làm và đi chơi.	Chất liệu Acrylic	nu	dang_ban	t	2026-11-11 04:29:10.5177+00	2026-11-11 04:29:21.604595+00
4350237b-13fe-4547-a20c-dde6bffde6b7	c0dcf4b4-ba43-4bc4-a598-4c2cd061d434	cc93c919-0b10-4ac5-b43e-ca8950480086	Chân Váy Jean Dáng Ngắn	chan-vay-jean-dang-ngan	Phong Cách Hàn Quốc, Form Chuẩn Đẹp Mặc Tôn Dáng, Hàng Loại 1	Jean	nu	dang_ban	t	2026-11-11 04:33:21.509693+00	2026-11-11 04:33:36.083369+00
bdac1e53-9570-4036-b4ee-a366858cc8c7	c0dcf4b4-ba43-4bc4-a598-4c2cd061d434	cc93c919-0b10-4ac5-b43e-ca8950480086	DKMV Autumn Dress	dkmv-autumn-dress	Trẻ trung năng động	Vải cao cấp	\N	dang_ban	t	2026-11-11 04:38:05.042861+00	2026-11-11 04:38:20.697586+00
b496d4ff-8076-42a0-83e5-d138bf7e7379	c0dcf4b4-ba43-4bc4-a598-4c2cd061d434	cc93c919-0b10-4ac5-b43e-ca8950480086	DKMV Allly Dress	dkmv-allly-dress	Dịu dàng nữ tính	Vải cao cấp	nu	dang_ban	t	2026-11-11 04:41:10.79039+00	2026-11-11 04:41:20.851273+00
ac8b9d58-b165-40f4-aa04-4f7ac9fe720a	4dae4201-1912-43c0-bc00-69da586291e9	cc93c919-0b10-4ac5-b43e-ca8950480086	DKMV Glinda Top	dkmv-glinda-top	Năng động hiện đại	Vải	nu	dang_ban	f	2026-11-11 04:44:18.551275+00	2026-11-11 04:44:47.985685+00
27847a47-21c1-4bd3-b6c8-d807d06d67c8	c0dcf4b4-ba43-4bc4-a598-4c2cd061d434	cc93c919-0b10-4ac5-b43e-ca8950480086	DKMV Caroline Dress - Tweed Be	dkmv-caroline-dress-tweed-be	Dịu Dàng nữ tính	Tăm	nu	dang_ban	t	2026-11-11 04:48:16.55423+00	2026-11-11 04:48:45.906849+00
732d846f-9b75-48fd-8c3b-1aa49bf437b2	ce518f9f-6c04-47c1-8ed0-2c29786e0354	03d18b70-e1a8-4210-954f-fba78c6b86a9	Áo thun nam cổ tròn in logo xanh	ao-thun-nam-co-tron-in-logo-xanh	Áo thun nam màu trắng local brand Hiddle in logo Hi xanh vừa đơn giản, vừa tinh tế, hội tụ đầy đủ 3 yếu tố “đẹp - bền - rẻ”. Vì vậy, không có một chàng trai nào có thể bỏ qua mẫu áo thun cotton cổ tròn cực xịn và đang hot hiện nay của thương hiệu Hiddle	Cotton 100%	nam	dang_ban	t	2026-11-11 04:54:06.024597+00	2026-11-11 04:54:47.368263+00
3048120a-dc19-428a-b2c3-d306fbe709d6	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	bb0fa881-314d-4bed-91bf-93d145b87fd6	Áo sơ mi kiểu nữ + váy + tất lưới	ao-so-mi-kieu-nu-vay-tat-luoi	\N	Cotton 100%	nu	dang_ban	t	2026-12-07 15:09:48.52655+00	2026-12-07 15:10:23.322255+00
e97b22ae-d6c3-4109-a081-8097d5a6ff1c	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	bb0fa881-314d-4bed-91bf-93d145b87fd6	Set áo thun 2 dây + áo khoác ngoài + quần short	set-ao-thun-2-day-ao-khoac-ngoai-quan-short	\N	Cotton	nu	dang_ban	t	2026-12-07 15:31:24.014387+00	2026-12-07 15:32:19.336591+00
d4bff391-aab6-43d5-b3e1-75bfc33d56a6	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	03d18b70-e1a8-4210-954f-fba78c6b86a9	Set váy lụa trắng + áo khoác đen khuyết cổ	set-vay-lua-trang-ao-khoac-den-khuyet-co	\N	Cotton	nu	dang_ban	t	2026-12-09 05:41:40.939051+00	2026-12-09 05:42:07.568667+00
8d256a6c-aa6a-47c4-a56f-80b603d638f8	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	e8939049-6cf8-413f-96fa-ea06fb93ae7e	Commbo áo trễ vai quần jean phong cách	commbo-ao-tre-vai-quan-jean-phong-cach	\N	Cotton, jean	nu	dang_ban	t	2026-12-09 05:46:38.303509+00	2026-12-09 05:48:23.200817+00
2d692287-6e98-4aa3-8989-5b37f20c8f00	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	a5ff2d8d-9407-4df2-9c1a-54e3a5edd4ee	Áo vàng có nơ + quần jean trẻ trung	ao-vang-co-no-quan-jean-tre-trung	\N	Cotton	nu	dang_ban	t	2026-12-09 05:51:47.717328+00	2026-12-09 05:59:10.55024+00
c0db1acc-fbc5-4426-8f4d-1712598f27f9	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	bb0fa881-314d-4bed-91bf-93d145b87fd6	Set áo quần thanh lịch cho nữ	set-ao-quan-thanh-lich-cho-nu	\N	Cotton	nu	ngung_kinh_doanh	t	2026-12-07 14:02:10.122016+00	2026-12-09 06:23:33.109311+00
8d24c1ed-1fb6-460c-be31-1d1ac23fed42	0ab1512c-c8da-4c0a-8a0c-86b8d29b161e	bb0fa881-314d-4bed-91bf-93d145b87fd6	Set áo ren lưới + váy ngắn xinh xắn	set-ao-ren-luoi-vay-ngan-xinh-xan	\N	Cotton 100%	nu	dang_ban	t	2026-12-09 05:39:16.236514+00	2026-12-09 14:44:05.244646+00
\.


--
-- TOC entry 4210 (class 0 OID 18037)
-- Dependencies: 397
-- Data for Name: san_pham_yeu_thich; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.san_pham_yeu_thich (nguoi_dung_id, san_pham_id, ngay_tao) FROM stdin;
\.


--
-- TOC entry 4206 (class 0 OID 17948)
-- Dependencies: 393
-- Data for Name: thanh_toan; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.thanh_toan (id, don_hang_id, cong_thanh_toan, phuong_thuc, so_tien, tien_te, trang_thai, ma_giao_dich_nha_cung_cap, khoa_idempotent, thoi_diem_thanh_toan, ngay_tao, ngay_cap_nhat) FROM stdin;
8d3f19c8-2b6d-4b00-acf3-14e4298e9cab	8db57ece-fc4d-40c8-b4bd-8253ce040848	\N	cod	450000.00	VND	thanh_cong	\N	\N	2026-11-04 14:44:00.791644+00	2026-11-03 15:04:09.81491+00	2026-11-04 14:44:00.791644+00
e4b00c32-b9c0-41d5-8db8-c5cefc4c352b	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	\N	cod	300000.00	VND	cho_thanh_toan	\N	\N	\N	2026-11-05 15:12:53.554102+00	2026-11-05 15:12:53.554102+00
58c7152a-e7a0-4145-8157-de34e43e8d72	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	\N	cod	310000.00	VND	thanh_cong	\N	\N	2026-11-06 12:47:36.304687+00	2026-11-05 14:00:57.37535+00	2026-11-06 12:47:36.304687+00
b12dd8de-e04c-4758-9c5a-6502f461916b	bc7076fe-62dc-429f-a30d-45f35a234227	\N	cod	210000.00	VND	cho_thanh_toan	\N	\N	\N	2026-11-06 12:49:29.297574+00	2026-11-06 12:49:29.297574+00
e8b1a31d-9a50-4907-b0a3-de3953a5effb	2175cc97-1394-44fc-a583-3bbb53269e9b	\N	cod	2399000.00	VND	cho_thanh_toan	\N	\N	\N	2026-11-13 02:10:14.939826+00	2026-11-13 02:10:14.939826+00
81e1976b-dc28-4cd0-8f25-a3a20f691d6e	64efb798-c882-43ac-abad-cec3314af928	\N	cod	389000.00	VND	cho_thanh_toan	\N	\N	\N	2026-11-20 00:59:31.554645+00	2026-11-20 00:59:31.554645+00
a21632e5-a377-43a0-818f-c5ef11699a45	3f546afe-db7e-4115-acd8-1be5d5382949	momo	momo	169000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-04 05:20:59.938924+00	2026-12-04 05:20:59.938924+00
0057a146-a986-4845-963a-d4e6a65e460d	473010d5-e953-42f6-b457-d949abe2ddea	momo	momo	219000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-04 05:43:57.032397+00	2026-12-04 05:43:57.032397+00
8703c44a-8c37-4b83-83c0-4d2b4c165f69	41c30da0-2709-4cc6-90f7-43e2cba00a77	momo	momo	289000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-04 05:44:22.86043+00	2026-12-04 05:44:22.86043+00
3d8e105f-c98b-45c9-92c8-fc505c1cb2de	d32b6753-3e6d-42f3-b24f-bdea634b3ed0	momo	momo	100000.00	VND	that_bai	1796363439549	DH202612040549081034A73DE9-1796363349346	\N	2026-12-04 05:49:08.441116+00	2026-12-04 05:50:43.292707+00
5fb0b8e1-173b-4154-a143-2e18b24b33e7	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	vietqr	chuyen_khoan	439000.00	VND	thanh_cong	\N	\N	2026-12-04 06:30:22.587696+00	2026-12-04 06:29:22.287309+00	2026-12-04 06:30:22.587696+00
eac706c8-f42d-42eb-93cc-21550878a6ec	2715409c-2ad7-429d-9909-f0f0a9d8d655	\N	cod	169000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-04 06:30:24.344643+00	2026-12-04 06:30:24.344643+00
c802da2b-f7c3-49ef-9a3e-f22e040ec7e1	bf6f08ae-8957-4299-a08b-810130583780	\N	cod	1990000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-04 07:14:43.859177+00	2026-12-04 07:14:43.859177+00
351a43da-ea64-4055-b21a-6bb0683d2c8e	2612ac2c-e5cb-4339-9345-cde777fd8d9a	\N	cod	3000000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-04 07:16:16.546335+00	2026-12-04 07:16:16.546335+00
1b6e0173-235e-4e30-a38e-7fe37f3b5d73	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	vietqr	chuyen_khoan	2200000.00	VND	thanh_cong	\N	\N	2026-12-04 07:43:02.374566+00	2026-12-04 07:41:50.908153+00	2026-12-04 07:43:02.374566+00
46ad4097-37d8-412f-be7d-c05e3a72858e	2e55fa66-abea-4ce5-8e2a-cd7ee543aaf1	vietqr	chuyen_khoan	1980000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-04 08:11:49.858242+00	2026-12-04 08:11:49.858242+00
a0319b98-61eb-4bff-8951-e4210bde7ed3	f115f11f-f7bb-49a5-a3a6-ed8ed6b988f4	vietqr	chuyen_khoan	199000.00	VND	cho_thanh_toan	\N	\N	\N	2026-12-08 10:58:04.616651+00	2026-12-08 10:58:04.616651+00
5c1ae7df-edc4-470e-b554-bcf55a9ad0b5	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	vietqr	chuyen_khoan	1088000.00	VND	thanh_cong	\N	\N	2026-12-09 14:10:57.928395+00	2026-12-09 10:43:03.516554+00	2026-12-09 14:10:57.928395+00
\.


--
-- TOC entry 4195 (class 0 OID 17702)
-- Dependencies: 382
-- Data for Name: thuong_hieu; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.thuong_hieu (id, ten, slug, mo_ta, duong_dan_logo, dang_hoat_dong, ngay_tao, ngay_cap_nhat) FROM stdin;
bb0fa881-314d-4bed-91bf-93d145b87fd6	Fashion House	fashion-house	Thương hiệu thời trang hiện đại.	\N	t	2026-11-02 13:22:47.522028+00	2026-11-02 13:22:47.522028+00
e4be3abb-f15b-4381-8fb9-fb9c8fc14644	Nike	nike	\N	\N	t	2026-11-06 12:14:29.950417+00	2026-11-06 12:14:29.950417+00
8a8e9480-248e-42b6-8838-d3c40f1b7839	Aristino	aristino	\N	\N	t	2026-11-06 12:15:13.581218+00	2026-11-06 12:15:13.581218+00
deb15946-49da-4a74-85df-93126d577f30	Yody	yody	\N	\N	t	2026-11-06 12:15:27.213593+00	2026-11-06 12:15:27.213593+00
a5ff2d8d-9407-4df2-9c1a-54e3a5edd4ee	Davies	davies	Davies là thương hiệu thời trang đường phố (streetwear) được biết đến thông qua các sản phẩm dẫn đầu về chất lượng, sáng tạo và giá hợp lý.	\N	t	2026-11-10 07:25:06.86315+00	2026-11-10 07:25:06.86315+00
a013df00-5ac6-48e4-97c2-ba368039c0f2	ADIDAS	adidas	Adidas là một trong những thương hiệu thể thao nổi tiếng và uy tín trên toàn cầu, được thành lập vào năm 1949 bởi Adolf "Adi" Dassler tại Đức. Adidas là một trong những tên tuổi hàng đầu trong ngành công nghiệp thể thao và thời trang thể thao, và nó đã đặt dấu ấn mạnh mẽ trong lĩnh vực thiết kế và sản xuất giày thể thao, quần áo, và phụ kiện thể thao.\nAdidas nổi tiếng với biểu tượng ba sọc song song trên logo của họ, cùng với biểu trưng ba lá hoa sen. Thương hiệu này luôn chú trọng vào việc phát triển và ứng dụng công nghệ mới để cung cấp cho người sử dụng sự thoải mái và hiệu suất tốt nhất trong mọi hoạt động thể thao và hằng ngày.	\N	t	2026-11-10 08:04:55.852543+00	2026-11-10 08:04:55.852543+00
57f65943-9a58-4b44-a653-eb26d2a38eb1	NEW BALANCE	new-balance	Thương hiệu được thành lập vào năm 1906 tại Boston nước Anh, người sáng lập là William J.Riley. Công ty New Balance Arch Support Company thời điểm đó được đánh giá là một trong những doanh nghiệp sản xuất giày thể thao hàng đầu trên thế giới. Những dòng sneaker huyền thoại tạo nên thương hiệu của New Balance là 574 và 996. Với phong cách thiết kế retro classic, những điểm nhấn riêng biệt của New Balance đã tạo nên sức hút mạnh mẽ đối với giới trẻ yêu thích sneaker trên toàn thế giới.	\N	t	2026-11-10 08:05:51.419053+00	2026-11-10 08:05:51.419053+00
6287e23f-c4d8-46aa-9a1f-874060b2922b	PUMA	puma	Puma là một thương hiệu thể thao quốc tế được thành lập vào năm 1948 bởi Rudolf Dassler, có trụ sở tại Herzogenaurach, Đức. Puma nổi tiếng với việc sản xuất và phân phối giày thể thao, quần áo, và phụ kiện thể thao. Thương hiệu này đã hợp tác với nhiều vận động viên nổi tiếng và đội thể thao hàng đầu trên thế giới để tạo ra những sản phẩm đột phá và hiện đại. \nVới thiết kế sáng tạo, chất lượng sản phẩm và tầm nhìn đa dạng, Puma đã trở thành một trong những thương hiệu thể thao phổ biến và ảnh hưởng nhất trên toàn cầu.	\N	t	2026-11-10 08:06:51.036102+00	2026-11-10 08:06:51.036102+00
ac32ef5c-2ea6-438e-ac3b-6b1626de6bf7	VASCARA	vascara	Tạo nên phong cách của bạn	\N	t	2026-11-10 08:31:08.440498+00	2026-11-10 08:31:08.440498+00
e8939049-6cf8-413f-96fa-ea06fb93ae7e	Lee	lee	Lee là thương hiệu thời trang denim và quần jeans huyền thoại có lịch sử hơn 135 năm đến từ Mỹ, được sáng lập bởi Henry David Lee vào năm 1889 tại Kansas. Cùng với Levi's và Wrangler, Lee tạo thành bộ ba thương hiệu denim lớn và lâu đời bậc nhất thế giới, nổi tiếng nhờ sự bền bỉ, tính ứng dụng cao và những phát minh mang tính cách mạng cho ngành thời trang.	\N	t	2026-11-11 03:13:11.259922+00	2026-11-11 03:13:11.259922+00
015867a3-4a05-413a-850c-d4ddcd0307f7	Aligro	aligro	Thời trang nam cao cấp	\N	t	2026-11-11 03:42:58.767017+00	2026-11-11 03:42:58.767017+00
3a80b9eb-2c04-4f29-acff-075df77df2f1	Dior	dior	Sản phẩm cao cấp	\N	t	2026-11-11 04:10:57.522525+00	2026-11-11 04:10:57.522525+00
cc93c919-0b10-4ac5-b43e-ca8950480086	K&K Fashion	k-k-fashion	K&K Fashion mang đến khách hàng các sản phẩm được cắt cúp tinh tế, phối màu độc đáo, sử dụng chất liệu cao cấp, cùng kỹ thuật cắt may cầu kỳ, xử lý phom dáng công phu giúp tôn lên được những đường cong quyến rũ của người phụ nữ.\n\nViệc thường xuyên cập nhật sản phẩm mới hàng tuần giúp cho khách hàng có nhiều sự lựa chọn những bộ trang phục đến sở làm phù hợp nhất mà không bị nhàm chán.	\N	t	2026-11-11 04:15:38.578212+00	2026-11-11 04:15:38.578212+00
03d18b70-e1a8-4210-954f-fba78c6b86a9	Hiddle	hiddle	Hiddle là thương quần áo nam chính hãng ra đời vào năm 2020. Đến nay, thương hiệu đã tạo được dấu ấn trên thị trường và đánh giá cao nhờ quy cách phục vụ chuyên nghiệp, sản phẩm chất lượng cao, mẫu mã đa dạng và cập nhật xu hướng một cách nhanh chóng. Đến nay, dù có tuổi đời còn mới nhưng Hiddle đã có những thành tựu đáng kể. Chỉ tính riêng nửa đầu năm 2021, số lượng sản phẩm được bán ra trên sàn thương mại điện tử Shopee của Hiddle đã vượt mức 2000 sản phẩm.	\N	t	2026-11-11 04:51:49.940066+00	2026-11-11 04:51:49.940066+00
\.


--
-- TOC entry 4189 (class 0 OID 17606)
-- Dependencies: 376
-- Data for Name: vai_tro; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vai_tro (id, ma, ten, mo_ta, ngay_tao) FROM stdin;
07a9f8b0-dabc-45ea-b335-f7cebef15b1d	khach_hang	Khách hàng	Người mua sản phẩm trên website	2026-11-02 02:05:24.385947+00
150d56ca-9242-4ef4-9d98-c0d565a3f8fc	quan_tri_vien	Quản trị viên	Người quản lý hệ thống	2026-11-02 02:05:24.385947+00
\.


--
-- TOC entry 4207 (class 0 OID 17970)
-- Dependencies: 394
-- Data for Name: van_chuyen; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.van_chuyen (id, don_hang_id, don_vi_van_chuyen, ma_van_don, trang_thai, thoi_diem_gui_hang, thoi_diem_giao_hang, ghi_chu, ngay_tao, ngay_cap_nhat) FROM stdin;
890356cb-1a48-48cd-b1d0-2877cf0e18fc	8db57ece-fc4d-40c8-b4bd-8253ce040848	GHTK	GHTK123456789	da_giao	2026-11-04 14:42:29.706122+00	2026-11-04 14:44:00.791644+00	Khách đã nhận hàng và thanh toán đủ tiền mặt.	2026-11-03 15:04:09.81491+00	2026-11-04 14:44:00.791644+00
92f271e9-b75c-4add-b649-6cac595102a1	bafc1ec7-7863-4f2f-b14c-d28a324efb3f	GHTK	DH20261105140057049AC8EEF9	da_giao	2026-11-06 12:46:52.838887+00	2026-11-06 12:47:36.304687+00	đã thanh toán	2026-11-05 14:00:57.37535+00	2026-11-06 12:47:36.304687+00
08c308bf-4128-44f5-9b08-2ada119d32d3	bc7076fe-62dc-429f-a30d-45f35a234227	\N	\N	cho_xu_ly	\N	\N	\N	2026-11-06 12:49:29.297574+00	2026-11-06 12:49:29.297574+00
86a66477-9876-42b0-a78d-b9e11d811b6e	4f6d3308-3b1d-40e9-a0ac-e24f70ec330d	GHN	DH202611051512532362045FE7	dang_giao	2026-11-06 17:33:43.241861+00	\N	đang giao	2026-11-05 15:12:53.554102+00	2026-11-06 17:34:14.602941+00
10e865d7-e667-459c-bb47-99dced496f0a	2175cc97-1394-44fc-a583-3bbb53269e9b	\N	\N	cho_xu_ly	\N	\N	\N	2026-11-13 02:10:14.939826+00	2026-11-13 02:10:14.939826+00
41b9593d-579a-4041-b193-1e8f588044a1	64efb798-c882-43ac-abad-cec3314af928	\N	\N	da_huy	\N	\N	Đơn hàng đã bị hủy. Lý do: iii	2026-11-20 00:59:31.554645+00	2026-11-20 01:00:59.951698+00
be108bbb-654b-431c-947c-2cbfafea4b69	3f546afe-db7e-4115-acd8-1be5d5382949	\N	\N	cho_xu_ly	\N	\N	\N	2026-12-04 05:20:59.938924+00	2026-12-04 05:20:59.938924+00
bfdd48f0-5dcd-4a3e-bf31-bde54dd27090	473010d5-e953-42f6-b457-d949abe2ddea	\N	\N	cho_xu_ly	\N	\N	\N	2026-12-04 05:43:57.032397+00	2026-12-04 05:43:57.032397+00
6f492988-3718-4e57-b2d7-14513236f389	41c30da0-2709-4cc6-90f7-43e2cba00a77	\N	\N	da_huy	\N	\N	Đơn hàng đã bị hủy. Lý do: lỗi thanh toán momo	2026-12-04 05:44:22.86043+00	2026-12-04 05:45:27.24947+00
099c618e-c287-4258-bbd5-2b4cf972db51	d32b6753-3e6d-42f3-b24f-bdea634b3ed0	\N	\N	cho_xu_ly	\N	\N	\N	2026-12-04 05:49:08.441116+00	2026-12-04 05:49:08.441116+00
c82d89d1-edac-4299-9aca-52ba66233a6f	8f7a5fb6-baa8-4982-bbde-906de4a4a5a7	\N	\N	cho_xu_ly	\N	\N	\N	2026-12-04 06:29:22.287309+00	2026-12-04 06:29:22.287309+00
8d82afc0-64cb-4c04-915a-eb9eb1866624	2715409c-2ad7-429d-9909-f0f0a9d8d655	\N	\N	cho_xu_ly	\N	\N	\N	2026-12-04 06:30:24.344643+00	2026-12-04 06:30:24.344643+00
52a323da-eb03-4801-b1e5-228488248fd4	2612ac2c-e5cb-4339-9345-cde777fd8d9a	\N	\N	da_huy	\N	\N	Đơn hàng đã bị hủy. Lý do: hủy	2026-12-04 07:16:16.546335+00	2026-12-04 07:32:50.263307+00
7d3aee26-a4f5-4ec6-a2df-a1a168ea80e6	bf6f08ae-8957-4299-a08b-810130583780	\N	\N	da_huy	\N	\N	Đơn hàng đã bị hủy. Lý do: `abc	2026-12-04 07:14:43.859177+00	2026-12-04 07:33:06.481739+00
fe063aba-ec40-43e1-b13e-e3ed0132ca8e	37f8ddb5-0f15-4057-b3b4-69760f33ed6d	J&T	DH20261204074150A59434BD6B	dang_giao	2026-12-04 07:44:32.858952+00	\N	tới mỹ tho	2026-12-04 07:41:50.908153+00	2026-12-04 07:44:52.08954+00
bdaaddda-5faf-4938-a337-c82fde48d17e	2e55fa66-abea-4ce5-8e2a-cd7ee543aaf1	\N	\N	cho_xu_ly	\N	\N	\N	2026-12-04 08:11:49.858242+00	2026-12-04 08:11:49.858242+00
d1ff3e1b-7d00-4612-94ec-50c50efaff34	f115f11f-f7bb-49a5-a3a6-ed8ed6b988f4	\N	\N	cho_xu_ly	\N	\N	\N	2026-12-08 10:58:04.616651+00	2026-12-08 10:58:04.616651+00
c56ae3d8-f829-4f3e-a9e6-1a33917fd295	7cdfa7b2-ddae-4324-b97c-7b69ae6f7162	J&T	DH2026120910430370C2E9F220	da_giao	2026-12-09 14:13:29.707541+00	2026-12-09 14:25:51.705965+00	đã giao	2026-12-09 10:43:03.516554+00	2026-12-09 14:25:51.705965+00
\.


--
-- TOC entry 3919 (class 2606 OID 17814)
-- Name: anh_san_pham anh_san_pham_duong_dan_luu_tru_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_duong_dan_luu_tru_key UNIQUE (duong_dan_luu_tru);


--
-- TOC entry 3921 (class 2606 OID 17812)
-- Name: anh_san_pham anh_san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3908 (class 2606 OID 17777)
-- Name: bien_the_san_pham bien_the_san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3944 (class 2606 OID 17931)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3965 (class 2606 OID 18067)
-- Name: danh_gia_san_pham danh_gia_san_pham_chi_tiet_don_hang_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_chi_tiet_don_hang_id_key UNIQUE (chi_tiet_don_hang_id);


--
-- TOC entry 3967 (class 2606 OID 18065)
-- Name: danh_gia_san_pham danh_gia_san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3884 (class 2606 OID 17693)
-- Name: danh_muc danh_muc_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_pkey PRIMARY KEY (id);


--
-- TOC entry 3886 (class 2606 OID 17695)
-- Name: danh_muc danh_muc_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_slug_key UNIQUE (slug);


--
-- TOC entry 3880 (class 2606 OID 17673)
-- Name: dia_chi_giao_hang dia_chi_giao_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dia_chi_giao_hang
    ADD CONSTRAINT dia_chi_giao_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3937 (class 2606 OID 17906)
-- Name: don_hang don_hang_ma_don_hang_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_ma_don_hang_key UNIQUE (ma_don_hang);


--
-- TOC entry 3939 (class 2606 OID 17904)
-- Name: don_hang don_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3929 (class 2606 OID 17850)
-- Name: gio_hang_chi_tiet gio_hang_chi_tiet_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT gio_hang_chi_tiet_pkey PRIMARY KEY (id);


--
-- TOC entry 3925 (class 2606 OID 17836)
-- Name: gio_hang gio_hang_nguoi_dung_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang
    ADD CONSTRAINT gio_hang_nguoi_dung_id_key UNIQUE (nguoi_dung_id);


--
-- TOC entry 3927 (class 2606 OID 17834)
-- Name: gio_hang gio_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang
    ADD CONSTRAINT gio_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3893 (class 2606 OID 17724)
-- Name: kich_co kich_co_ma_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kich_co
    ADD CONSTRAINT kich_co_ma_key UNIQUE (ma);


--
-- TOC entry 3895 (class 2606 OID 17722)
-- Name: kich_co kich_co_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kich_co
    ADD CONSTRAINT kich_co_pkey PRIMARY KEY (id);


--
-- TOC entry 3973 (class 2606 OID 18093)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_pkey PRIMARY KEY (id);


--
-- TOC entry 3961 (class 2606 OID 18019)
-- Name: lich_su_ton_kho lich_su_ton_kho_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_pkey PRIMARY KEY (id);


--
-- TOC entry 3957 (class 2606 OID 17997)
-- Name: lich_su_trang_thai_don_hang lich_su_trang_thai_don_hang_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_trang_thai_don_hang
    ADD CONSTRAINT lich_su_trang_thai_don_hang_pkey PRIMARY KEY (id);


--
-- TOC entry 3934 (class 2606 OID 17882)
-- Name: ma_giam_gia ma_giam_gia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ma_giam_gia
    ADD CONSTRAINT ma_giam_gia_pkey PRIMARY KEY (id);


--
-- TOC entry 3897 (class 2606 OID 17733)
-- Name: mau_sac mau_sac_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mau_sac
    ADD CONSTRAINT mau_sac_pkey PRIMARY KEY (id);


--
-- TOC entry 3870 (class 2606 OID 17628)
-- Name: nguoi_dung nguoi_dung_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung
    ADD CONSTRAINT nguoi_dung_pkey PRIMARY KEY (id);


--
-- TOC entry 3873 (class 2606 OID 17635)
-- Name: nguoi_dung_vai_tro nguoi_dung_vai_tro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung_vai_tro
    ADD CONSTRAINT nguoi_dung_vai_tro_pkey PRIMARY KEY (nguoi_dung_id, vai_tro_id);


--
-- TOC entry 3978 (class 2606 OID 18120)
-- Name: nhat_ky_quan_tri nhat_ky_quan_tri_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhat_ky_quan_tri
    ADD CONSTRAINT nhat_ky_quan_tri_pkey PRIMARY KEY (id);


--
-- TOC entry 3876 (class 2606 OID 17654)
-- Name: phien_dang_nhap phien_dang_nhap_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phien_dang_nhap
    ADD CONSTRAINT phien_dang_nhap_pkey PRIMARY KEY (id);


--
-- TOC entry 3878 (class 2606 OID 17656)
-- Name: phien_dang_nhap phien_dang_nhap_refresh_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phien_dang_nhap
    ADD CONSTRAINT phien_dang_nhap_refresh_token_hash_key UNIQUE (refresh_token_hash);


--
-- TOC entry 3904 (class 2606 OID 17748)
-- Name: san_pham san_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 3906 (class 2606 OID 17750)
-- Name: san_pham san_pham_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_slug_key UNIQUE (slug);


--
-- TOC entry 3963 (class 2606 OID 18042)
-- Name: san_pham_yeu_thich san_pham_yeu_thich_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham_yeu_thich
    ADD CONSTRAINT san_pham_yeu_thich_pkey PRIMARY KEY (nguoi_dung_id, san_pham_id);


--
-- TOC entry 3948 (class 2606 OID 17961)
-- Name: thanh_toan thanh_toan_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thanh_toan
    ADD CONSTRAINT thanh_toan_pkey PRIMARY KEY (id);


--
-- TOC entry 3889 (class 2606 OID 17712)
-- Name: thuong_hieu thuong_hieu_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thuong_hieu
    ADD CONSTRAINT thuong_hieu_pkey PRIMARY KEY (id);


--
-- TOC entry 3891 (class 2606 OID 17714)
-- Name: thuong_hieu thuong_hieu_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thuong_hieu
    ADD CONSTRAINT thuong_hieu_slug_key UNIQUE (slug);


--
-- TOC entry 3912 (class 2606 OID 17779)
-- Name: bien_the_san_pham uq_bien_the_id_san_pham; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT uq_bien_the_id_san_pham UNIQUE (id, san_pham_id);


--
-- TOC entry 3970 (class 2606 OID 18069)
-- Name: danh_gia_san_pham uq_danh_gia_nguoi_dung_san_pham; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT uq_danh_gia_nguoi_dung_san_pham UNIQUE (nguoi_dung_id, san_pham_id);


--
-- TOC entry 3932 (class 2606 OID 17852)
-- Name: gio_hang_chi_tiet uq_gio_hang_bien_the; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT uq_gio_hang_bien_the UNIQUE (gio_hang_id, bien_the_san_pham_id);


--
-- TOC entry 3975 (class 2606 OID 18095)
-- Name: lich_su_su_dung_ma_giam_gia uq_ma_giam_gia_don_hang; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT uq_ma_giam_gia_don_hang UNIQUE (ma_giam_gia_id, don_hang_id);


--
-- TOC entry 3866 (class 2606 OID 17616)
-- Name: vai_tro vai_tro_ma_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vai_tro
    ADD CONSTRAINT vai_tro_ma_key UNIQUE (ma);


--
-- TOC entry 3868 (class 2606 OID 17614)
-- Name: vai_tro vai_tro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vai_tro
    ADD CONSTRAINT vai_tro_pkey PRIMARY KEY (id);


--
-- TOC entry 3952 (class 2606 OID 17983)
-- Name: van_chuyen van_chuyen_don_hang_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.van_chuyen
    ADD CONSTRAINT van_chuyen_don_hang_id_key UNIQUE (don_hang_id);


--
-- TOC entry 3954 (class 2606 OID 17981)
-- Name: van_chuyen van_chuyen_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.van_chuyen
    ADD CONSTRAINT van_chuyen_pkey PRIMARY KEY (id);


--
-- TOC entry 3922 (class 1259 OID 17826)
-- Name: ix_anh_san_pham_sap_xep; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_anh_san_pham_sap_xep ON public.anh_san_pham USING btree (san_pham_id, thu_tu_hien_thi);


--
-- TOC entry 3909 (class 1259 OID 17801)
-- Name: ix_bien_the_loc_gia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bien_the_loc_gia ON public.bien_the_san_pham USING btree (gia_ban) WHERE (dang_ban = true);


--
-- TOC entry 3910 (class 1259 OID 17800)
-- Name: ix_bien_the_san_pham; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bien_the_san_pham ON public.bien_the_san_pham USING btree (san_pham_id);


--
-- TOC entry 3945 (class 1259 OID 17947)
-- Name: ix_chi_tiet_don_hang_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_chi_tiet_don_hang_don_hang ON public.chi_tiet_don_hang USING btree (don_hang_id);


--
-- TOC entry 3968 (class 1259 OID 18085)
-- Name: ix_danh_gia_san_pham; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_danh_gia_san_pham ON public.danh_gia_san_pham USING btree (san_pham_id, trang_thai, ngay_tao DESC);


--
-- TOC entry 3887 (class 1259 OID 17701)
-- Name: ix_danh_muc_cha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_danh_muc_cha ON public.danh_muc USING btree (danh_muc_cha_id);


--
-- TOC entry 3881 (class 1259 OID 17680)
-- Name: ix_dia_chi_nguoi_dung; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_dia_chi_nguoi_dung ON public.dia_chi_giao_hang USING btree (nguoi_dung_id);


--
-- TOC entry 3940 (class 1259 OID 17918)
-- Name: ix_don_hang_nguoi_dung_ngay_tao; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_don_hang_nguoi_dung_ngay_tao ON public.don_hang USING btree (nguoi_dung_id, ngay_tao DESC);


--
-- TOC entry 3941 (class 1259 OID 17919)
-- Name: ix_don_hang_trang_thai_ngay_tao; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_don_hang_trang_thai_ngay_tao ON public.don_hang USING btree (trang_thai, ngay_tao DESC);


--
-- TOC entry 3930 (class 1259 OID 17863)
-- Name: ix_gio_hang_chi_tiet_gio_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_gio_hang_chi_tiet_gio_hang ON public.gio_hang_chi_tiet USING btree (gio_hang_id);


--
-- TOC entry 3971 (class 1259 OID 18111)
-- Name: ix_lich_su_ma_giam_gia_nguoi_dung; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_ma_giam_gia_nguoi_dung ON public.lich_su_su_dung_ma_giam_gia USING btree (ma_giam_gia_id, nguoi_dung_id);


--
-- TOC entry 3958 (class 1259 OID 18035)
-- Name: ix_lich_su_ton_kho_bien_the; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_ton_kho_bien_the ON public.lich_su_ton_kho USING btree (bien_the_san_pham_id, ngay_tao DESC);


--
-- TOC entry 3959 (class 1259 OID 18036)
-- Name: ix_lich_su_ton_kho_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_ton_kho_don_hang ON public.lich_su_ton_kho USING btree (don_hang_id) WHERE (don_hang_id IS NOT NULL);


--
-- TOC entry 3955 (class 1259 OID 18008)
-- Name: ix_lich_su_trang_thai_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lich_su_trang_thai_don_hang ON public.lich_su_trang_thai_don_hang USING btree (don_hang_id, ngay_tao DESC);


--
-- TOC entry 3976 (class 1259 OID 18126)
-- Name: ix_nhat_ky_quan_tri_nguoi_thuc_hien; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_nhat_ky_quan_tri_nguoi_thuc_hien ON public.nhat_ky_quan_tri USING btree (nguoi_thuc_hien_id, ngay_tao DESC);


--
-- TOC entry 3874 (class 1259 OID 17662)
-- Name: ix_phien_dang_nhap_nguoi_dung; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_phien_dang_nhap_nguoi_dung ON public.phien_dang_nhap USING btree (nguoi_dung_id, het_han_luc DESC);


--
-- TOC entry 3899 (class 1259 OID 17761)
-- Name: ix_san_pham_danh_muc_trang_thai; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_danh_muc_trang_thai ON public.san_pham USING btree (danh_muc_id, trang_thai);


--
-- TOC entry 3900 (class 1259 OID 17763)
-- Name: ix_san_pham_ngay_tao; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_ngay_tao ON public.san_pham USING btree (ngay_tao DESC);


--
-- TOC entry 3901 (class 1259 OID 17764)
-- Name: ix_san_pham_noi_bat; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_noi_bat ON public.san_pham USING btree (noi_bat) WHERE ((noi_bat = true) AND ((trang_thai)::text = 'dang_ban'::text));


--
-- TOC entry 3902 (class 1259 OID 17762)
-- Name: ix_san_pham_thuong_hieu; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_san_pham_thuong_hieu ON public.san_pham USING btree (thuong_hieu_id);


--
-- TOC entry 3946 (class 1259 OID 17969)
-- Name: ix_thanh_toan_don_hang; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_thanh_toan_don_hang ON public.thanh_toan USING btree (don_hang_id);


--
-- TOC entry 3923 (class 1259 OID 17825)
-- Name: ux_anh_san_pham_anh_chinh; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_anh_san_pham_anh_chinh ON public.anh_san_pham USING btree (san_pham_id) WHERE (la_anh_chinh = true);


--
-- TOC entry 3913 (class 1259 OID 17798)
-- Name: ux_bien_the_chi_mau; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_chi_mau ON public.bien_the_san_pham USING btree (san_pham_id, mau_sac_id) WHERE ((kich_co_id IS NULL) AND (mau_sac_id IS NOT NULL));


--
-- TOC entry 3914 (class 1259 OID 17797)
-- Name: ux_bien_the_chi_size; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_chi_size ON public.bien_the_san_pham USING btree (san_pham_id, kich_co_id) WHERE ((kich_co_id IS NOT NULL) AND (mau_sac_id IS NULL));


--
-- TOC entry 3915 (class 1259 OID 17799)
-- Name: ux_bien_the_khong_phan_loai; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_khong_phan_loai ON public.bien_the_san_pham USING btree (san_pham_id) WHERE ((kich_co_id IS NULL) AND (mau_sac_id IS NULL));


--
-- TOC entry 3916 (class 1259 OID 17796)
-- Name: ux_bien_the_size_mau; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_size_mau ON public.bien_the_san_pham USING btree (san_pham_id, kich_co_id, mau_sac_id) WHERE ((kich_co_id IS NOT NULL) AND (mau_sac_id IS NOT NULL));


--
-- TOC entry 3917 (class 1259 OID 17795)
-- Name: ux_bien_the_sku; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_bien_the_sku ON public.bien_the_san_pham USING btree (lower((sku)::text));


--
-- TOC entry 3882 (class 1259 OID 17679)
-- Name: ux_dia_chi_mac_dinh; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_dia_chi_mac_dinh ON public.dia_chi_giao_hang USING btree (nguoi_dung_id) WHERE (la_mac_dinh = true);


--
-- TOC entry 3942 (class 1259 OID 17917)
-- Name: ux_don_hang_idempotent; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_don_hang_idempotent ON public.don_hang USING btree (nguoi_dung_id, khoa_idempotent) WHERE (khoa_idempotent IS NOT NULL);


--
-- TOC entry 3935 (class 1259 OID 17883)
-- Name: ux_ma_giam_gia_ma; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_ma_giam_gia_ma ON public.ma_giam_gia USING btree (lower((ma)::text));


--
-- TOC entry 3898 (class 1259 OID 17734)
-- Name: ux_mau_sac_ten; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_mau_sac_ten ON public.mau_sac USING btree (lower((ten)::text));


--
-- TOC entry 3871 (class 1259 OID 17629)
-- Name: ux_nguoi_dung_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_nguoi_dung_email ON public.nguoi_dung USING btree (lower((email)::text));


--
-- TOC entry 3949 (class 1259 OID 17967)
-- Name: ux_thanh_toan_idempotent; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_thanh_toan_idempotent ON public.thanh_toan USING btree (khoa_idempotent) WHERE (khoa_idempotent IS NOT NULL);


--
-- TOC entry 3950 (class 1259 OID 17968)
-- Name: ux_thanh_toan_ma_giao_dich; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ux_thanh_toan_ma_giao_dich ON public.thanh_toan USING btree (cong_thanh_toan, ma_giao_dich_nha_cung_cap) WHERE (ma_giao_dich_nha_cung_cap IS NOT NULL);


--
-- TOC entry 3989 (class 2606 OID 17820)
-- Name: anh_san_pham anh_san_pham_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE SET NULL;


--
-- TOC entry 3990 (class 2606 OID 17815)
-- Name: anh_san_pham anh_san_pham_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.anh_san_pham
    ADD CONSTRAINT anh_san_pham_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE CASCADE;


--
-- TOC entry 3986 (class 2606 OID 17785)
-- Name: bien_the_san_pham bien_the_san_pham_kich_co_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_kich_co_id_fkey FOREIGN KEY (kich_co_id) REFERENCES public.kich_co(id) ON DELETE RESTRICT;


--
-- TOC entry 3987 (class 2606 OID 17790)
-- Name: bien_the_san_pham bien_the_san_pham_mau_sac_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_mau_sac_id_fkey FOREIGN KEY (mau_sac_id) REFERENCES public.mau_sac(id) ON DELETE RESTRICT;


--
-- TOC entry 3988 (class 2606 OID 17780)
-- Name: bien_the_san_pham bien_the_san_pham_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bien_the_san_pham
    ADD CONSTRAINT bien_the_san_pham_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 3996 (class 2606 OID 17942)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE SET NULL;


--
-- TOC entry 3997 (class 2606 OID 17932)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE CASCADE;


--
-- TOC entry 3998 (class 2606 OID 17937)
-- Name: chi_tiet_don_hang chi_tiet_don_hang_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chi_tiet_don_hang
    ADD CONSTRAINT chi_tiet_don_hang_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE SET NULL;


--
-- TOC entry 4008 (class 2606 OID 18080)
-- Name: danh_gia_san_pham danh_gia_san_pham_chi_tiet_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_chi_tiet_don_hang_id_fkey FOREIGN KEY (chi_tiet_don_hang_id) REFERENCES public.chi_tiet_don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4009 (class 2606 OID 18070)
-- Name: danh_gia_san_pham danh_gia_san_pham_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE RESTRICT;


--
-- TOC entry 4010 (class 2606 OID 18075)
-- Name: danh_gia_san_pham danh_gia_san_pham_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_gia_san_pham
    ADD CONSTRAINT danh_gia_san_pham_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 3983 (class 2606 OID 17696)
-- Name: danh_muc danh_muc_danh_muc_cha_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_danh_muc_cha_id_fkey FOREIGN KEY (danh_muc_cha_id) REFERENCES public.danh_muc(id) ON DELETE SET NULL;


--
-- TOC entry 3982 (class 2606 OID 17674)
-- Name: dia_chi_giao_hang dia_chi_giao_hang_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dia_chi_giao_hang
    ADD CONSTRAINT dia_chi_giao_hang_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 3994 (class 2606 OID 17912)
-- Name: don_hang don_hang_ma_giam_gia_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_ma_giam_gia_id_fkey FOREIGN KEY (ma_giam_gia_id) REFERENCES public.ma_giam_gia(id) ON DELETE SET NULL;


--
-- TOC entry 3995 (class 2606 OID 17907)
-- Name: don_hang don_hang_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.don_hang
    ADD CONSTRAINT don_hang_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE RESTRICT;


--
-- TOC entry 3992 (class 2606 OID 17858)
-- Name: gio_hang_chi_tiet gio_hang_chi_tiet_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT gio_hang_chi_tiet_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 3993 (class 2606 OID 17853)
-- Name: gio_hang_chi_tiet gio_hang_chi_tiet_gio_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang_chi_tiet
    ADD CONSTRAINT gio_hang_chi_tiet_gio_hang_id_fkey FOREIGN KEY (gio_hang_id) REFERENCES public.gio_hang(id) ON DELETE CASCADE;


--
-- TOC entry 3991 (class 2606 OID 17837)
-- Name: gio_hang gio_hang_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.gio_hang
    ADD CONSTRAINT gio_hang_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 4011 (class 2606 OID 18101)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4012 (class 2606 OID 18096)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_ma_giam_gia_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_ma_giam_gia_id_fkey FOREIGN KEY (ma_giam_gia_id) REFERENCES public.ma_giam_gia(id) ON DELETE RESTRICT;


--
-- TOC entry 4013 (class 2606 OID 18106)
-- Name: lich_su_su_dung_ma_giam_gia lich_su_su_dung_ma_giam_gia_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_su_dung_ma_giam_gia
    ADD CONSTRAINT lich_su_su_dung_ma_giam_gia_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE RESTRICT;


--
-- TOC entry 4003 (class 2606 OID 18020)
-- Name: lich_su_ton_kho lich_su_ton_kho_bien_the_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_bien_the_san_pham_id_fkey FOREIGN KEY (bien_the_san_pham_id) REFERENCES public.bien_the_san_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 4004 (class 2606 OID 18025)
-- Name: lich_su_ton_kho lich_su_ton_kho_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE SET NULL;


--
-- TOC entry 4005 (class 2606 OID 18030)
-- Name: lich_su_ton_kho lich_su_ton_kho_nguoi_thuc_hien_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_ton_kho
    ADD CONSTRAINT lich_su_ton_kho_nguoi_thuc_hien_id_fkey FOREIGN KEY (nguoi_thuc_hien_id) REFERENCES public.nguoi_dung(id) ON DELETE SET NULL;


--
-- TOC entry 4001 (class 2606 OID 17998)
-- Name: lich_su_trang_thai_don_hang lich_su_trang_thai_don_hang_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_trang_thai_don_hang
    ADD CONSTRAINT lich_su_trang_thai_don_hang_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4002 (class 2606 OID 18003)
-- Name: lich_su_trang_thai_don_hang lich_su_trang_thai_don_hang_nguoi_thuc_hien_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_trang_thai_don_hang
    ADD CONSTRAINT lich_su_trang_thai_don_hang_nguoi_thuc_hien_id_fkey FOREIGN KEY (nguoi_thuc_hien_id) REFERENCES public.nguoi_dung(id) ON DELETE SET NULL;


--
-- TOC entry 3979 (class 2606 OID 17636)
-- Name: nguoi_dung_vai_tro nguoi_dung_vai_tro_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung_vai_tro
    ADD CONSTRAINT nguoi_dung_vai_tro_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 3980 (class 2606 OID 17641)
-- Name: nguoi_dung_vai_tro nguoi_dung_vai_tro_vai_tro_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nguoi_dung_vai_tro
    ADD CONSTRAINT nguoi_dung_vai_tro_vai_tro_id_fkey FOREIGN KEY (vai_tro_id) REFERENCES public.vai_tro(id) ON DELETE RESTRICT;


--
-- TOC entry 4014 (class 2606 OID 18121)
-- Name: nhat_ky_quan_tri nhat_ky_quan_tri_nguoi_thuc_hien_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhat_ky_quan_tri
    ADD CONSTRAINT nhat_ky_quan_tri_nguoi_thuc_hien_id_fkey FOREIGN KEY (nguoi_thuc_hien_id) REFERENCES public.nguoi_dung(id) ON DELETE SET NULL;


--
-- TOC entry 3981 (class 2606 OID 17657)
-- Name: phien_dang_nhap phien_dang_nhap_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phien_dang_nhap
    ADD CONSTRAINT phien_dang_nhap_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 3984 (class 2606 OID 17751)
-- Name: san_pham san_pham_danh_muc_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_danh_muc_id_fkey FOREIGN KEY (danh_muc_id) REFERENCES public.danh_muc(id) ON DELETE RESTRICT;


--
-- TOC entry 3985 (class 2606 OID 17756)
-- Name: san_pham san_pham_thuong_hieu_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham
    ADD CONSTRAINT san_pham_thuong_hieu_id_fkey FOREIGN KEY (thuong_hieu_id) REFERENCES public.thuong_hieu(id) ON DELETE SET NULL;


--
-- TOC entry 4006 (class 2606 OID 18043)
-- Name: san_pham_yeu_thich san_pham_yeu_thich_nguoi_dung_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham_yeu_thich
    ADD CONSTRAINT san_pham_yeu_thich_nguoi_dung_id_fkey FOREIGN KEY (nguoi_dung_id) REFERENCES public.nguoi_dung(id) ON DELETE CASCADE;


--
-- TOC entry 4007 (class 2606 OID 18048)
-- Name: san_pham_yeu_thich san_pham_yeu_thich_san_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.san_pham_yeu_thich
    ADD CONSTRAINT san_pham_yeu_thich_san_pham_id_fkey FOREIGN KEY (san_pham_id) REFERENCES public.san_pham(id) ON DELETE CASCADE;


--
-- TOC entry 3999 (class 2606 OID 17962)
-- Name: thanh_toan thanh_toan_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.thanh_toan
    ADD CONSTRAINT thanh_toan_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4000 (class 2606 OID 17984)
-- Name: van_chuyen van_chuyen_don_hang_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.van_chuyen
    ADD CONSTRAINT van_chuyen_don_hang_id_fkey FOREIGN KEY (don_hang_id) REFERENCES public.don_hang(id) ON DELETE RESTRICT;


--
-- TOC entry 4174 (class 0 OID 17802)
-- Dependencies: 387
-- Name: anh_san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.anh_san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4173 (class 0 OID 17765)
-- Dependencies: 386
-- Name: bien_the_san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.bien_the_san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4179 (class 0 OID 17920)
-- Dependencies: 392
-- Name: chi_tiet_don_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.chi_tiet_don_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4185 (class 0 OID 18053)
-- Dependencies: 398
-- Name: danh_gia_san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.danh_gia_san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4168 (class 0 OID 17681)
-- Dependencies: 381
-- Name: danh_muc; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.danh_muc ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4167 (class 0 OID 17663)
-- Dependencies: 380
-- Name: dia_chi_giao_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.dia_chi_giao_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4178 (class 0 OID 17884)
-- Dependencies: 391
-- Name: don_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.don_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4175 (class 0 OID 17827)
-- Dependencies: 388
-- Name: gio_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.gio_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4176 (class 0 OID 17842)
-- Dependencies: 389
-- Name: gio_hang_chi_tiet; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.gio_hang_chi_tiet ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4170 (class 0 OID 17715)
-- Dependencies: 383
-- Name: kich_co; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.kich_co ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4186 (class 0 OID 18086)
-- Dependencies: 399
-- Name: lich_su_su_dung_ma_giam_gia; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.lich_su_su_dung_ma_giam_gia ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4183 (class 0 OID 18009)
-- Dependencies: 396
-- Name: lich_su_ton_kho; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.lich_su_ton_kho ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4182 (class 0 OID 17989)
-- Dependencies: 395
-- Name: lich_su_trang_thai_don_hang; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.lich_su_trang_thai_don_hang ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4177 (class 0 OID 17864)
-- Dependencies: 390
-- Name: ma_giam_gia; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.ma_giam_gia ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4171 (class 0 OID 17725)
-- Dependencies: 384
-- Name: mau_sac; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.mau_sac ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4164 (class 0 OID 17617)
-- Dependencies: 377
-- Name: nguoi_dung; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.nguoi_dung ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4165 (class 0 OID 17630)
-- Dependencies: 378
-- Name: nguoi_dung_vai_tro; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.nguoi_dung_vai_tro ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4187 (class 0 OID 18112)
-- Dependencies: 400
-- Name: nhat_ky_quan_tri; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.nhat_ky_quan_tri ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4166 (class 0 OID 17646)
-- Dependencies: 379
-- Name: phien_dang_nhap; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.phien_dang_nhap ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4172 (class 0 OID 17735)
-- Dependencies: 385
-- Name: san_pham; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.san_pham ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4184 (class 0 OID 18037)
-- Dependencies: 397
-- Name: san_pham_yeu_thich; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.san_pham_yeu_thich ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4180 (class 0 OID 17948)
-- Dependencies: 393
-- Name: thanh_toan; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.thanh_toan ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4169 (class 0 OID 17702)
-- Dependencies: 382
-- Name: thuong_hieu; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.thuong_hieu ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4163 (class 0 OID 17606)
-- Dependencies: 376
-- Name: vai_tro; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.vai_tro ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4181 (class 0 OID 17970)
-- Dependencies: 394
-- Name: van_chuyen; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.van_chuyen ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4221 (class 0 OID 0)
-- Dependencies: 4219
-- Name: DATABASE postgres; Type: ACL; Schema: -; Owner: postgres
--

GRANT CREATE ON DATABASE postgres TO supabase_etl_admin;
GRANT CREATE ON DATABASE postgres TO supabase_storage_admin;
GRANT ALL ON DATABASE postgres TO dashboard_user;


--
-- TOC entry 4223 (class 0 OID 0)
-- Dependencies: 387
-- Name: TABLE anh_san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.anh_san_pham TO anon;
GRANT ALL ON TABLE public.anh_san_pham TO authenticated;
GRANT ALL ON TABLE public.anh_san_pham TO service_role;


--
-- TOC entry 4224 (class 0 OID 0)
-- Dependencies: 386
-- Name: TABLE bien_the_san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.bien_the_san_pham TO anon;
GRANT ALL ON TABLE public.bien_the_san_pham TO authenticated;
GRANT ALL ON TABLE public.bien_the_san_pham TO service_role;


--
-- TOC entry 4225 (class 0 OID 0)
-- Dependencies: 392
-- Name: TABLE chi_tiet_don_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.chi_tiet_don_hang TO anon;
GRANT ALL ON TABLE public.chi_tiet_don_hang TO authenticated;
GRANT ALL ON TABLE public.chi_tiet_don_hang TO service_role;


--
-- TOC entry 4226 (class 0 OID 0)
-- Dependencies: 398
-- Name: TABLE danh_gia_san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.danh_gia_san_pham TO anon;
GRANT ALL ON TABLE public.danh_gia_san_pham TO authenticated;
GRANT ALL ON TABLE public.danh_gia_san_pham TO service_role;


--
-- TOC entry 4227 (class 0 OID 0)
-- Dependencies: 381
-- Name: TABLE danh_muc; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.danh_muc TO anon;
GRANT ALL ON TABLE public.danh_muc TO authenticated;
GRANT ALL ON TABLE public.danh_muc TO service_role;


--
-- TOC entry 4228 (class 0 OID 0)
-- Dependencies: 380
-- Name: TABLE dia_chi_giao_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.dia_chi_giao_hang TO anon;
GRANT ALL ON TABLE public.dia_chi_giao_hang TO authenticated;
GRANT ALL ON TABLE public.dia_chi_giao_hang TO service_role;


--
-- TOC entry 4229 (class 0 OID 0)
-- Dependencies: 391
-- Name: TABLE don_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.don_hang TO anon;
GRANT ALL ON TABLE public.don_hang TO authenticated;
GRANT ALL ON TABLE public.don_hang TO service_role;


--
-- TOC entry 4230 (class 0 OID 0)
-- Dependencies: 388
-- Name: TABLE gio_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.gio_hang TO anon;
GRANT ALL ON TABLE public.gio_hang TO authenticated;
GRANT ALL ON TABLE public.gio_hang TO service_role;


--
-- TOC entry 4231 (class 0 OID 0)
-- Dependencies: 389
-- Name: TABLE gio_hang_chi_tiet; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.gio_hang_chi_tiet TO anon;
GRANT ALL ON TABLE public.gio_hang_chi_tiet TO authenticated;
GRANT ALL ON TABLE public.gio_hang_chi_tiet TO service_role;


--
-- TOC entry 4232 (class 0 OID 0)
-- Dependencies: 383
-- Name: TABLE kich_co; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.kich_co TO anon;
GRANT ALL ON TABLE public.kich_co TO authenticated;
GRANT ALL ON TABLE public.kich_co TO service_role;


--
-- TOC entry 4233 (class 0 OID 0)
-- Dependencies: 399
-- Name: TABLE lich_su_su_dung_ma_giam_gia; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.lich_su_su_dung_ma_giam_gia TO anon;
GRANT ALL ON TABLE public.lich_su_su_dung_ma_giam_gia TO authenticated;
GRANT ALL ON TABLE public.lich_su_su_dung_ma_giam_gia TO service_role;


--
-- TOC entry 4234 (class 0 OID 0)
-- Dependencies: 396
-- Name: TABLE lich_su_ton_kho; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.lich_su_ton_kho TO anon;
GRANT ALL ON TABLE public.lich_su_ton_kho TO authenticated;
GRANT ALL ON TABLE public.lich_su_ton_kho TO service_role;


--
-- TOC entry 4235 (class 0 OID 0)
-- Dependencies: 395
-- Name: TABLE lich_su_trang_thai_don_hang; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.lich_su_trang_thai_don_hang TO anon;
GRANT ALL ON TABLE public.lich_su_trang_thai_don_hang TO authenticated;
GRANT ALL ON TABLE public.lich_su_trang_thai_don_hang TO service_role;


--
-- TOC entry 4236 (class 0 OID 0)
-- Dependencies: 390
-- Name: TABLE ma_giam_gia; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.ma_giam_gia TO anon;
GRANT ALL ON TABLE public.ma_giam_gia TO authenticated;
GRANT ALL ON TABLE public.ma_giam_gia TO service_role;


--
-- TOC entry 4237 (class 0 OID 0)
-- Dependencies: 384
-- Name: TABLE mau_sac; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.mau_sac TO anon;
GRANT ALL ON TABLE public.mau_sac TO authenticated;
GRANT ALL ON TABLE public.mau_sac TO service_role;


--
-- TOC entry 4238 (class 0 OID 0)
-- Dependencies: 377
-- Name: TABLE nguoi_dung; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.nguoi_dung TO anon;
GRANT ALL ON TABLE public.nguoi_dung TO authenticated;
GRANT ALL ON TABLE public.nguoi_dung TO service_role;


--
-- TOC entry 4239 (class 0 OID 0)
-- Dependencies: 378
-- Name: TABLE nguoi_dung_vai_tro; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.nguoi_dung_vai_tro TO anon;
GRANT ALL ON TABLE public.nguoi_dung_vai_tro TO authenticated;
GRANT ALL ON TABLE public.nguoi_dung_vai_tro TO service_role;


--
-- TOC entry 4240 (class 0 OID 0)
-- Dependencies: 400
-- Name: TABLE nhat_ky_quan_tri; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.nhat_ky_quan_tri TO anon;
GRANT ALL ON TABLE public.nhat_ky_quan_tri TO authenticated;
GRANT ALL ON TABLE public.nhat_ky_quan_tri TO service_role;


--
-- TOC entry 4241 (class 0 OID 0)
-- Dependencies: 379
-- Name: TABLE phien_dang_nhap; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.phien_dang_nhap TO anon;
GRANT ALL ON TABLE public.phien_dang_nhap TO authenticated;
GRANT ALL ON TABLE public.phien_dang_nhap TO service_role;


--
-- TOC entry 4242 (class 0 OID 0)
-- Dependencies: 385
-- Name: TABLE san_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.san_pham TO anon;
GRANT ALL ON TABLE public.san_pham TO authenticated;
GRANT ALL ON TABLE public.san_pham TO service_role;


--
-- TOC entry 4243 (class 0 OID 0)
-- Dependencies: 397
-- Name: TABLE san_pham_yeu_thich; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.san_pham_yeu_thich TO anon;
GRANT ALL ON TABLE public.san_pham_yeu_thich TO authenticated;
GRANT ALL ON TABLE public.san_pham_yeu_thich TO service_role;


--
-- TOC entry 4244 (class 0 OID 0)
-- Dependencies: 393
-- Name: TABLE thanh_toan; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.thanh_toan TO anon;
GRANT ALL ON TABLE public.thanh_toan TO authenticated;
GRANT ALL ON TABLE public.thanh_toan TO service_role;


--
-- TOC entry 4245 (class 0 OID 0)
-- Dependencies: 382
-- Name: TABLE thuong_hieu; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.thuong_hieu TO anon;
GRANT ALL ON TABLE public.thuong_hieu TO authenticated;
GRANT ALL ON TABLE public.thuong_hieu TO service_role;


--
-- TOC entry 4246 (class 0 OID 0)
-- Dependencies: 376
-- Name: TABLE vai_tro; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.vai_tro TO anon;
GRANT ALL ON TABLE public.vai_tro TO authenticated;
GRANT ALL ON TABLE public.vai_tro TO service_role;


--
-- TOC entry 4247 (class 0 OID 0)
-- Dependencies: 394
-- Name: TABLE van_chuyen; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.van_chuyen TO anon;
GRANT ALL ON TABLE public.van_chuyen TO authenticated;
GRANT ALL ON TABLE public.van_chuyen TO service_role;


-- Completed on 2026-12-11 09:37:45

--
-- PostgreSQL database dump complete
--

\unrestrict hGJHPqosP2RwgOKSvEyyzbpJ7hdRaL0vTkovX3ZYhVOfYkUSjScZWirdVtlm8Oe

