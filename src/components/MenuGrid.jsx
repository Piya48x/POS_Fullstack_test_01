import React from "react";
export default function MenuGrid({ products, onAdd }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {products.map((p) => {
        const out = (p.stock ?? 0) <= 0;
        return (
          <button
            key={p.id}
            onClick={() => !out && onAdd(p)}
            disabled={out}
            className={`card p-3 text-left relative ${
              out ? "opacity-60 cursor-not-allowed" : "hover:shadow-md"
            }`}
          >
            <div className="absolute right-3 top-3 text-[10px] sm:text-xs badge">
              {out ? "หมด" : `คงเหลือ ${p.stock}`}
            </div>
            <div className="aspect-video rounded-xl bg-slate-100 mb-3 grid place-items-center overflow-hidden">
              {p.photo_url ? (
                <img
                  src={p.photo_url}
                  alt={p.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="text-slate-400 text-sm">ไม่มีรูป</div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold truncate">{p.name}</div>
                <div className="text-xs sm:text-sm text-slate-500 truncate">
                  {p.category_name}
                </div>
              </div>
              <div className="font-bold text-sm sm:text-base">
                {(+p.price).toLocaleString()}฿
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
