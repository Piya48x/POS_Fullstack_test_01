import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchProducts, fetchTables, placeOrder } from "../lib/api";

export default function OrderPage() {
  const { tableId } = useParams();

  // ─── Data ────────────────────────────────
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const tableName = useMemo(
    () => tables.find((t) => String(t.id) === String(tableId))?.name || tableId,
    [tables, tableId]
  );
  const table = tables.find((t) => String(t.id) === String(tableId));

  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("ทั้งหมด");
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const listWrapperRef = useRef(null);
  const sectionRefs = useRef({});

  useEffect(() => {
    (async () => {
      const [ps, ts] = await Promise.all([fetchProducts(), fetchTables()]);
      setProducts(ps);
      setTables(ts);
      setActiveCat(ps[0]?.category_name || "ทั้งหมด");
    })();
  }, []);

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(products.map((p) => p.category_name).filter(Boolean))
    );
    return ["ทั้งหมด", ...names];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? products.filter((p) => p.name.toLowerCase().includes(q))
      : products;
    if (activeCat === "ทั้งหมด") return base;
    return base.filter((p) => p.category_name === activeCat);
  }, [products, query, activeCat]);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((p) => {
      const key = p.category_name || "อื่น ๆ";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(p);
    });
    return Array.from(map.entries());
  }, [filtered]);

  // ─── Cart Logic ────────────────────────────────
  const qtyInCart = (id) => cart.find((i) => i.id === id)?.qty ?? 0;
  const add = (p) => {
    const n = qtyInCart(p.id) + 1;
    if ((p.stock ?? 0) < n) return alert("สต๊อกไม่พอ");
    setCart((c) =>
      c.find((i) => i.id === p.id)
        ? c.map((i) =>
            i.id === p.id ? { ...i, qty: i.qty + 1 } : i
          )
        : [...c, { id: p.id, name: p.name, price: +p.price, qty: 1 }]
    );
  };
  const inc = (id) =>
    setCart((c) =>
      c.map((i) =>
        i.id === id ? { ...i, qty: i.qty + 1 } : i
      )
    );
  const dec = (id) =>
    setCart((c) =>
      c.map((i) =>
        i.id === id ? { ...i, qty: Math.max(1, i.qty - 1) } : i
      )
    );
  const removeIt = (id) =>
    setCart((c) => c.filter((i) => i.id !== id));

  const subTotal = cart.reduce((a, it) => a + it.price * it.qty, 0);
  const totalQty = cart.reduce((a, it) => a + it.qty, 0);

  const checkout = async () => {
    if (!cart.length) return;
    try {
      await placeOrder({
        table_id: tableId,
        note: null,
        vat_rate: 0,
        discount: 0,
        items: cart.map((i) => ({
          product_id: i.id,
          qty: i.qty,
          price: i.price,
        })),
      });
      setCart([]);
      setIsCartOpen(false);
      alert("สั่งอาหารเรียบร้อย! กรุณารอพนักงานเสิร์ฟ 😊");
    } catch (e) {
      alert(e.message);
    }
  };

  // ─── UI ────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 font-bold grid place-items-center">
              🍵
            </div>
            <div>
              <div className="font-semibold text-base text-slate-800">
                Just-iD Café
              </div>
              <div className="text-xs text-slate-500">
                โต๊ะ {tableName}
              </div>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="overflow-x-auto flex gap-2 px-4 pb-3 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeCat === cat
                  ? "bg-amber-600 text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200 hover:border-amber-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="px-4 pb-3">
          <input
            className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm placeholder:text-slate-400"
            placeholder="ค้นหาเมนู เช่น กะเพรา, กาแฟ"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      {/* Menu List */}
      <main className="max-w-4xl mx-auto px-4 pb-28 pt-4 space-y-6">
        {grouped.map(([cat, items]) => (
          <section key={cat}>
            <h2 className="font-semibold text-slate-800 mb-3">{cat}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {items.map((p) => {
                const out = (p.stock ?? 0) <= 0;
                const q = qtyInCart(p.id);
                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="relative w-full aspect-square bg-slate-100">
                      {p.photo_url ? (
                        <img
                          src={p.photo_url}
                          alt={p.name}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <div className="grid place-items-center text-slate-400">
                          ไม่มีรูป
                        </div>
                      )}
                      {out && (
                        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm grid place-items-center text-slate-600 font-medium">
                          หมด
                        </div>
                      )}
                    </div>
                    <div className="p-3 sm:p-4 flex flex-col gap-2">
                      <div className="text-sm font-medium text-slate-800 line-clamp-2">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {(+p.price).toLocaleString()}฿
                      </div>
                      <button
                        disabled={out}
                        onClick={() => add(p)}
                        className={`mt-auto w-full py-2 rounded-lg text-sm font-medium transition ${
                          out
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                            : "bg-amber-600 text-white hover:bg-amber-700"
                        }`}
                      >
                        {q > 0 ? `เพิ่มอีก (${q})` : "เพิ่ม"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
          <button
            onClick={() => setIsCartOpen(true)}
            className="px-6 py-3 bg-amber-600 text-white rounded-full shadow-lg hover:bg-amber-700 transition flex items-center gap-3"
          >
            🛒 {totalQty} รายการ • {subTotal.toLocaleString()}฿
          </button>
        </div>
      )}

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-lg max-h-[80vh] overflow-y-auto">
            <div className="text-center font-semibold text-lg mb-4">
              🧾 ตะกร้าของคุณ
            </div>
            {cart.map((it) => (
              <div
                key={it.id}
                className="flex justify-between items-center border-b border-slate-100 py-3"
              >
                <div>
                  <div className="text-sm font-medium">{it.name}</div>
                  <div className="text-xs text-slate-500">
                    {it.price.toLocaleString()}฿
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => dec(it.id)}
                    className="w-7 h-7 rounded-md bg-slate-100 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="min-w-[20px] text-center text-sm">
                    {it.qty}
                  </span>
                  <button
                    onClick={() => inc(it.id)}
                    className="w-7 h-7 rounded-md bg-slate-100 flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
                <div className="text-sm font-semibold">
                  {(it.price * it.qty).toLocaleString()}฿
                </div>
              </div>
            ))}
            <div className="pt-4 border-t mt-4">
              <div className="flex justify-between text-slate-700 mb-3">
                <span>รวมทั้งหมด</span>
                <span className="font-semibold">
                  {subTotal.toLocaleString()}฿
                </span>
              </div>
              <button
                onClick={checkout}
                className="w-full py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition"
              >
                ✅ ยืนยันสั่งอาหาร ({totalQty} รายการ)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
