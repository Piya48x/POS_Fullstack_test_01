import React, { useEffect, useMemo, useState } from 'react'
import QRCode from 'react-qr-code'

export default function QRTable({
  table,
  baseUrl,
  pathPrefix = '/#/order', // ✅ มี # สำหรับ HashRouter
  size = 180,
  showLink = true,
}) {
  const [copied, setCopied] = useState(false)
  const [effectiveBase, setEffectiveBase] = useState('')

  // ✅ อัปเดต ngrok link ทุกครั้งที่ run ใหม่
  useEffect(() => {
    const currentOrigin = window.location.origin
    const envURL = import.meta.env.VITE_PUBLIC_BASE_URL || ''
    const rawBase = baseUrl || envURL || currentOrigin
    const cleanBase = String(rawBase).replace(/\/+$/, '')

    // 🔄 ถ้า localStorage มี qrBase เก่า และมันไม่ตรง origin ปัจจุบัน (ngrok ใหม่)
    try {
      const saved = localStorage.getItem('qrBase')
      if (saved && !saved.includes(currentOrigin)) {
        console.log('🌐 พบ ngrok ใหม่ → อัปเดต qrBase:', currentOrigin)
        localStorage.setItem('qrBase', currentOrigin)
      }
    } catch (e) {
      console.warn('Cannot access localStorage', e)
    }

    setEffectiveBase(cleanBase)
  }, [baseUrl])

  const url = useMemo(() => {
    const prefix = String(pathPrefix || '/#/order').startsWith('/')
      ? pathPrefix
      : `/${pathPrefix}`
    return `${effectiveBase}${prefix}/${table?.id}`
  }, [effectiveBase, pathPrefix, table?.id])

  const onCopy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  if (!table?.id) return <div className="text-red-500">ไม่พบข้อมูลโต๊ะ</div>

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="font-semibold text-sm sm:text-base">
        โต๊ะ {table?.name ?? table.id}
      </div>

      <div className="bg-white p-3 rounded-xl border">
        <QRCode value={url} size={size} />
      </div>

      {showLink && (
        <>
          <a
            className="text-xs text-blue-700 break-all hover:underline text-center"
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            {url}
          </a>

          <div className="flex gap-2">
            <button
              onClick={onCopy}
              className="px-2 py-1 text-xs border rounded-lg hover:bg-gray-50"
            >
              {copied ? 'คัดลอกแล้ว' : 'คัดลอกลิงก์'}
            </button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="px-2 py-1 text-xs border rounded-lg hover:bg-gray-50"
            >
              เปิดลิงก์
            </a>
          </div>
        </>
      )}
    </div>
  )
}
