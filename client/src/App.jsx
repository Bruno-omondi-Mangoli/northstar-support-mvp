import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import TrackOrderPage from './pages/TrackOrderPage'
import ReturnsPage from './pages/ReturnsPage'
import StockPage from './pages/StockPage'
import HelpPage from './pages/HelpPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/returns" element={<ReturnsPage />} />
            <Route path="/stock" element={<StockPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
