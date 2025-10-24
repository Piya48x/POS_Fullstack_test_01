import React from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import POS from './pages/POS.jsx'
import Kitchen from './pages/Kitchen.jsx'
import Admin from './pages/Admin.jsx'
import Reports from './pages/Reports.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Protected from './components/Protected.jsx'

const router = createBrowserRouter([{
  path:'/', element:<App/>,
  children:[
    { index:true, element:<POS/> },
    { path:'login', element:<Login/> },
    { path:'register', element:<Register/> },
    { path:'kitchen', element:<Protected><Kitchen/></Protected> },
    { path:'admin', element:<Protected><Admin/></Protected> },
    { path:'reports', element:<Protected><Reports/></Protected> },
  ]
}])

createRoot(document.getElementById('root')).render(<RouterProvider router={router} />)
