import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { TrailerModal } from './components/TrailerModal';
import { CinemaProvider } from './context/CinemaContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookingConfirmedPage } from './pages/BookingConfirmedPage';
import { CustomerInfoPage } from './pages/CustomerInfoPage';
import { HomePage } from './pages/HomePage';
import { MovieDetailsPage } from './pages/MovieDetailsPage';
import { PaymentPage } from './pages/PaymentPage';
import { SeatSelectionPage } from './pages/SeatSelectionPage';

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FC]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <CinemaProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/movies/:slug" element={<MovieDetailsPage />} />
            <Route path="/movies/:slug/book" element={<SeatSelectionPage />} />
            <Route path="/booking/details" element={<CustomerInfoPage />} />
            <Route path="/booking/payment" element={<PaymentPage />} />
            <Route path="/booking/confirmed" element={<BookingConfirmedPage />} />
          </Route>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <TrailerModal />
        <AuthModal />
        <ToastContainer />
      </BrowserRouter>
    </CinemaProvider>
  );
}
