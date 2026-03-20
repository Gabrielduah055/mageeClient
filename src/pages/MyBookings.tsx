import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { bookingsApi } from '../api/client';
import { Calendar, Clock, MapPin, ArrowRight, Search, Scissors, BadgeCheck } from 'lucide-react';

type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; bg: string; border: string; dot: string }> = {
  confirmed: { label: 'Confirmed', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500' },
  pending:   { label: 'Pending',   color: 'text-amber-700', bg: 'bg-amber-50',  border: 'border-amber-200',  dot: 'bg-amber-400' },
  cancelled: { label: 'Cancelled', color: 'text-red-700',   bg: 'bg-red-50',    border: 'border-red-200',    dot: 'bg-red-400'   },
  completed: { label: 'Completed', color: 'text-[#57534E]', bg: 'bg-[#FAF5F3]', border: 'border-[#E7E5E4]', dot: 'bg-[#A8A29E]' },
};

const TABS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const;

export default function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    bookingsApi.getMy().then((r) => {
      setBookings(r.data.bookings ?? []);
    }).catch(() => {}).finally(() => setIsLoading(false));
  }, []);

  const filtered = bookings.filter((b) => {
    const matchTab = activeTab === 'all' || b.status === activeTab;
    const matchSearch = !search ||
      b.service?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b._id?.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const counts = TABS.reduce((acc, t) => {
    acc[t] = t === 'all' ? bookings.length : bookings.filter((b) => b.status === t).length;
    return acc;
  }, {} as Record<typeof TABS[number], number>);

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#FAF5F3' }}>
      {/* Header */}
      <section className="bg-white border-b border-[#E7E5E4] py-10 md:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[#8B1A2B] text-sm mb-2" style={{ fontWeight: 600 }}>My Account</p>
              <h1 className="text-[#1C1917] tracking-tight" style={{ fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
                My Bookings
              </h1>
            </div>
            <button
              onClick={() => navigate('/services')}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#8B1A2B] text-white text-sm rounded-2xl hover:bg-[#A42133] transition-all shadow-sm shadow-[#8B1A2B]/20 shrink-0"
              style={{ fontWeight: 600 }}
            >
              Book New Session <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            {[
              { label: 'Total Bookings', value: bookings.length },
              { label: 'Upcoming', value: bookings.filter((b) => b.status === 'confirmed' || b.status === 'pending').length },
              { label: 'Completed', value: bookings.filter((b) => b.status === 'completed').length },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#FAF5F3] rounded-2xl p-4 border border-[#E7E5E4]">
                <div className="text-[#1C1917]" style={{ fontWeight: 800, fontSize: '1.5rem' }}>{stat.value}</div>
                <div className="text-[#78716C] text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center">
          <div className="flex gap-1 bg-white rounded-2xl p-1 border border-[#E7E5E4] shadow-sm overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs transition-all capitalize ${
                  activeTab === tab
                    ? 'bg-[#8B1A2B] text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
                style={{ fontWeight: 500 }}
              >
                {tab}
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === tab ? 'bg-white/25 text-white' : 'bg-[#FAF5F3] text-[#78716C]'}`}>
                  {counts[tab]}
                </span>
              </button>
            ))}
          </div>
          <div className="relative ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2.5 bg-white border border-[#E7E5E4] rounded-xl text-sm text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/20 focus:border-[#8B1A2B] transition-all"
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl border border-[#E7E5E4] p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#FAF5F3] rounded-2xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#E7E5E4] rounded w-1/2" />
                    <div className="h-3 bg-[#F0EDEC] rounded w-1/3" />
                  </div>
                  <div className="w-20 h-6 bg-[#FAF5F3] rounded-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF2EE] flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-7 h-7 text-[#C4566A]" />
            </div>
            <p className="text-[#1C1917] mb-2" style={{ fontWeight: 600 }}>No bookings found</p>
            <p className="text-[#A8A29E] text-sm mb-6">
              {activeTab === 'all'
                ? "You haven't made any bookings yet."
                : `No ${activeTab} bookings found.`}
            </p>
            <button
              onClick={() => navigate('/services')}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#8B1A2B] text-white text-sm rounded-2xl hover:bg-[#A42133] transition-all"
              style={{ fontWeight: 600 }}
            >
              Explore Services <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bookings list */}
        {!isLoading && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((b: any) => {
              const status = b.status as BookingStatus;
              const sc = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
              const isUpcoming = status === 'confirmed' || status === 'pending';
              return (
                <div
                  key={b._id}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-[#E7E5E4] hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row">
                    {/* Icon panel */}
                    <div className="sm:w-28 h-24 sm:h-auto bg-gradient-to-br from-[#FEF2EE] to-[#FAF5F3] flex items-center justify-center shrink-0">
                      <div className="w-12 h-12 rounded-2xl bg-white/80 shadow-sm flex items-center justify-center">
                        <Scissors className="w-6 h-6 text-[#8B1A2B]" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                        <div>
                          <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                            <h3 className="text-[#1C1917]" style={{ fontWeight: 700, fontSize: '0.9375rem' }}>
                              {b.service?.name ?? 'Service'}
                            </h3>
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs border ${sc.bg} ${sc.border} ${sc.color}`} style={{ fontWeight: 600 }}>
                              <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                              {sc.label}
                            </span>
                            {b.payment_reference && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-green-50 border border-green-200 text-green-700" style={{ fontWeight: 600 }}>
                                <BadgeCheck className="w-3 h-3" />
                                Paid
                              </span>
                            )}
                          </div>
                          <p className="text-[#A8A29E] text-xs font-mono">#{b._id.slice(-8).toUpperCase()}</p>
                        </div>
                        <span className="text-[#8B1A2B]" style={{ fontWeight: 800, fontSize: '1.0625rem' }}>
                          GH₵ {b.service?.price ?? '—'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-[#57534E]">
                          <Calendar className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
                          <span>{b.booking_date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#57534E]">
                          <Clock className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
                          <span>{b.booking_time} · {b.service?.duration_minutes} min</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#57534E] capitalize">
                          <MapPin className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
                          <span>{b.service_type === 'home' ? 'Home Service' : 'At Salon'}</span>
                        </div>
                      </div>

                      {b.address && (
                        <p className="text-xs text-[#78716C] mb-3 bg-[#FAF5F3] px-3 py-2 rounded-xl border border-[#E7E5E4]">
                          📍 {b.address}
                        </p>
                      )}

                      {b.notes && (
                        <p className="text-xs text-[#78716C] mb-3 bg-[#FAF5F3] px-3 py-2 rounded-xl border border-[#E7E5E4] italic">
                          "{b.notes}"
                        </p>
                      )}

                      {b.image_url && (
                        <div className="mb-4">
                          <img src={b.image_url} alt="reference" className="w-20 h-20 object-cover rounded-xl border border-[#E7E5E4]" />
                        </div>
                      )}

                      {isUpcoming && (
                        <button
                          onClick={() => navigate('/book')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs bg-[#FEF2EE] text-[#8B1A2B] rounded-xl hover:bg-[#8B1A2B] hover:text-white transition-all border border-[#F5C6BC]"
                          style={{ fontWeight: 600 }}
                        >
                          <ArrowRight className="w-3.5 h-3.5" /> Book Again
                        </button>
                      )}

                      {status === 'completed' && (
                        <button
                          onClick={() => navigate('/book')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs bg-[#8B1A2B] text-white rounded-xl hover:bg-[#A42133] transition-all"
                          style={{ fontWeight: 600 }}
                        >
                          Book Again <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
