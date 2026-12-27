export default function AdminVariantCreateFields({
  value,
  kichCos,
  mauSacs,
  onChange,
  skuPlaceholder,
  giaBanPlaceholder,
  giaNiemYetPlaceholder,
  includeSkuTypeText = false,
  className = "",
}) {
  const gridClassName = className
    ? `${className} grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3`
    : "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={gridClassName}>
      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          Kích cỡ
        </label>
        <select
          value={value.kichCoId}
          onChange={(event) => onChange("kichCoId", event.target.value)}
          className="field-control"
        >
          <option value="">Không chọn</option>
          {kichCos.map((kichCo) => (
            <option key={kichCo.id} value={kichCo.id}>
              {kichCo.tenHienThi}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          Màu sắc
        </label>
        <select
          value={value.mauSacId}
          onChange={(event) => onChange("mauSacId", event.target.value)}
          className="field-control"
        >
          <option value="">Không chọn</option>
          {mauSacs.map((mauSac) => (
            <option key={mauSac.id} value={mauSac.id}>
              {mauSac.ten}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          SKU <span className="text-danger">*</span>
        </label>
        <input
          type={includeSkuTypeText ? "text" : undefined}
          required
          maxLength={100}
          value={value.sku}
          onChange={(event) => onChange("sku", event.target.value)}
          placeholder={skuPlaceholder}
          className="field-control font-mono"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          Giá bán (VNĐ) <span className="text-danger">*</span>
        </label>
        <input
          type="number"
          required
          min="0"
          step="1000"
          value={value.giaBan}
          onChange={(event) => onChange("giaBan", event.target.value)}
          placeholder={giaBanPlaceholder}
          className="field-control font-mono"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          Giá niêm yết (VNĐ)
        </label>
        <input
          type="number"
          min="0"
          step="1000"
          value={value.giaNiemYet}
          onChange={(event) => onChange("giaNiemYet", event.target.value)}
          placeholder={giaNiemYetPlaceholder}
          className="field-control font-mono"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold text-ink-secondary">
          Tồn kho ban đầu <span className="text-danger">*</span>
        </label>
        <input
          type="number"
          required
          min="0"
          step="1"
          value={value.soLuongTon}
          onChange={(event) => onChange("soLuongTon", event.target.value)}
          className="field-control font-mono"
        />
      </div>
    </div>
  );
}
