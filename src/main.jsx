// main.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import {
  createHashRouter,
  RouterProvider,
  Navigate
} from 'react-router-dom'
import './index.css'

import App from './App.jsx'
import POS from './pages/POS.jsx'
import Kitchen from './pages/Kitchen.jsx'
import Admin from './pages/Admin.jsx'
import Reports from './pages/Reports.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import QRPrint from './pages/QRPrint.jsx'
import OrderPage from './pages/OrderPage.jsx'

const router = createHashRouter([
  { path: '/', element: <App />,
    children: [
      { path: '', element: <Navigate to="/login" replace /> }, // ✅ Redirect ไป login
      { path: 'pos', element: <POS /> },                       // ✅ ย้าย POS ไปที่ /pos
      { path: 'kitchen', element: <Kitchen /> },
      { path: 'admin', element: <Admin /> },
      { path: 'reports', element: <Reports /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'qrprint', element: <QRPrint /> },
      { path: 'order/:tableId', element: <OrderPage /> },
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)