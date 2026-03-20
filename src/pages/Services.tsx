import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { servicesApi } from '../api/client';
import { Clock, ArrowRight, Search, SlidersHorizontal, Scissors } from 'lucide-react';

export default function Services() {
  const navigate = useNavigate();
  const { isLoggedIn, isVerified } = useAuth();
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'name'>('name');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    servicesApi.getAll().then((r) => {
      const all = r.data.services ?? [];
      setServices(all);
      const cats = Array.from(
        new Set(all.map((s: any) => s.category).filter(Boolean))
      ) as string[];
      setCategories(['All', ...cats]);
    }).catch(() => {}).finally(() => setIsLoading(false));
  }, []);

  const filtered = services
    .filter((s) => {
      const matchCat = activeCategory === 'All' || s.category === activeCategory;
      const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });

  const handleBook = (serviceId: string) => {
    if (!isLoggedIn) { navigate('/login'); return; }
    if (!isVerified) { navigate('/verify'); return; }
    navigate(`/book?service=${serviceId}`);
  };

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#FAF5F3' }}>
      {/* Header */}
      <section className="bg-white border-b border-[#E7E5E4] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[#8B1A2B] text-sm mb-3" style={{ fontWeight: 600 }}>Our Services</p>
            <h1
              className="text-[#1C1917] mb-3 tracking-tight"
              style={{ fontWeight: 800, fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', lineHeight: 1.15 }}
            >
              Professional Treatments,<br />Curated for You
            </h1>
            <p className="text-[#78716C] text-sm leading-relaxed">
              Every service is delivered by certified professionals. Find your perfect treatment below.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border-b border-[#E7E5E4] sticky top-16 md:top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
              <input
                type="text"
                placeholder="Search services..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF5F3] border border-[#E7E5E4] rounded-xl text-sm text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/20 focus:border-[#8B1A2B] transition-all"
              />
            </div>
            {/* Sort */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#A8A29E]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-sm text-[#57534E] bg-[#FAF5F3] border border-[#E7E5E4] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/20 focus:border-[#8B1A2B]"
              >
                <option value="name">A–Z</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          {categories.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-4 py-2 rounded-xl text-sm transition-all ${
                    activeCategory === cat
                      ? 'bg-[#8B1A2B] text-white shadow-sm'
                      : 'bg-[#FAF5F3] text-[#57534E] border border-[#E7E5E4] hover:border-[#C4566A] hover:text-[#8B1A2B]'
                  }`}
                  style={{ fontWeight: 500 }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Loading skeletons */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-3xl overflow-hidden border border-[#E7E5E4] animate-pulse">
                  <div className="h-44 bg-[#FAF5F3]" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-[#E7E5E4] rounded w-3/4" />
                    <div className="h-3 bg-[#E7E5E4] rounded w-1/2" />
                    <div className="h-10 bg-[#F5C6BC]/30 rounded-2xl mt-4" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Services */}
          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-20">
              <div className="w-14 h-14 rounded-2xl bg-[#FEF2EE] flex items-center justify-center mx-auto mb-4">
                <Scissors className="w-7 h-7 text-[#C4566A]" />
              </div>
              <p className="text-[#1C1917] mb-2" style={{ fontWeight: 600 }}>No services found</p>
              <p className="text-[#A8A29E] text-sm">Try a different category or search term.</p>
            </div>
          )}

          {!isLoading && filtered.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((svc: any) => (
                  <div
                    key={svc._id}
                    className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-[#E7E5E4] group flex flex-col"
                  >
                    {/* Card hero area */}
                    <div className="relative h-44 bg-gradient-to-br from-[#FEF2EE] via-[#FAF5F3] to-[#F0EDEC] flex items-center justify-center overflow-hidden">
                      <div className="w-16 h-16 rounded-2xl bg-white/80 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                        <Scissors className="w-8 h-8 text-[#8B1A2B]" />
                      </div>
                      {svc.category && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-[#57534E] text-xs rounded-full border border-[#E7E5E4]" style={{ fontWeight: 500 }}>
                          {svc.category}
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-[#1C1917]" style={{ fontWeight: 700, fontSize: '1rem' }}>{svc.name}</h3>
                        <span className="text-[#8B1A2B] shrink-0 ml-2" style={{ fontWeight: 800, fontSize: '1.125rem' }}>
                          GH₵ {svc.price}
                        </span>
                      </div>
                      {svc.description && (
                        <p className="text-[#78716C] text-sm leading-relaxed mb-4 flex-1 line-clamp-3">
                          {svc.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#E7E5E4]">
                        <div className="flex items-center gap-1.5 text-[#A8A29E] text-xs">
                          <Clock className="w-3.5 h-3.5" />
                          {svc.duration_minutes} min
                        </div>
                        <button
                          onClick={() => handleBook(svc._id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B1A2B] text-white text-sm rounded-xl hover:bg-[#A42133] active:scale-[0.97] transition-all shadow-sm"
                          style={{ fontWeight: 600 }}
                        >
                          Book Now <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-center text-[#A8A29E] text-sm mt-10">
                Showing <span className="text-[#57534E]" style={{ fontWeight: 600 }}>{filtered.length}</span> of {services.length} services
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
