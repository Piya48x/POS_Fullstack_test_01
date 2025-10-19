import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './components/Navbar'
export default function App(){
  return (<div className="min-h-screen grid grid-rows-[auto,1fr]">
    <Navbar/>
    <main className="container px-3 sm:px-4 py-4 sm:py-6"><Outlet/></main>
  </div>)
}