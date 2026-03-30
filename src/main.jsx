import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { FarmProvider } from './context/FarmContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <FarmProvider>
        <App />
        <Toaster position="top-right" />
      </FarmProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
