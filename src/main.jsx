import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Admin from './Admin.jsx'
import Pages from './Pages.jsx'

const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')
const isHome = window.location.pathname === '/'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? <Admin /> : isHome ? <App /> : <Pages />}
  </StrictMode>,
)
