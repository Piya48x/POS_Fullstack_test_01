import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import {
  fetchTables, createTable, updateTable, deleteTable,
  fetchCategories, createCategory, updateCategory, deleteCategory,
  fetchProducts, createProduct, updateProduct, deleteProduct
} from '../lib/api'
import QRTable from '../components/QRTable'

export default function Admin() {
  const [tables, setTables] = useState([])
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])

  const [catName, setCatName] = useState('')
  const [form, setForm] = useState({ name: '', price: '', category_id: '', stock: 0, photo_url: '' })
  const [uploading, setUploading] = useState(false)

  // ✅ Force base URL สำหรับสร้าง QR (จะเซฟใน localStorage)
  const [qrBase, setQrBase] = useState(() => {
    try { return localStorage.getItem('qrBase') || '' } catch { return '' }
  })

  async function load() {
    const [t, c, p] = await Promise.all([fetchTables(), fetchCategories(), fetchProducts()])
    setTables(t); setCategories(c); setProducts(p)
  }
  useEffect(() => { load() }, [])

  async function handleUpload(e) {
    try {
      setUploading(true)
      const file = e.target.files?.[0]; if (!file) return
      const ext = file.name.split('.').pop()
      const filePath = `uploads/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const { error } = await supabase
        .storage.from('product-images')
        .upload(filePath, file, { upsert: true, contentType: file.type || 'image/*' })
      if (error) throw error
      const { data } = supabase.storage.from('product-images').getPublicUrl(filePath)
      setForm(f => ({ ...f, photo_url: data.publicUrl }))
    } catch (err) {
      alert('อัปโหลดรูปไม่สำเร็จ: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* --- โต๊ะ / QR Code --- */}
      <div className="card p-3 sm:p-4">
        <h3 className="font-semibold text-base sm:text-lg">โต๊ะ / QR Code</h3>
        <p className="text-xs sm:text-sm text-slate-600">สร้าง/แก้ไข/ลบโต๊ะ และพิมพ์ QR ให้ลูกค้าสแกน</p>

        {/* ✅ Force base URL (optional) */}
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <input
            className="input w-[380px]"
            placeholder="ใส่โดเมน เช่น https://xxxx.ngrok-free.app (เว้นว่าง = ใช้ origin ของหน้านี้)"
            value={qrBase}
            onChange={e => {
              const v = e.target.value.trim()
              setQrBase(v)
              try { localStorage.setItem('qrBase', v) } catch {}
            }}
          />
          <button
            className="btn"
            onClick={() => {
              setQrBase('')
              try { localStorage.removeItem('qrBase') } catch {}
              alert('ล้างค่า base URL แล้ว — จะใช้ origin ของหน้านี้แทน')
            }}
          >
            ล้างค่า
          </button>
        </div>

        {/* เพิ่มโต๊ะ */}
        <div className="mt-3 flex gap-2 flex-wrap">
          <input id="newTableName" className="input max-w-xs" placeholder="เช่น A3" />
          <button
            className="btn btn-primary"
            onClick={async () => {
              const v = document.getElementById('newTableName').value.trim()
              if (!v) return alert('กรุณาใส่ชื่อโต๊ะ')
              await createTable(v)
              document.getElementById('newTableName').value = ''
              load()
            }}
          >
            เพิ่มโต๊ะ
          </button>
        </div>

        {/* รายการโต๊ะ + QR */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mt-3">
          {tables.map(t => (
            <div key={t.id} className="card p-3 flex flex-col gap-2">
              {/* ✅ ถ้า qrBase เป็นค่าว่าง -> QRTable จะใช้ window.location.origin เอง */}
              <QRTable table={t} baseUrl={qrBase || undefined} />
              <div className="grid grid-cols-2 gap-2">
                <button
                  className="btn"
                  onClick={async () => {
                    const nn = prompt('ชื่อโต๊ะใหม่', t.name)
                    if (!nn) return
                    await updateTable(t.id, nn)
                    load()
                  }}
                >
                  แก้ไข
                </button>
                <button
                  className="btn btn-danger"
                  onClick={async () => {
                    if (!confirm(`ลบโต๊ะ ${t.name}?`)) return
                    await deleteTable(t.id)
                    load()
                  }}
                >
                  ลบ
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --- หมวดหมู่ --- */}
      <div className="grid lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="card p-3 sm:p-4">
          <h3 className="font-semibold mb-2">หมวดหมู่เมนู</h3>
          <div className="flex gap-2 my-3">
            <input
              className="input"
              placeholder="ชื่อหมวดหมู่"
              value={catName}
              onChange={e => setCatName(e.target.value)}
            />
            <button
              className="btn btn-primary"
              onClick={async () => {
                if (!catName) return
                await createCategory(catName)
                setCatName('')
                load()
              }}
            >
              เพิ่ม
            </button>
          </div>
          <div className="overflow-auto">
            <table className="table min-w-[420px]">
              <thead>
                <tr><th>ชื่อ</th><th className="w-36">จัดการ</th></tr>
              </thead>
              <tbody>
                {categories.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td className="flex gap-2">
                      <button
                        className="btn"
                        onClick={async () => {
                          const v = prompt('แก้ไขชื่อหมวดหมู่', c.name)
                          if (!v) return
                          await updateCategory(c.id, v)
                          load()
                        }}
                      >
                        แก้ไข
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={async () => {
                          if (confirm('ลบหมวดหมู่?')) {
                            await deleteCategory(c.id)
                            load()
                          }
                        }}
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* --- เมนู/สินค้า --- */}
        <div className="card p-3 sm:p-4">
          <h3 className="font-semibold mb-3">เมนูอาหาร / สินค้า</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <div className="label">ชื่อเมนู</div>
              <input
                className="input"
                placeholder="เช่น ข้าวผัดกุ้ง"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div>
              <div className="label">ราคา (บาท)</div>
              <input
                type="number"
                className="input"
                placeholder="60"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
              />
            </div>
            <div>
              <div className="label">หมวดหมู่</div>
              <select
                className="input"
                value={form.category_id}
                onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
              >
                <option value="">-- เลือกหมวดหมู่ --</option>
                {categories.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
            </div>
            <div>
              <div className="label">สต๊อกสินค้า (จำนวนคงเหลือ)</div>
              <input
                type="number"
                className="input"
                placeholder="50"
                value={form.stock}
                onChange={e => setForm(f => ({ ...f, stock: +e.target.value || 0 }))}
              />
            </div>
            <div className="sm:col-span-2">
              <div className="label">เลือกรูปเมนู</div>
              <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} />
              {form.photo_url && (
                <img src={form.photo_url} alt="" className="w-24 h-24 mt-2 rounded-lg object-cover" />
              )}
              <div className="text-xs text-slate-500 mt-1">
                * เก็บใน Supabase Storage: bucket <code>product-images</code>
              </div>
            </div>
            <div className="sm:col-span-2">
              <button
                className="btn btn-primary w-full"
                onClick={async () => {
                  if (!form.name || !form.price || !form.category_id) return alert('กรอกข้อมูลให้ครบ')
                  await createProduct({
                    name: form.name,
                    price: +form.price,
                    category_id: +form.category_id,
                    stock: +form.stock,
                    photo_url: form.photo_url || null
                  })
                  setForm({ name: '', price: '', category_id: '', stock: 0, photo_url: '' })
                  load()
                }}
              >
                เพิ่มเมนู
              </button>
            </div>
          </div>

          <div className="mt-5 overflow-auto">
            <table className="table min-w-[720px]">
              <thead>
                <tr><th>ชื่อ</th><th>หมวด</th><th>ราคา</th><th>สต๊อก</th><th className="w-36">จัดการ</th></tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td className="max-w-[240px] truncate">{p.name}</td>
                    <td>{p.category_name}</td>
                    <td>{(+p.price).toFixed(2)}</td>
                    <td>{p.stock ?? 0}</td>
                    <td className="flex gap-2">
                      <button
                        className="btn"
                        onClick={async () => {
                          const price = prompt('ราคาใหม่', p.price)
                          if (price === null) return
                          const stock = prompt('สต๊อกใหม่', p.stock ?? 0)
                          if (stock === null) return
                          await updateProduct(p.id, { price: +price, stock: +stock })
                          load()
                        }}
                      >
                        แก้ไข
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={async () => {
                          if (confirm('ลบเมนู?')) {
                            await deleteProduct(p.id)
                            load()
                          }
                        }}
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  )
}
