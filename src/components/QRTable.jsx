import React from 'react'
import QRCode from 'react-qr-code'
export default function QRTable({ table, baseUrl }){
  const url = `${baseUrl}/order/${table.id}`
  return (<div className="flex flex-col items-center gap-2">
    <div className="font-semibold">โต๊ะ {table.name}</div>
    <div className="bg-white p-2 rounded-xl card"><QRCode value={url} size={128}/></div>
    <a className="text-xs sm:text-sm text-brand-700 break-all" href={url} target="_blank" rel="noreferrer">{url}</a>
  </div>)
}