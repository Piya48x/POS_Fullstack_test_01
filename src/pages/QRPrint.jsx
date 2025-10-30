import React, { useEffect, useState } from 'react'
import { fetchTables } from '../lib/api'
import QRTable from '../components/QRTable'

export default function QRPrint() {
  const [tables, setTables] = useState([])

  useEffect(() => {
    fetchTables().then(setTables).catch(console.error)
  }, [])

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-3">พิมพ์ QR โต๊ะ</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 print:grid-cols-4">
        {tables.map((t) => (
          <div key={t.id} className="p-3 border rounded-xl bg-white">
            {/* ไม่ต้องส่ง baseUrl → QRTable จะใช้ window.location.origin เอง */}
            <QRTable table={t} />
          </div>
        ))}
      </div>

      <div className="mt-4">
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg border hover:bg-gray-100">
          พิมพ์ทั้งหมด
        </button>
      </div>
    </div>
  )
}
