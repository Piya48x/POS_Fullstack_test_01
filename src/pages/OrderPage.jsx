import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import MenuGrid from '../components/MenuGrid'
import Cart from '../components/Cart'
import { fetchProducts, placeOrder } from '../lib/api'
export default function OrderPage(){
  const { tableId } = useParams(); const [products,setProducts]=useState([]); const [cart,setCart]=useState([]); const [vatRate,setVatRate]=useState(0); const [discount,setDiscount]=useState(0)
  useEffect(()=>{(async()=>setProducts(await fetchProducts()))()},[])
  const qtyInCart=(id)=>cart.find(i=>i.id===id)?.qty??0
  const add=(p)=>{ const n=qtyInCart(p.id)+1; if((p.stock??0)<n) return alert('สต๊อกไม่พอ'); setCart(c=>{ const f=c.find(i=>i.id===p.id); return f? c.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...c,{id:p.id,name:p.name,price:+p.price,qty:1}] })}
  const inc=(id)=>{ const p=products.find(x=>x.id===id); if(!p) return; const n=qtyInCart(id)+1; if((p.stock??0)<n) return alert('สต๊อกไม่พอ'); setCart(c=>c.map(i=>i.id===id?{...i,qty:i.qty+1}:i))}
  const dec=(id)=>setCart(c=>c.map(i=>i.id===id?{...i,qty:Math.max(1,i.qty-1)}:i))
  const removeIt=(id)=>setCart(c=>c.filter(i=>i.id!==id))
  const checkout=async()=>{ if(!cart.length) return; try{ await placeOrder({ table_id: tableId, note:null, vat_rate:vatRate, discount:discount, items: cart.map(i=>({product_id:i.id,qty:i.qty,price:i.price})) }); alert('ส่งออเดอร์แล้ว ขอบคุณครับ!'); setCart([]) }catch(e){ alert(e.message) } }
  return (<div className="grid lg:grid-cols-[1fr,380px] gap-3 sm:gap-4"><div className="space-y-3">
    <div className="card p-2 sm:p-3 flex items-center gap-2"><div className="font-semibold">สั่งอาหารสำหรับโต๊ะ {tableId}</div><div className="ml-auto text-xs sm:text-sm text-slate-500">แตะเมนูเพื่อเพิ่มเข้าตะกร้า</div></div>
    <MenuGrid products={products} onAdd={add}/></div>
    <Cart items={cart} onInc={inc} onDec={dec} onRemove={removeIt} onCheckout={checkout} vatRate={vatRate} setVatRate={setVatRate} discount={discount} setDiscount={setDiscount}/></div>)
}
