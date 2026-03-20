import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { servicesApi, salonApi } from '../api/client';
import {
  ArrowRight, Star, Clock, Shield, Sparkles, Check, ChevronRight,
  MapPin, Phone, Scissors,
} from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';

const STEPS = [
  {
    title: 'Create Account',
    description: 'Sign up and verify your email — takes less than a minute.',
    icon: Sparkles,
  },
  {
    title: 'Choose a Service',
    description: 'Browse our full range of hair and beauty services.',
    icon: Scissors,
  },
  {
    title: 'Book & Relax',
    description: "Pick your date, time and location — we'll handle the rest.",
    icon: Clock,
  },
];

const PERKS = [
  'Certified & experienced stylists',
  'Flexible cancellation policy',
  'Instant booking confirmation',
  'Home service available',
];

export default function Landing() {
  const navigate = useNavigate();
  const { isLoggedIn, isVerified } = useAuth();
  const [salon, setSalon] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    salonApi.getPublicSettings().then((r) => setSalon(r.data.settings)).catch(() => {});
    servicesApi.getAll().then((r) => setServices((r.data.services ?? []).slice(0, 3))).catch(() => {});
  }, []);

  const salonName = salon?.salonName ?? 'Magee Salon';

  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* ── Hero ── */}
      <section className="relative bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Text */}
            <div className="order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FEF2EE] border border-[#F5C6BC] mb-6">
                <Sparkles className="w-3.5 h-3.5 text-[#8B1A2B]" />
                <span className="text-[#8B1A2B] text-xs" style={{ fontWeight: 600 }}>
                  Professional Hair & Beauty Studio
                </span>
              </div>
              <h1
                className="text-[#1C1917] mb-5 tracking-tight"
                style={{ fontWeight: 800, fontSize: 'clamp(2rem, 5vw, 3.5rem)', lineHeight: 1.15 }}
              >
                {salonName} —<br />
                <span className="text-[#8B1A2B]">Look Your Best,</span>{' '}
                Always
              </h1>
              <p className="text-[#78716C] mb-8 max-w-lg" style={{ fontSize: '1.0625rem', lineHeight: 1.7 }}>
                Expert hair care, braiding & beauty services delivered at the salon or right to your door.
                Book in seconds, experience the difference.
              </p>

              {/* Info pills */}
              <div className="flex flex-wrap gap-2 mb-8">
                {salon?.address && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FEF2EE] rounded-full text-[#8B1A2B] text-xs border border-[#F5C6BC]" style={{ fontWeight: 500 }}>
                    <MapPin className="w-3.5 h-3.5" /> {salon.address}
                  </span>
                )}
                {salon?.openTime && salon?.closeTime && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FEF2EE] rounded-full text-[#8B1A2B] text-xs border border-[#F5C6BC]" style={{ fontWeight: 500 }}>
                    <Clock className="w-3.5 h-3.5" /> {salon.openTime} – {salon.closeTime}
                  </span>
                )}
                {salon?.phone && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FEF2EE] rounded-full text-[#8B1A2B] text-xs border border-[#F5C6BC]" style={{ fontWeight: 500 }}>
                    <Phone className="w-3.5 h-3.5" /> {salon.phone}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                {isLoggedIn && isVerified ? (
                  <button
                    onClick={() => navigate('/book')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#8B1A2B] text-white rounded-2xl hover:bg-[#A42133] active:scale-[0.98] transition-all shadow-lg shadow-[#8B1A2B]/20 hover:shadow-xl hover:shadow-[#8B1A2B]/25"
                    style={{ fontWeight: 600, fontSize: '0.9375rem' }}
                  >
                    Book Appointment <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => navigate('/register')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#8B1A2B] text-white rounded-2xl hover:bg-[#A42133] active:scale-[0.98] transition-all shadow-lg shadow-[#8B1A2B]/20 hover:shadow-xl hover:shadow-[#8B1A2B]/25"
                    style={{ fontWeight: 600, fontSize: '0.9375rem' }}
                  >
                    Get Started — Free <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => navigate('/services')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white text-[#1C1917] rounded-2xl border border-[#E7E5E4] hover:border-[#C4566A] hover:text-[#8B1A2B] transition-all"
                  style={{ fontWeight: 600, fontSize: '0.9375rem' }}
                >
                  View Services <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Perks */}
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PERKS.map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5 text-sm text-[#57534E]">
                    <div className="w-5 h-5 rounded-full bg-[#FEF2EE] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-[#8B1A2B]" />
                    </div>
                    {perk}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Image */}
            <div className="order-1 lg:order-2 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-[#8B1A2B]/10">
                <ImageWithFallback
                  src={salon?.heroImageUrl ?? HERO_IMAGE}
                  alt={`${salonName} studio`}
                  className="w-full h-[320px] sm:h-[420px] lg:h-[540px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/20 to-transparent" />
              </div>
              {/* Floating rating badge */}
              <div className="absolute -bottom-5 -left-4 sm:left-6 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 border border-[#E7E5E4]">
                <div className="w-10 h-10 rounded-xl bg-[#FEF2EE] flex items-center justify-center">
                  <Star className="w-5 h-5 text-[#8B1A2B] fill-[#8B1A2B]" />
                </div>
                <div>
                  <div className="text-[#1C1917] text-sm" style={{ fontWeight: 700 }}>Trusted Salon</div>
                  <div className="text-[#78716C] text-xs">Hundreds of happy clients</div>
                </div>
              </div>
              {/* Floating availability badge */}
              <div className="absolute top-4 -right-2 sm:right-4 bg-white rounded-2xl shadow-xl px-4 py-3 border border-[#E7E5E4]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[#1C1917] text-sm" style={{ fontWeight: 600 }}>Accepting bookings</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured Services ── */}
      {services.length > 0 && (
        <section className="py-20 md:py-28" style={{ backgroundColor: '#FAF5F3' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-[#8B1A2B] text-sm mb-2" style={{ fontWeight: 600 }}>Our Services</p>
                <h2
                  className="text-[#1C1917] tracking-tight"
                  style={{ fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', lineHeight: 1.2 }}
                >
                  Treatments That<br />Transform
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 text-[#8B1A2B] text-sm hover:gap-3 transition-all"
                style={{ fontWeight: 600 }}
              >
                View all services <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((svc: any) => (
                <div
                  key={svc._id}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-[#E7E5E4] group cursor-pointer"
                  onClick={() => isLoggedIn && isVerified ? navigate(`/book?service=${svc._id}`) : navigate('/register')}
                >
                  {/* Placeholder hero */}
                  <div className="relative h-44 bg-gradient-to-br from-[#FEF2EE] to-[#FAF5F3] flex items-center justify-center overflow-hidden">
                    <div className="w-16 h-16 rounded-2xl bg-[#8B1A2B]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                      <Scissors className="w-8 h-8 text-[#8B1A2B]" />
                    </div>
                    {svc.category && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-[#57534E] text-xs rounded-full border border-[#E7E5E4]" style={{ fontWeight: 500 }}>
                        {svc.category}
                      </span>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-[#1C1917]" style={{ fontWeight: 700, fontSize: '1rem' }}>{svc.name}</h3>
                      <span className="text-[#8B1A2B]" style={{ fontWeight: 700, fontSize: '1.0625rem' }}>
                        GH₵ {svc.price}
                      </span>
                    </div>
                    {svc.description && (
                      <p className="text-[#78716C] text-sm mb-4 leading-relaxed line-clamp-2">{svc.description}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[#A8A29E] text-xs">
                        <Clock className="w-3.5 h-3.5" />
                        {svc.duration_minutes} min
                      </div>
                      <button className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FEF2EE] text-[#8B1A2B] text-sm rounded-xl hover:bg-[#8B1A2B] hover:text-white transition-all" style={{ fontWeight: 600 }}>
                        Book Now <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── How It Works ── */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-[#8B1A2B] text-sm mb-3" style={{ fontWeight: 600 }}>Simple Process</p>
            <h2
              className="text-[#1C1917] mb-4 tracking-tight"
              style={{ fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', lineHeight: 1.2 }}
            >
              Booking Made Effortless
            </h2>
            <p className="text-[#78716C] max-w-md mx-auto text-sm leading-relaxed">
              From browsing to booking, the entire experience takes less than 2 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-px bg-[#E7E5E4]" />
            {STEPS.map((step, index) => (
              <div key={step.title} className="relative text-center">
                <div className="flex flex-col items-center">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-[#FEF2EE] flex items-center justify-center border border-[#F5C6BC]">
                      <step.icon className="w-8 h-8 text-[#8B1A2B]" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#8B1A2B] text-white flex items-center justify-center text-xs" style={{ fontWeight: 700 }}>
                      {index + 1}
                    </div>
                  </div>
                  <h3 className="text-[#1C1917] mb-3" style={{ fontWeight: 700, fontSize: '1rem' }}>{step.title}</h3>
                  <p className="text-[#78716C] text-sm leading-relaxed max-w-xs">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => navigate('/services')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#8B1A2B] text-white rounded-2xl hover:bg-[#A42133] transition-all shadow-lg shadow-[#8B1A2B]/20"
              style={{ fontWeight: 600 }}
            >
              Start Booking <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="bg-[#8B1A2B] py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 bg-white/15 text-white rounded-full px-4 py-1.5 text-sm mb-5" style={{ fontWeight: 500 }}>
            <Star className="w-3.5 h-3.5 fill-white" /> Trusted by hundreds of clients
          </div>
          <h2
            className="text-white mb-4 tracking-tight"
            style={{ fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', lineHeight: 1.2 }}
          >
            Ready for Your Transformation?
          </h2>
          <p className="text-white/75 mb-8 max-w-md mx-auto text-sm leading-relaxed">
            Create your free account today and book your first appointment in minutes.
          </p>
          {isLoggedIn && isVerified ? (
            <button
              onClick={() => navigate('/book')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#8B1A2B] rounded-2xl hover:bg-[#FEF2EE] transition-all shadow-lg"
              style={{ fontWeight: 700 }}
            >
              Book Now <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#8B1A2B] rounded-2xl hover:bg-[#FEF2EE] transition-all shadow-lg"
              style={{ fontWeight: 700 }}
            >
              Create Free Account <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
