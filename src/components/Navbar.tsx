import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import {
  Menu, X, Sparkles, User, Calendar, LogOut, LogIn, ChevronDown,
} from 'lucide-react';

export default function Navbar() {
  const { isLoggedIn, isVerified, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/services', label: 'Services', end: false },
    ...(isLoggedIn && isVerified
      ? [
          { to: '/book', label: 'Book', end: false },
          { to: '/my-bookings', label: 'My Bookings', end: false },
        ]
      : []),
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_2px_20px_rgba(0,0,0,0.08)]'
          : 'bg-white/80 backdrop-blur-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-[#8B1A2B] flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-[#1C1917] tracking-tight" style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1.125rem' }}>
              Magee<span className="text-[#8B1A2B]">Salon</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm transition-all duration-200 ${
                    isActive
                      ? 'text-[#8B1A2B] bg-[#FEF2EE]'
                      : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF5F3]'
                  }`
                }
                style={{ fontWeight: 500 }}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Right */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF5F3] transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-[#FEF2EE] border-2 border-[#8B1A2B]/20 flex items-center justify-center text-xs font-bold text-[#8B1A2B]">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm" style={{ fontWeight: 500 }}>{user?.name.split(' ')[0]}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-[#E7E5E4] py-2 z-50">
                    <NavLink to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#57534E] hover:bg-[#FAF5F3] hover:text-[#1C1917] transition-colors">
                      <User className="w-4 h-4" /> My Profile
                    </NavLink>
                    {isVerified && (
                      <NavLink to="/my-bookings" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#57534E] hover:bg-[#FAF5F3] hover:text-[#1C1917] transition-colors">
                        <Calendar className="w-4 h-4" /> My Bookings
                      </NavLink>
                    )}
                    <div className="border-t border-[#E7E5E4] my-1.5" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-[#FEF2EE] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#1C1917] transition-colors"
                style={{ fontWeight: 500 }}
              >
                <LogIn className="w-4 h-4" /> Sign In
              </Link>
            )}
            <button
              onClick={() => isLoggedIn && isVerified ? navigate('/book') : navigate('/register')}
              className="px-5 py-2.5 bg-[#8B1A2B] text-white text-sm rounded-xl hover:bg-[#A42133] active:bg-[#6B1421] transition-all shadow-sm hover:shadow-md"
              style={{ fontWeight: 600 }}
            >
              {isLoggedIn && isVerified ? 'Book Now' : 'Get Started'}
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-[#57534E] hover:bg-[#FAF5F3] transition-colors cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          mobileOpen ? 'max-h-[32rem] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-white border-t border-[#E7E5E4] px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'text-[#8B1A2B] bg-[#FEF2EE]'
                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF5F3]'
                }`
              }
              style={{ fontWeight: 500 }}
            >
              {link.label}
            </NavLink>
          ))}
          {isLoggedIn && (
            <>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
                    isActive ? 'text-[#8B1A2B] bg-[#FEF2EE]' : 'text-[#57534E] hover:bg-[#FAF5F3]'
                  }`
                }
                style={{ fontWeight: 500 }}
              >
                <User className="w-4 h-4" /> My Profile
              </NavLink>
              <div className="pt-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </>
          )}
          {!isLoggedIn && (
            <div className="pt-2 space-y-2">
              <Link
                to="/login"
                className="block px-4 py-3 rounded-xl text-sm font-medium text-[#57534E] hover:bg-[#FAF5F3] transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="block w-full py-3 bg-[#8B1A2B] text-white text-sm rounded-xl hover:bg-[#A42133] transition-colors text-center"
                style={{ fontWeight: 600 }}
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
