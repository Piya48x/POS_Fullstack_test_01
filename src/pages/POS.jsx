import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import MenuGrid from "../components/MenuGrid";
import Cart from "../components/Cart";
import Receipt from "../components/Receipt";
import { fetchProducts, placeOrder, fetchTables } from "../lib/api";
import { escposPrint, buildEscposReceipt } from "../lib/print";

export default function POS() {
  const navigate = useNavigate();            // << เพิ่ม
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [tableId, setTableId] = useState("");
  const [tables, setTables] = useState([]);
  const [vatRate, setVatRate] = useState(7);
  const [discount, setDiscount] = useState(0);
  const [lastOrder, setLastOrder] = useState(null);
  const printRef = useRef(null);

  useEffect(() => {
    (async () => {
      setProducts(await fetchProducts());
      setTables(await fetchTables());
    })();
  }, []);

  const qtyInCart = (id) => cart.find((i) => i.id === id)?.qty ?? 0;

  const add = (p) => {
    const n = qtyInCart(p.id) + 1;
    if ((p.stock ?? 0) < n) return alert("สต๊อกไม่พอ");
    setCart((c) => {
      const f = c.find((i) => i.id === p.id);
      return f
        ? c.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...c, { id: p.id, name: p.name, price: +p.price, qty: 1 }];
    });
  };

  const inc = (id) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const n = qtyInCart(id) + 1;
    if ((p.stock ?? 0) < n) return alert("สต๊อกไม่พอ");
    setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));
  };

  const dec = (id) =>
    setCart((c) =>
      c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.qty - 1) } : i))
    );

  const removeIt = (id) => setCart((c) => c.filter((i) => i.id !== id));

  const checkout = async () => {
    if (!tableId || !cart.length) return;
    try {
      const order_id = await placeOrder({
        table_id: tableId,
        note: null,
        vat_rate: vatRate,
        discount: discount,
        items: cart.map((i) => ({
          product_id: i.id,
          qty: i.qty,
          price: i.price,
        })),
      });

      const sub = cart.reduce((a, it) => a + it.price * it.qty, 0);
      const vat_amount =
        Math.round((sub - discount) * (vatRate / 100) * 100) / 100;
      const grand = Math.max(
        0,
        Math.round((sub - discount + vat_amount) * 100) / 100
      );
      const table_name =
        tables.find((t) => String(t.id) === String(tableId))?.name || "";

      setLastOrder({
        order_id,
        table_name,
        items: cart,
        sub_total: sub,
        discount,
        vat_rate: vatRate,
        vat_amount,
        grand_total: grand,
      });

      setCart([]);
      alert("ส่งออเดอร์เรียบร้อย!");

      // ไปหน้าครัวทันที (ถ้าไม่ล็อกอินจะถูกรีไดเรกต์ไป /login เพราะหน้า /kitchen อยู่หลัง Protected)
      navigate("/kitchen");
      // ถ้าอยากเปิดแท็บใหม่แทน: window.open('/kitchen', '_blank');
    } catch (e) {
      alert(e.message);
    }
  };

  const printHtml = () => {
    const el = printRef.current;
    if (!el) return;
    const w = window.open("", "", "width=320,height=600");
    w.document.write(
      "<html><head><title>Print</title></head><body>" +
        el.outerHTML +
        "</body></html>"
    );
    w.document.close();
    w.focus();
    w.print();
    w.close();
  };

  const printEscpos = async () => {
    if (!lastOrder) return;
    try {
      const bytes = buildEscposReceipt({ order: lastOrder });
      await escposPrint(bytes);
    } catch (e) {
      alert(
        "พิมพ์ ESC/POS ไม่สำเร็จ: " + e.message + "\nจะใช้การพิมพ์แบบ HTML แทน"
      );
      printHtml();
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr,380px] gap-3 sm:gap-4">
      <div className="space-y-3">
        <div className="card p-2 sm:p-3 flex items-center gap-2">
          <select
            className="input max-w-xs"
            value={tableId}
            onChange={(e) => setTableId(e.target.value)}
          >
            <option value="">-- เลือกโต๊ะ --</option>
            {tables.map((t) => (
              <option key={t.id} value={t.id}>
                โต๊ะ {t.name}
              </option>
            ))}
          </select>
          <div className="ml-auto text-xs sm:text-sm text-slate-500">
            แตะเมนูเพื่อเพิ่มเข้าตะกร้า
          </div>
        </div>
        <MenuGrid products={products} onAdd={add} />
      </div>

      <Cart
        items={cart}
        onInc={inc}
        onDec={dec}
        onRemove={removeIt}
        onCheckout={checkout}
        vatRate={vatRate}
        setVatRate={setVatRate}
        discount={discount}
        setDiscount={setDiscount}
      />

      {lastOrder && (
        <div className="card p-3 lg:col-span-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="font-semibold">ตัวอย่างใบเสร็จ</div>
            <div className="flex gap-2">
              <button className="btn" onClick={printHtml}>
                พิมพ์ (HTML)
              </button>
              <button className="btn btn-primary" onClick={printEscpos}>
                พิมพ์ (ESC/POS)
              </button>
            </div>
          </div>
          <div className="grid place-items-center">
            <Receipt ref={printRef} order={lastOrder} />
          </div>
        </div>
      )}
    </div>
  );
}
