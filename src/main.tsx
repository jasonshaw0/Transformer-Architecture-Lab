import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { IntroPage } from './pages/IntroPage'
import { ML101Page } from './pages/ML101Page'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<IntroPage />} />
        <Route path="/ml-101" element={<ML101Page />} />
        <Route path="/lab" element={<App />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
