import React from 'react'

export default function Cart({
  items = [],
  onInc,
  onDec,
  onRemove,
  onCheckout,
  vatRate,
  setVatRate,
  discount,
  setDiscount,
}) {
  const subTotal = items.reduce((a, it) => a + it.price * it.qty, 0)
  const vatAmount = Math.round((subTotal - discount) * (vatRate / 100) * 100) / 100
  const grand = Math.max(0, Math.round((subTotal - discount + vatAmount) * 100) / 100)

  const handleCheckout = (e) => {
    // ป้องกันพฤติกรรม form submit และการ bubbling ที่อาจถูกรับไปที่ parent
    e?.preventDefault?.()
    e?.stopPropagation?.()
    if (!items?.length) return
    if (typeof onCheckout === 'function') {
      onCheckout()
    } else {
      console.warn('onCheckout is not a function, got:', onCheckout)
      alert('ไม่พบฟังก์ชัน onCheckout ที่ parent ส่งมา')
    }
  }

  return (
    <div className="card p-3 sm:p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base sm:text-lg">ตะกร้า</h3>
        <div className="text-slate-500 text-xs sm:text-sm">{items.length} รายการ</div>
      </div>

      <div className="divide-y my-2 sm:my-3">
        {items.map((it) => (
          <div key={it.id} className="py-2 flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{it.name}</div>
              <div className="text-xs text-slate-500">{it.price}฿</div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <button type="button" className="btn px-3" onClick={() => onDec(it.id)}>-</button>
              <div className="w-8 text-center">{it.qty}</div>
              <button type="button" className="btn px-3" onClick={() => onInc(it.id)}>+</button>
            </div>
            <div className="w-16 sm:w-20 text-right font-semibold">
              {(it.price * it.qty).toLocaleString()}฿
            </div>
            <button type="button" className="btn" onClick={() => onRemove(it.id)}>ลบ</button>
          </div>
        ))}
        {items.length === 0 && (
          <div className="py-6 text-center text-slate-500 text-sm">ยังไม่ได้เลือกสินค้า</div>
        )}
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">ยอดก่อนภาษี</span>
          <span className="font-semibold">{subTotal.toLocaleString()}฿</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">ส่วนลด</span>
          <input
            type="number"
            className="input max-w-[120px] text-right"
            value={discount}
            onChange={(e) => setDiscount(+e.target.value || 0)}
            name="discount"
            id="discount"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">VAT (%)</span>
          <input
            type="number"
            className="input max-w-[120px] text-right"
            value={vatRate}
            onChange={(e) => setVatRate(+e.target.value || 0)}
            name="vatRate"
            id="vatRate"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">ภาษีมูลค่าเพิ่ม</span>
          <span className="font-semibold">{vatAmount.toLocaleString()}฿</span>
        </div>
        <div className="flex items-center justify-between text-base sm:text-lg">
          <span className="text-slate-700">สุทธิ</span>
          <span className="font-bold">{grand.toLocaleString()}฿</span>
        </div>
      </div>

      <button
        type="button"                           // << สำคัญ ป้องกัน form submit
        disabled={!items?.length}
        onClick={handleCheckout}
        className="btn btn-primary w-full mt-3 relative z-10"  // z-10 กันโดน overlay ทับ
        aria-disabled={!items?.length}
      >
        ชำระเงิน / ส่งครัว
      </button>
    </div>
  )
}
