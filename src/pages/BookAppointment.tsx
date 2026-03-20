import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { servicesApi, bookingsApi, uploadApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Scissors, Clock, Home, Store, Calendar, Upload, CheckCircle,
  ChevronLeft, ChevronRight, ArrowRight, Shield, Sparkles, MapPin, Check,
  Navigation, Car, CreditCard,
} from 'lucide-react';
import { GoogleMap, Marker, Autocomplete, useJsApiLoader } from '@react-google-maps/api';
import { usePaystackPayment } from 'react-paystack';

// ── Map constants ────────────────────────────────────────────────────────────
const MAPS_LIBRARIES: ('places')[] = ['places'];

// Nasona Goil Filling Station, Agbogba Road, Accra
const SALON_COORDS = { lat: 5.6657, lng: -0.2069 };

const MAP_CONTAINER_STYLE = { width: '100%', height: '220px' };
const MAP_OPTIONS: google.maps.MapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  gestureHandling: 'cooperative',
};

// ── Distance + fee helpers ───────────────────────────────────────────────────
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toR = (n: number) => n * (Math.PI / 180);
  const dLat = toR(lat2 - lat1);
  const dLng = toR(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toR(lat1)) * Math.cos(toR(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// GH₵ 10 flat for ≤3 km, +GH₵ 3 per km after that, capped at GH₵ 50
function calcTransportFee(km: number): number {
  if (km <= 3) return 10;
  return Math.min(50, Math.round(10 + (km - 3) * 3));
}

// ── Other constants ──────────────────────────────────────────────────────────
const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface BookingForm {
  service_type: 'home' | 'shop';
  booking_date: string;
  booking_time: string;
  address: string;
  notes: string;
}

// ── MiniCalendar ─────────────────────────────────────────────────────────────
function MiniCalendar({ selected, onSelect }: { selected: Date | null; onSelect: (d: Date) => void }) {
  const today = new Date();
  const [view, setView] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const isPast = (d: Date) => {
    const t = new Date(today);
    t.setHours(0, 0, 0, 0);
    return d < t;
  };

  const isSelected = (d: Date) => selected ? d.toDateString() === selected.toDateString() : false;
  const isToday = (d: Date) => d.toDateString() === today.toDateString();

  return (
    <div className="bg-white rounded-2xl border border-[#E7E5E4] p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={() => setView(new Date(year, month - 1, 1))}
          className="w-8 h-8 rounded-xl bg-[#FAF5F3] flex items-center justify-center hover:bg-[#FEF2EE] transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-[#57534E]" />
        </button>
        <span className="text-[#1C1917] text-sm" style={{ fontWeight: 600 }}>
          {MONTHS[month]} {year}
        </span>
        <button
          type="button"
          onClick={() => setView(new Date(year, month + 1, 1))}
          className="w-8 h-8 rounded-xl bg-[#FAF5F3] flex items-center justify-center hover:bg-[#FEF2EE] transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-[#57534E]" />
        </button>
      </div>

      <div className="grid grid-cols-7 mb-2">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-[#A8A29E] text-xs py-1" style={{ fontWeight: 500 }}>
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, i) => {
          if (!date) return <div key={i} />;
          const past = isPast(date);
          const sel = isSelected(date);
          const tod = isToday(date);
          return (
            <button
              key={i}
              type="button"
              disabled={past}
              onClick={() => onSelect(date)}
              className={`w-full aspect-square rounded-xl text-xs transition-all flex items-center justify-center ${
                sel
                  ? 'bg-[#8B1A2B] text-white shadow-md'
                  : past
                  ? 'text-[#D6D3D1] cursor-not-allowed'
                  : tod
                  ? 'bg-[#FEF2EE] text-[#8B1A2B] border border-[#F5C6BC]'
                  : 'text-[#57534E] hover:bg-[#FAF5F3]'
              }`}
              style={{ fontWeight: sel || tod ? 600 : 400 }}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function sectionHeader(Icon: React.ElementType, num: number, title: string) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div className="w-8 h-8 rounded-xl bg-[#8B1A2B] flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <span className="text-[#A8A29E] text-xs block" style={{ fontWeight: 500 }}>Step {num}</span>
        <h3 className="text-[#1C1917] text-sm" style={{ fontWeight: 700 }}>{title}</h3>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function BookAppointment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('service');
  const { user } = useAuth();

  // ── Form + wizard state ──────────────────────────────────────────────────
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [paymentCancelled, setPaymentCancelled] = useState(false);
  const [done, setDone] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<BookingForm>({
    defaultValues: { service_type: 'shop' },
  });

  const serviceType = watch('service_type');
  const selectedTime = watch('booking_time');

  // ── Maps state ───────────────────────────────────────────────────────────
  const { isLoaded: mapsLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '',
    libraries: MAPS_LIBRARIES,
  });

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [transportFee, setTransportFee] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [addrInputValue, setAddrInputValue] = useState('');

  const mapRef = useRef<google.maps.Map | null>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  // Computed total
  const totalPrice = selectedService
    ? selectedService.price + (serviceType === 'home' ? transportFee : 0)
    : 0;

  // ── Paystack ─────────────────────────────────────────────────────────────
  const paystackConfig = {
    reference: `magee_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    email: user?.email ?? '',
    amount: totalPrice * 100, // pesewas
    currency: 'GHS',
    publicKey: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ?? '',
    channels: ['mobile_money', 'card'] as string[],
    metadata: {
      custom_fields: [
        { display_name: 'Customer Name', variable_name: 'customer_name', value: user?.name ?? '' },
        { display_name: 'Service', variable_name: 'service', value: selectedService?.name ?? '' },
        { display_name: 'Booking Date', variable_name: 'booking_date', value: watch('booking_date') },
      ],
    },
  };

  const initPaystack = usePaystackPayment(paystackConfig);

  // ── Effects ──────────────────────────────────────────────────────────────
  useEffect(() => {
    servicesApi.getAll().then((r) => {
      const all = r.data.services ?? [];
      setServices(all);
      if (preselectedId) {
        const found = all.find((s: any) => s._id === preselectedId);
        if (found) { setSelectedService(found); setStep(2); }
      }
    }).catch(() => {});
  }, [preselectedId]);

  // Reset map/transport state when switching to shop
  useEffect(() => {
    if (serviceType !== 'home') {
      setUserCoords(null);
      setDistanceKm(null);
      setTransportFee(0);
      setAddrInputValue('');
      setLocError('');
      setValue('address', '');
    }
  }, [serviceType, setValue]);

  // Fit map bounds to show both pins whenever user location changes
  useEffect(() => {
    if (!mapRef.current || !userCoords || !window.google?.maps) return;
    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(SALON_COORDS);
    bounds.extend(userCoords);
    mapRef.current.fitBounds(bounds, 60);
  }, [userCoords]);

  // ── Location helpers ─────────────────────────────────────────────────────
  const applyLocation = (coords: { lat: number; lng: number }, address: string) => {
    setUserCoords(coords);
    const km = haversineKm(SALON_COORDS.lat, SALON_COORDS.lng, coords.lat, coords.lng);
    setDistanceKm(km);
    setTransportFee(calcTransportFee(km));
    setAddrInputValue(address);
    setValue('address', address);
    setLocError('');
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        const km = haversineKm(SALON_COORDS.lat, SALON_COORDS.lng, coords.lat, coords.lng);
        setDistanceKm(km);
        setTransportFee(calcTransportFee(km));

        // Reverse geocode to get readable address
        if (window.google?.maps?.Geocoder) {
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ location: coords }, (results, status) => {
            const addr =
              status === 'OK' && results?.[0]
                ? results[0].formatted_address
                : `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
            setAddrInputValue(addr);
            setValue('address', addr);
          });
        }
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocError('Location access denied. Please allow location permission or type your address below.');
        } else {
          setLocError('Could not get your location. Please search your address below.');
        }
      }
    );
  };

  const handlePlaceChanged = () => {
    const place = autocompleteRef.current?.getPlace();
    if (!place?.geometry?.location) return;
    const coords = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    };
    applyLocation(coords, place.formatted_address ?? '');
  };

  // ── Payment handler ──────────────────────────────────────────────────────
  const handlePay = (data: BookingForm) => {
    setError('');
    setPaymentCancelled(false);

    const onSuccess = async (ref: { reference: string; [key: string]: unknown }) => {
      setIsSubmitting(true);
      try {
        let image_url: string | undefined;
        if (imageFile) {
          setIsUploading(true);
          const upRes = await uploadApi.image(imageFile);
          image_url = upRes.data.url ?? upRes.data.secure_url;
          setIsUploading(false);
        }
        await bookingsApi.create({
          service_id: selectedService._id,
          service_type: data.service_type,
          booking_date: data.booking_date,
          booking_time: data.booking_time,
          address: data.address || undefined,
          notes: data.notes || undefined,
          image_url,
          ...(data.service_type === 'home' && transportFee > 0 ? { transport_fee: transportFee } : {}),
          payment_reference: ref.reference,
        });
        setDone(true);
      } catch (err: any) {
        // Payment succeeded but booking failed — show reference so user can contact support
        setError(
          `Payment was received (ref: ${ref.reference}) but booking creation failed. ` +
          `Please contact us with this reference and we'll confirm your booking.`
        );
      } finally {
        setIsSubmitting(false);
        setIsUploading(false);
      }
    };

    const onClose = () => {
      setPaymentCancelled(true);
    };

    initPaystack({ onSuccess, onClose });
  };

  // ── Other handlers ───────────────────────────────────────────────────────
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setValue('booking_date', date.toISOString().split('T')[0]);
  };

  const onSubmit = async (data: BookingForm) => {
    if (!selectedService) return;
    setError('');
    setIsSubmitting(true);
    try {
      let image_url: string | undefined;
      if (imageFile) {
        setIsUploading(true);
        const upRes = await uploadApi.image(imageFile);
        image_url = upRes.data.url ?? upRes.data.secure_url;
        setIsUploading(false);
      }
      await bookingsApi.create({
        service_id: selectedService._id,
        service_type: data.service_type,
        booking_date: data.booking_date,
        booking_time: data.booking_time,
        address: data.address || undefined,
        notes: data.notes || undefined,
        image_url,
        ...(data.service_type === 'home' && transportFee > 0
          ? { transport_fee: transportFee }
          : {}),
      });
      setDone(true);
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Booking failed. Please try again.');
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  // ── Success screen ────────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12" style={{ backgroundColor: '#FAF5F3' }}>
        <div className="bg-white rounded-3xl shadow-sm border border-[#E7E5E4] p-10 text-center max-w-sm w-full">
          <div className="w-16 h-16 rounded-2xl bg-[#FEF2EE] flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-8 h-8 text-[#8B1A2B]" />
          </div>
          <h2 className="text-[#1C1917] mb-2" style={{ fontWeight: 800, fontSize: '1.25rem' }}>Booking Confirmed!</h2>
          <p className="text-sm text-[#78716C] mb-6 leading-relaxed">
            Your appointment for <strong>{selectedService?.name}</strong> on{' '}
            <strong>{watch('booking_date')}</strong> at <strong>{watch('booking_time')}</strong> has been submitted.
            We'll confirm it shortly.
          </p>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => navigate('/my-bookings')}
              className="py-3 rounded-2xl text-sm text-white hover:bg-[#A42133] transition-all bg-[#8B1A2B]"
              style={{ fontWeight: 600 }}
            >
              View My Bookings
            </button>
            <button
              onClick={() => {
                setDone(false); setStep(1); setSelectedService(null);
                setImageFile(null); setImagePreview(null); setSelectedDate(null);
                setUserCoords(null); setDistanceKm(null); setTransportFee(0);
                setAddrInputValue(''); setPaymentCancelled(false); setError('');
              }}
              className="py-3 rounded-2xl text-sm text-[#57534E] bg-[#FAF5F3] border border-[#E7E5E4] hover:bg-[#F0EDEC] transition-all"
              style={{ fontWeight: 500 }}
            >
              Book Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#FAF5F3' }}>
      {/* Page header */}
      <section className="bg-white border-b border-[#E7E5E4] py-8 md:py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[#78716C] text-sm hover:text-[#1C1917] transition-colors mb-4"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          <p className="text-[#8B1A2B] text-sm mb-2" style={{ fontWeight: 600 }}>New Booking</p>
          <h1 className="text-[#1C1917] tracking-tight" style={{ fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2rem)', lineHeight: 1.2 }}>
            Book an Appointment
          </h1>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-10 max-w-xs">
          {['Service', 'Details', 'Confirm'].map((label, i) => {
            const s = i + 1;
            return (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all ${
                  step > s ? 'bg-green-500 text-white' : step === s ? 'bg-[#8B1A2B] text-white' : 'bg-[#E7E5E4] text-[#A8A29E]'
                }`} style={{ fontWeight: 700 }}>
                  {step > s ? <Check className="w-4 h-4" /> : s}
                </div>
                <span className={`text-xs hidden sm:block ${step === s ? 'text-[#8B1A2B]' : 'text-[#A8A29E]'}`} style={{ fontWeight: 500 }}>
                  {label}
                </span>
                {s < 3 && (
                  <div className={`flex-1 h-0.5 rounded-full ${step > s ? 'bg-green-400' : 'bg-[#E7E5E4]'}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* ── Step 1: Select Service ── */}
        {step === 1 && (
          <div>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4] mb-6">
              {sectionHeader(Sparkles, 1, 'Choose a Service')}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {services.map((svc: any) => (
                  <button
                    key={svc._id}
                    type="button"
                    onClick={() => { setSelectedService(svc); setStep(2); }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                      selectedService?._id === svc._id
                        ? 'border-[#8B1A2B] bg-[#FEF2EE]'
                        : 'border-[#E7E5E4] bg-[#FAF5F3] hover:border-[#C4566A] hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FEF2EE] flex items-center justify-center flex-shrink-0">
                        <Scissors className="w-5 h-5 text-[#8B1A2B]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[#1C1917] text-sm" style={{ fontWeight: 700 }}>{svc.name}</p>
                        {svc.category && (
                          <p className="text-xs text-[#A8A29E] mt-0.5">{svc.category}</p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <span className="flex items-center gap-1 text-xs text-[#78716C]">
                            <Clock className="w-3 h-3" /> {svc.duration_minutes} min
                          </span>
                          <span className="text-[#8B1A2B] text-sm" style={{ fontWeight: 700 }}>GH₵ {svc.price}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Booking Details ── */}
        {step === 2 && selectedService && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">

              {/* Selected service summary */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4]">
                {sectionHeader(Sparkles, 1, 'Selected Service')}
                <div className="flex items-center gap-4 bg-[#FAF5F3] rounded-2xl p-4 border border-[#E7E5E4]">
                  <div className="w-12 h-12 rounded-xl bg-[#FEF2EE] flex items-center justify-center shrink-0">
                    <Scissors className="w-6 h-6 text-[#8B1A2B]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#1C1917] text-sm" style={{ fontWeight: 700 }}>{selectedService.name}</p>
                    {selectedService.category && (
                      <p className="text-[#78716C] text-xs mt-0.5">{selectedService.category}</p>
                    )}
                    <span className="flex items-center gap-1 text-[#A8A29E] text-xs mt-1">
                      <Clock className="w-3 h-3" /> {selectedService.duration_minutes} min
                    </span>
                  </div>
                  <span className="text-[#8B1A2B] shrink-0" style={{ fontWeight: 800, fontSize: '1.25rem' }}>
                    GH₵ {selectedService.price}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="mt-3 text-xs text-[#8B1A2B] hover:underline"
                  style={{ fontWeight: 500 }}
                >
                  Change service →
                </button>
              </div>

              {/* Service type */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4]">
                {sectionHeader(MapPin, 2, 'Service Location')}
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${serviceType === 'shop' ? 'border-[#8B1A2B] bg-[#FEF2EE]' : 'border-[#E7E5E4] bg-[#FAF5F3] hover:border-[#C4566A]'}`}>
                    <input {...register('service_type')} type="radio" value="shop" className="hidden" />
                    <Store className={`w-5 h-5 ${serviceType === 'shop' ? 'text-[#8B1A2B]' : 'text-[#A8A29E]'}`} />
                    <div>
                      <p className="text-sm text-[#1C1917]" style={{ fontWeight: 600 }}>At Salon</p>
                      <p className="text-xs text-[#78716C]">Visit us in store</p>
                    </div>
                  </label>
                  <label className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${serviceType === 'home' ? 'border-[#8B1A2B] bg-[#FEF2EE]' : 'border-[#E7E5E4] bg-[#FAF5F3] hover:border-[#C4566A]'}`}>
                    <input {...register('service_type')} type="radio" value="home" className="hidden" />
                    <Home className={`w-5 h-5 ${serviceType === 'home' ? 'text-[#8B1A2B]' : 'text-[#A8A29E]'}`} />
                    <div>
                      <p className="text-sm text-[#1C1917]" style={{ fontWeight: 600 }}>Home Service</p>
                      <p className="text-xs text-[#78716C]">We come to you</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Date picker */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4]">
                {sectionHeader(Calendar, 3, 'Select a Date')}
                <MiniCalendar selected={selectedDate} onSelect={handleDateSelect} />
                <input {...register('booking_date', { required: 'Please select a date' })} type="hidden" />
                {errors.booking_date && <p className="mt-2 text-xs text-red-500">{errors.booking_date.message}</p>}
                {selectedDate && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-[#8B1A2B]">
                    <Check className="w-4 h-4" />
                    <span style={{ fontWeight: 500 }}>
                      {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                )}
              </div>

              {/* Time slots */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4]">
                {sectionHeader(Clock, 4, 'Choose a Time Slot')}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const sel = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setValue('booking_time', slot)}
                        className={`py-2.5 rounded-xl text-xs transition-all border ${
                          sel
                            ? 'bg-[#8B1A2B] text-white border-[#8B1A2B] shadow-sm'
                            : 'text-[#57534E] border-[#E7E5E4] hover:border-[#C4566A] hover:text-[#8B1A2B] hover:bg-[#FEF2EE] bg-white'
                        }`}
                        style={{ fontWeight: sel ? 600 : 500 }}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
                <input {...register('booking_time', { required: 'Please select a time' })} type="hidden" />
                {errors.booking_time && <p className="mt-2 text-xs text-red-500">{errors.booking_time.message}</p>}
              </div>

              {/* ── Location + Map (home service only) ── */}
              {serviceType === 'home' && (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4]">
                  {sectionHeader(MapPin, 5, 'Your Location')}

                  {/* Hidden field for form validation */}
                  <input
                    {...register('address', {
                      required: serviceType === 'home' ? 'Please set your location to continue' : false,
                    })}
                    type="hidden"
                  />

                  {/* Salon origin badge */}
                  <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-[#FAF5F3] rounded-xl border border-[#E7E5E4]">
                    <div className="w-2 h-2 rounded-full bg-[#8B1A2B] shrink-0" />
                    <p className="text-xs text-[#57534E]">
                      <span style={{ fontWeight: 600 }}>Salon origin:</span> Nasona Goil Filling Station, Agbogba Road
                    </p>
                  </div>

                  {/* Use my location button */}
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={isLocating || !mapsLoaded}
                    className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl border-2 border-[#8B1A2B] bg-[#FEF2EE] text-[#8B1A2B] hover:bg-[#FCDDD7] disabled:opacity-60 transition-all mb-4"
                    style={{ fontWeight: 600, fontSize: '0.875rem' }}
                  >
                    {isLocating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#8B1A2B]/30 border-t-[#8B1A2B] rounded-full animate-spin" />
                        Detecting your location…
                      </>
                    ) : (
                      <>
                        <Navigation className="w-4 h-4" />
                        Use My Current Location
                      </>
                    )}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex-1 h-px bg-[#E7E5E4]" />
                    <span className="text-xs text-[#A8A29E]" style={{ fontWeight: 500 }}>or search address</span>
                    <div className="flex-1 h-px bg-[#E7E5E4]" />
                  </div>

                  {/* Address autocomplete */}
                  {mapsLoaded ? (
                    <Autocomplete
                      onLoad={(ac) => { autocompleteRef.current = ac; }}
                      onPlaceChanged={handlePlaceChanged}
                      options={{ componentRestrictions: { country: 'gh' } }}
                    >
                      <input
                        type="text"
                        value={addrInputValue}
                        onChange={(e) => {
                          setAddrInputValue(e.target.value);
                          setValue('address', e.target.value);
                        }}
                        placeholder="Search your address in Ghana…"
                        className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] placeholder-[#A8A29E] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all"
                      />
                    </Autocomplete>
                  ) : (
                    <div className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#F5F5F4] text-[#A8A29E] flex items-center gap-2">
                      <div className="w-3 h-3 border-2 border-[#A8A29E]/30 border-t-[#A8A29E] rounded-full animate-spin" />
                      Loading map…
                    </div>
                  )}

                  {/* Errors */}
                  {locError && <p className="mt-2 text-xs text-red-500">{locError}</p>}
                  {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address.message}</p>}

                  {/* Map */}
                  {mapsLoaded && userCoords && (
                    <div className="mt-5 rounded-2xl overflow-hidden border border-[#E7E5E4] shadow-sm">
                      <GoogleMap
                        mapContainerStyle={MAP_CONTAINER_STYLE}
                        zoom={13}
                        center={userCoords}
                        options={MAP_OPTIONS}
                        onLoad={(map) => { mapRef.current = map; }}
                      >
                        {/* Salon marker */}
                        <Marker
                          position={SALON_COORDS}
                          title="Nasona Goil Filling Station – Agbogba"
                          label={{ text: 'S', color: 'white', fontWeight: 'bold', fontSize: '11px' }}
                        />
                        {/* User marker */}
                        <Marker
                          position={userCoords}
                          title="Your Location"
                          label={{ text: 'Y', color: 'white', fontWeight: 'bold', fontSize: '11px' }}
                          icon={{ url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png' }}
                        />
                      </GoogleMap>
                    </div>
                  )}

                  {/* Distance + fee info card */}
                  {distanceKm !== null && (
                    <div className="mt-4 bg-[#FAF5F3] rounded-2xl border border-[#E7E5E4] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-[#57534E]">
                          <MapPin className="w-4 h-4 text-[#8B1A2B]" />
                          <span>Distance from salon</span>
                        </div>
                        <span className="text-sm text-[#1C1917]" style={{ fontWeight: 600 }}>
                          ~{distanceKm.toFixed(1)} km
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-[#57534E]">
                          <Car className="w-4 h-4 text-[#8B1A2B]" />
                          <span>Transport fee</span>
                        </div>
                        <span className="text-[#8B1A2B]" style={{ fontWeight: 700, fontSize: '0.9375rem' }}>
                          GH₵ {transportFee}
                        </span>
                      </div>
                      <p className="text-xs text-[#A8A29E] pt-1 border-t border-[#E7E5E4]">
                        GH₵ 10 flat for up to 3 km · GH₵ 3/km after · max GH₵ 50
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Notes + image */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4]">
                {sectionHeader(Upload, serviceType === 'home' ? 6 : 5, 'Notes & Reference Photo')}
                <textarea
                  {...register('notes')}
                  rows={3}
                  placeholder="Any special requests or hair details… (optional)"
                  className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] placeholder-[#A8A29E] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all resize-none mb-4"
                />
                <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#E7E5E4] rounded-2xl p-6 cursor-pointer hover:border-[#C4566A] hover:bg-[#FEF2EE]/40 transition-all">
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="w-28 h-28 object-cover rounded-xl" />
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-[#FEF2EE] flex items-center justify-center">
                        <Upload className="w-5 h-5 text-[#8B1A2B]" />
                      </div>
                      <span className="text-sm text-[#57534E]" style={{ fontWeight: 500 }}>Click to upload a reference photo</span>
                      <span className="text-xs text-[#A8A29E]">JPG, PNG up to 5MB (optional)</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1.5 px-5 py-3.5 rounded-2xl text-sm text-[#57534E] bg-white border border-[#E7E5E4] hover:bg-[#FAF5F3] transition-all"
                  style={{ fontWeight: 500 }}
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit(() => setStep(3))}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3.5 rounded-2xl text-sm text-white bg-[#8B1A2B] hover:bg-[#A42133] transition-all shadow-lg shadow-[#8B1A2B]/20"
                  style={{ fontWeight: 600 }}
                >
                  Review Booking <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* ── Sticky sidebar summary ── */}
            <div className="hidden lg:block">
              <div className="sticky top-28">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4]">
                  <h3 className="text-[#1C1917] mb-4" style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Booking Summary</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#78716C]">Service</span>
                      <span className="text-[#1C1917] text-right max-w-[55%]" style={{ fontWeight: 500 }}>{selectedService.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#78716C]">Duration</span>
                      <span className="text-[#1C1917]" style={{ fontWeight: 500 }}>{selectedService.duration_minutes} min</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#78716C]">Location</span>
                      <span className="text-[#1C1917] capitalize" style={{ fontWeight: 500 }}>{serviceType === 'shop' ? 'At Salon' : 'Home'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#78716C]">Date</span>
                      <span className="text-[#1C1917]" style={{ fontWeight: 500 }}>
                        {selectedDate
                          ? selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                          : <span className="text-[#A8A29E]">Not selected</span>}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#78716C]">Time</span>
                      <span className="text-[#1C1917]" style={{ fontWeight: 500 }}>
                        {selectedTime || <span className="text-[#A8A29E]">Not selected</span>}
                      </span>
                    </div>
                  </div>

                  {/* Price breakdown */}
                  <div className="border-t border-[#E7E5E4] mt-4 pt-4">
                    {serviceType === 'home' ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[#78716C]">Service fee</span>
                          <span className="text-[#1C1917]" style={{ fontWeight: 600 }}>GH₵ {selectedService.price}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[#78716C]">Transport fee</span>
                          {distanceKm !== null ? (
                            <span className="text-[#57534E]" style={{ fontWeight: 600 }}>GH₵ {transportFee}</span>
                          ) : (
                            <span className="text-xs text-[#A8A29E] italic">Set location →</span>
                          )}
                        </div>
                        <div className="flex items-center justify-between border-t border-[#E7E5E4] pt-2 mt-1">
                          <span className="text-[#1C1917]" style={{ fontWeight: 700 }}>Total</span>
                          <span className="text-[#8B1A2B]" style={{ fontWeight: 800, fontSize: '1.25rem' }}>
                            {distanceKm !== null ? `GH₵ ${totalPrice}` : <span className="text-base">GH₵ {selectedService.price}+</span>}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-[#1C1917]" style={{ fontWeight: 700 }}>Price</span>
                        <span className="text-[#8B1A2B]" style={{ fontWeight: 800, fontSize: '1.25rem' }}>GH₵ {selectedService.price}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2.5 justify-center mt-4">
                  <Shield className="w-4 h-4 text-[#A8A29E]" />
                  <p className="text-[#A8A29E] text-xs">Secure booking · Free cancellation</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 3: Confirm ── */}
        {step === 3 && selectedService && (
          <div className="max-w-2xl">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4] mb-6">
              {sectionHeader(CheckCircle, 3, 'Confirm Your Booking')}

              {error && (
                <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 leading-relaxed">
                  {error}
                </div>
              )}

              {paymentCancelled && !error && (
                <div className="mb-5 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
                  Payment was not completed. You have not been charged.
                </div>
              )}

              {/* Booking details table */}
              <div className="bg-[#FAF5F3] rounded-2xl border border-[#E7E5E4] mb-6 overflow-hidden">
                <div className="divide-y divide-[#E7E5E4]">
                  {[
                    { label: 'Service', value: selectedService.name },
                    { label: 'Duration', value: `${selectedService.duration_minutes} min` },
                    { label: 'Location', value: watch('service_type') === 'shop' ? 'At Salon' : 'Home Service' },
                    { label: 'Date', value: watch('booking_date') },
                    { label: 'Time', value: watch('booking_time') },
                    ...(watch('service_type') === 'home' && watch('address')
                      ? [{ label: 'Address', value: watch('address') }]
                      : []),
                    ...(watch('notes') ? [{ label: 'Notes', value: watch('notes') }] : []),
                  ].map((row) => (
                    <div key={row.label} className="flex items-start justify-between px-5 py-3 gap-4">
                      <span className="text-sm text-[#78716C] shrink-0">{row.label}</span>
                      <span className="text-sm text-[#1C1917] text-right" style={{ fontWeight: 600 }}>{row.value}</span>
                    </div>
                  ))}
                </div>

                {/* Price breakdown section */}
                <div className="border-t-2 border-[#E7E5E4] bg-white px-5 py-4">
                  <p className="text-xs text-[#A8A29E] mb-3" style={{ fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Price Breakdown
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#78716C]">Service fee</span>
                      <span className="text-[#1C1917]" style={{ fontWeight: 600 }}>GH₵ {selectedService.price}</span>
                    </div>
                    {watch('service_type') === 'home' && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#78716C]">Transport fee</span>
                          {distanceKm !== null && (
                            <span className="text-xs bg-[#FAF5F3] text-[#A8A29E] px-1.5 py-0.5 rounded-md border border-[#E7E5E4]">
                              ~{distanceKm.toFixed(1)} km
                            </span>
                          )}
                        </div>
                        <span className="text-[#57534E]" style={{ fontWeight: 600 }}>GH₵ {transportFee}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#E7E5E4]">
                    <span className="text-[#1C1917]" style={{ fontWeight: 700 }}>Total Amount</span>
                    <span className="text-[#8B1A2B]" style={{ fontWeight: 800, fontSize: '1.375rem' }}>
                      GH₵ {totalPrice}
                    </span>
                  </div>
                  {watch('service_type') === 'home' && distanceKm !== null && (
                    <p className="text-xs text-[#A8A29E] mt-2">
                      Transport: GH₵ 10 for ≤3 km · GH₵ 3/km after · max GH₵ 50
                    </p>
                  )}
                </div>
              </div>

              {imagePreview && (
                <div className="mb-6">
                  <p className="text-xs text-[#A8A29E] mb-2" style={{ fontWeight: 500 }}>Reference Photo</p>
                  <img src={imagePreview} alt="preview" className="w-28 h-28 object-cover rounded-xl border border-[#E7E5E4]" />
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setStep(2); setPaymentCancelled(false); setError(''); }}
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-5 py-3.5 rounded-2xl text-sm text-[#57534E] bg-white border border-[#E7E5E4] hover:bg-[#FAF5F3] disabled:opacity-50 transition-all"
                  style={{ fontWeight: 500 }}
                >
                  <ChevronLeft className="w-4 h-4" /> Edit
                </button>
                <button
                  type="button"
                  onClick={handleSubmit(handlePay)}
                  disabled={isSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm text-white bg-[#8B1A2B] hover:bg-[#A42133] disabled:opacity-60 transition-all shadow-lg shadow-[#8B1A2B]/20"
                  style={{ fontWeight: 600 }}
                >
                  {isSubmitting ? (
                    isUploading
                      ? 'Uploading photo…'
                      : <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Confirming booking…</>
                  ) : (
                    <><CreditCard className="w-4 h-4" /> Pay GH₵ {totalPrice}</>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 justify-center mt-4">
                <Shield className="w-4 h-4 text-[#A8A29E]" />
                <p className="text-[#A8A29E] text-xs">Secured by Paystack · MoMo &amp; card accepted</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
