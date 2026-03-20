import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/client';
import { Mail, RefreshCw, CheckCircle, ArrowRight } from 'lucide-react';

export default function VerifyOTP() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [isResending, setIsResending] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const pendingEmail = sessionStorage.getItem('magee_pending_email') ?? '';

  useEffect(() => {
    const pendingToken = sessionStorage.getItem('magee_pending_token');
    if (!pendingToken) {
      navigate('/register', { replace: true });
    }
  }, [navigate]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) newOtp[i] = text[i] ?? '';
    setOtp(newOtp);
    inputs.current[Math.min(text.length, 5)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) { setError('Please enter the full 6-digit code.'); return; }

    const pendingToken = sessionStorage.getItem('magee_pending_token');
    if (!pendingToken) { navigate('/register', { replace: true }); return; }

    setError('');
    setIsLoading(true);
    try {
      const res = await authApi.verifyOtp(code, pendingToken);
      sessionStorage.removeItem('magee_pending_token');
      sessionStorage.removeItem('magee_pending_email');
      login(res.data.token, res.data.user);
      navigate('/services');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    const pendingToken = sessionStorage.getItem('magee_pending_token');
    if (!pendingToken) { navigate('/register', { replace: true }); return; }

    setResendMessage('');
    setError('');
    setIsResending(true);
    try {
      const res = await authApi.resendOtp(pendingToken);
      sessionStorage.setItem('magee_pending_token', res.data.pendingToken);
      setResendMessage(res.data.message ?? 'A new code has been sent to your email.');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Could not resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12" style={{ backgroundColor: '#FAF5F3' }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-sm border border-[#E7E5E4] overflow-hidden">
          {/* Header */}
          <div className="px-8 pt-8 pb-6 text-center bg-gradient-to-b from-[#FEF2EE] to-white">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF2EE] border border-[#F5C6BC] mx-auto mb-4 flex items-center justify-center">
              <Mail className="w-7 h-7 text-[#8B1A2B]" />
            </div>
            <h1 className="text-[#1C1917] mb-2" style={{ fontWeight: 800, fontSize: '1.375rem' }}>Check your email</h1>
            <p className="text-sm text-[#78716C] leading-relaxed">
              We sent a 6-digit code to{' '}
              <span className="text-[#1C1917]" style={{ fontWeight: 600 }}>{pendingEmail}</span>
            </p>
          </div>

          {/* Form */}
          <div className="px-8 pb-8 pt-6">
            {error && (
              <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                {error}
              </div>
            )}
            {resendMessage && (
              <div className="mb-5 px-4 py-3 bg-[#FEF2EE] border border-[#F5C6BC] rounded-xl text-sm text-[#8B1A2B] flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" /> {resendMessage}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="flex gap-2.5 justify-center mb-6" onPaste={handlePaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className="w-12 h-14 text-center text-xl border-2 rounded-xl bg-[#FAF5F3] focus:bg-white focus:outline-none transition-all"
                    style={{
                      fontWeight: 700,
                      borderColor: digit ? '#8B1A2B' : '#E7E5E4',
                      backgroundColor: digit ? '#FEF2EE' : undefined,
                      color: '#1C1917',
                    }}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.join('').length !== 6}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm text-white bg-[#8B1A2B] hover:bg-[#A42133] disabled:opacity-50 transition-all shadow-lg shadow-[#8B1A2B]/20"
                style={{ fontWeight: 600 }}
              >
                {isLoading
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Verifying…</>
                  : <>Verify Email <ArrowRight className="w-4 h-4" /></>
                }
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-[#78716C] mb-3">Didn't receive the code?</p>
              <button
                onClick={handleResend}
                disabled={isResending}
                className="flex items-center gap-1.5 mx-auto text-sm text-[#8B1A2B] hover:text-[#A42133] disabled:opacity-50 cursor-pointer transition-colors"
                style={{ fontWeight: 600 }}
              >
                <RefreshCw className={`w-4 h-4 ${isResending ? 'animate-spin' : ''}`} />
                {isResending ? 'Sending…' : 'Resend code'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
