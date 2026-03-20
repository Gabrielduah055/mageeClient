import { BrowserRouter, Routes, Route } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import VerifiedRoute from './components/VerifiedRoute';
import { Link } from 'react-router';
import { Sparkles, MapPin, Phone, Mail, Instagram, Twitter, Facebook } from 'lucide-react';

import Landing from './pages/Landing';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import Login from './pages/Login';
import Services from './pages/Services';
import BookAppointment from './pages/BookAppointment';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';

function Footer() {
  return (
    <footer className="bg-[#1C1917] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-[#8B1A2B] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1.125rem' }}>
                Magee<span className="text-[#C4566A]">Salon</span>
              </span>
            </div>
            <p className="text-[#A8A29E] text-sm leading-relaxed">
              Professional hair care, braiding & beauty services — at your convenience.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-[#8B1A2B] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm mb-4" style={{ fontWeight: 600, color: '#F5F5F4' }}>Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Home', to: '/' },
                { label: 'Services', to: '/services' },
                { label: 'My Bookings', to: '/my-bookings' },
                { label: 'My Profile', to: '/profile' },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-[#A8A29E] text-sm hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-sm mb-4" style={{ fontWeight: 600, color: '#F5F5F4' }}>Account</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Sign In', to: '/login' },
                { label: 'Register', to: '/register' },
                { label: 'Book Appointment', to: '/book' },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-[#A8A29E] text-sm hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm mb-4" style={{ fontWeight: 600, color: '#F5F5F4' }}>Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-[#A8A29E] text-sm">
                <MapPin className="w-4 h-4 text-[#C4566A] shrink-0 mt-0.5" />
                <span>Magee Salon, Ghana</span>
              </li>
              <li className="flex items-center gap-3 text-[#A8A29E] text-sm">
                <Phone className="w-4 h-4 text-[#C4566A] shrink-0" />
                <span>Contact via booking</span>
              </li>
              <li className="flex items-center gap-3 text-[#A8A29E] text-sm">
                <Mail className="w-4 h-4 text-[#C4566A] shrink-0" />
                <span>hello@mageesalon.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[#78716C] text-sm">© 2026 MageeSalon. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-[#78716C] text-sm hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="text-[#78716C] text-sm hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col" style={{ fontFamily: 'Inter, sans-serif' }}>
          <Navbar />
          <main className="flex-1 pt-16 md:pt-20">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/verify" element={<VerifyOTP />} />
              <Route path="/services" element={<Services />} />
              <Route
                path="/book"
                element={
                  <VerifiedRoute>
                    <BookAppointment />
                  </VerifiedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <VerifiedRoute>
                    <MyBookings />
                  </VerifiedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <VerifiedRoute>
                    <Profile />
                  </VerifiedRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
