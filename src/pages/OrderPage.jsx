import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchProducts, fetchTables, placeOrder } from '../lib/api'

export default function OrderPage(){
  const { tableId } = useParams()

  // data
  const [products, setProducts] = useState([])
  const [tables, setTables] = useState([])
  const tableName = useMemo(
    ()=> tables.find(t=>String(t.id)===String(tableId))?.name || tableId,
    [tables, tableId]
  )

  // ui
  const [query, setQuery] = useState('')
  const [activeCat, setActiveCat] = useState('ทั้งหมด')
  const sectionRefs = useRef({})               // { [catName]: ref }
  const listWrapperRef = useRef(null)

  // cart
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)

  useEffect(()=>{
    (async()=>{
      const [ps, ts] = await Promise.all([fetchProducts(), fetchTables()])
      setProducts(ps); setTables(ts)
      const firstCat = ps[0]?.category_name || 'ทั้งหมด'
      setActiveCat(firstCat)
    })()
  },[])

  // build categories & grouped list
  const categories = useMemo(()=>{
    const names = Array.from(new Set(products.map(p=>p.category_name).filter(Boolean)))
    return ['ทั้งหมด', ...names]
  },[products])

  const filtered = useMemo(()=>{
    const q = query.trim().toLowerCase()
    const base = q ? products.filter(p => p.name.toLowerCase().includes(q)) : products
    if (activeCat==='ทั้งหมด') return base
    return base.filter(p => p.category_name === activeCat)
  },[products, query, activeCat])

  const grouped = useMemo(()=>{
    const map = new Map()
    filtered.forEach(p=>{
      const key = p.category_name || 'อื่น ๆ'
      if(!map.has(key)) map.set(key, [])
      map.get(key).push(p)
    })
    return Array.from(map.entries()) // [[cat, items], ...]
  },[filtered])

  // observe section to highlight active cat when scroll
  useEffect(()=>{
    const wrap = listWrapperRef.current
    if(!wrap) return
    const obs = new IntersectionObserver(
      entries=>{
        // หา section ที่กำลังอยู่บนหน้าจอมากที่สุด
        const visible = entries
          .filter(e=>e.isIntersecting)
          .sort((a,b)=>b.intersectionRatio - a.intersectionRatio)[0]
        if(visible?.target?.dataset?.cat){
          setActiveCat(visible.target.dataset.cat)
        }
      },
      { root: wrap, threshold: [0.2, 0.5, 0.8] }
    )
    Object.values(sectionRefs.current).forEach(el=>el && obs.observe(el))
    return ()=>obs.disconnect()
  },[grouped.length])

  // cart helpers
  const qtyInCart = id => cart.find(i=>i.id===id)?.qty ?? 0
  const add = p => {
    const n = qtyInCart(p.id) + 1
    if((p.stock ?? 0) < n) return alert('สต๊อกไม่พอ')
    setCart(c=>{
      const f=c.find(i=>i.id===p.id)
      return f? c.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i) : [...c,{id:p.id,name:p.name,price:+p.price,qty:1}]
    })
  }
  const inc = id => {
    const p = products.find(x=>x.id===id); if(!p) return
    const n = qtyInCart(id) + 1; if((p.stock??0) < n) return alert('สต๊อกไม่พอ')
    setCart(c=>c.map(i=>i.id===id?{...i,qty:i.qty+1}:i))
  }
  const dec = id => setCart(c=>c.map(i=>i.id===id?{...i,qty:Math.max(1,i.qty-1)}:i))
  const removeIt = id => setCart(c=>c.filter(i=>i.id!==id))

  const subTotal = cart.reduce((a,it)=>a+it.price*it.qty,0)
  const totalQty = cart.reduce((a,it)=>a+it.qty,0)

  // scroll to section by tab click
  const scrollToCat = (cat) => {
    setActiveCat(cat)
    if (cat==='ทั้งหมด') {
      listWrapperRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const el = sectionRefs.current[cat]
    if(el){
      const wrap = listWrapperRef.current
      const offset = el.offsetTop - (wrap?.offsetTop || 0)
      wrap?.scrollTo({ top: offset, behavior: 'smooth' })
    }
  }

  const checkout = async()=>{
    if(!cart.length) return
    try{
      await placeOrder({
        table_id: tableId,
        note: null,
        vat_rate: 0,
        discount: 0,
        items: cart.map(i=>({ product_id:i.id, qty:i.qty, price:i.price }))
      })
      setCart([]); setIsCartOpen(false)
      alert('สั่งอาหารเรียบร้อย! กรุณารอพนักงานเสิร์ฟ')
    }catch(e){ alert(e.message) }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="px-4 py-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 grid place-items-center text-slate-600">🍽️</div>
          <div className="min-w-0">
            <div className="font-semibold">Just-iD Cafe</div>
            <div className="text-xs text-slate-500">โต๊ะ {tableName}</div>
          </div>
        </div>

        {/* Tabs + search */}
        <div className="px-4 pb-3 space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {categories.map(cat=>(
              <button key={cat}
                onClick={()=>scrollToCat(cat)}
                className={`px-4 py-2 rounded-full border text-sm whitespace-nowrap ${activeCat===cat?'bg-slate-900 text-white border-slate-900':'bg-white text-slate-700 border-slate-300'}`}>
                {cat}
              </button>
            ))}
          </div>
          <input
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-4 focus:ring-brand-100 focus:border-brand-400 outline-none"
            placeholder="ค้นหาเมนู เช่น กะเพรา, กาแฟ"
            value={query} onChange={e=>setQuery(e.target.value)}
          />
        </div>
      </header>

      {/* LIST ตามหมวดหมู่ (scroll ในหน้า) */}
      <main ref={listWrapperRef} className="px-4 pb-28 pt-3 max-w-3xl mx-auto">
        {grouped.length ? grouped.map(([cat,items])=>(
          <section
            key={cat}
            ref={el=>sectionRefs.current[cat]=el}
            data-cat={cat}
            className="mb-6"
          >
            <h3 className="font-semibold text-slate-700 text-base mb-3">{cat}</h3>
            <ul className="space-y-2">
              {items.map(p=>{
                const out = (p.stock ?? 0) <= 0
                const q   = cart.find(i=>i.id===p.id)?.qty ?? 0
                return (
                  <li key={p.id} className="card p-3 flex gap-3">
                    <div className="w-24 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0 grid place-items-center">
                      {p.photo_url
                        ? <img src={p.photo_url} alt={p.name} className="w-full h-full object-cover" loading="lazy"/>
                        : <div className="text-slate-400 text-xs">ไม่มีรูป</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-medium leading-tight truncate">{p.name}</div>
                          <div className="text-xs text-slate-500">{out? 'หมด' : `คงเหลือ ${p.stock}`}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{(+p.price).toLocaleString()}฿</div>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-end gap-2">
                        {q>0 ? (
                          <>
                            <button className="px-3 py-1 rounded-lg border" onClick={()=>dec(p.id)}>-</button>
                            <span className="w-6 text-center">{q}</span>
                            <button className="px-3 py-1 rounded-lg border" onClick={()=>inc(p.id)}>+</button>
                          </>
                        ) : (
                          <button
                            disabled={out}
                            className={`px-3 py-1 rounded-lg border ${out?'opacity-50 cursor-not-allowed':''}`}
                            onClick={()=>add(p)}
                          >เพิ่ม</button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )) : (
          <div className="text-center text-slate-500 py-16">ไม่พบเมนู</div>
        )}
      </main>

      {/* Sticky cart bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <div className="mx-3 mb-3 rounded-2xl shadow-soft border border-slate-200 bg-white">
          <button onClick={()=>setIsCartOpen(true)} className="w-full px-4 py-3 flex items-center justify-between">
            <div className="text-left">
              <div className="text-xs text-slate-500">รายการในตะกร้า</div>
              <div className="font-semibold">{totalQty} รายการ • {subTotal.toLocaleString()} บาท</div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm">ดำเนินการสั่งซื้อ</div>
          </button>
        </div>
      </div>

      {/* Drawer ตะกร้า */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setIsCartOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-4 max-h-[80vh] overflow-auto">
            <div className="h-1 w-12 bg-slate-300 rounded-full mx-auto mb-3" />
            <div className="font-semibold text-lg text-center">ตะกร้าของคุณ</div>
            <div className="divide-y my-3">
              {cart.map(it=>(
                <div key={it.id} className="py-2 flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{it.name}</div>
                    <div className="text-xs text-slate-500">{it.price} บาท</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-3 py-1 rounded-lg border" onClick={()=>dec(it.id)}>-</button>
                    <div className="w-6 text-center">{it.qty}</div>
                    <button className="px-3 py-1 rounded-lg border" onClick={()=>inc(it.id)}>+</button>
                  </div>
                  <div className="w-16 text-right font-semibold">{(it.price*it.qty).toLocaleString()}</div>
                  <button className="px-2 py-1 rounded-lg border" onClick={()=>removeIt(it.id)}>ลบ</button>
                </div>
              ))}
              {cart.length===0 && <div className="py-6 text-center text-slate-500 text-sm">ยังไม่มีรายการ</div>}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">รวม</span>
              <span className="font-bold">{subTotal.toLocaleString()} บาท</span>
            </div>
            <button disabled={!cart.length} onClick={checkout}
              className="mt-3 w-full py-3 rounded-xl bg-slate-900 text-white font-semibold disabled:opacity-50">
              ยืนยันสั่งอาหาร
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
