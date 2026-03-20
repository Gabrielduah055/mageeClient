import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { authApi } from '../api/client';
import { Sparkles, Eye, EyeOff, ArrowRight } from 'lucide-react';

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setError('');
    setIsLoading(true);
    try {
      const res = await authApi.register({ name: data.name, email: data.email, password: data.password });
      sessionStorage.setItem('magee_pending_token', res.data.pendingToken);
      sessionStorage.setItem('magee_pending_email', data.email.toLowerCase());
      navigate('/verify');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12" style={{ backgroundColor: '#FAF5F3' }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-sm border border-[#E7E5E4] overflow-hidden">
          {/* Header */}
          <div className="px-8 pt-8 pb-6 text-center bg-gradient-to-b from-[#FEF2EE] to-white">
            <div className="w-12 h-12 rounded-2xl bg-[#8B1A2B] mx-auto mb-4 flex items-center justify-center shadow-lg shadow-[#8B1A2B]/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-[#1C1917] mb-1" style={{ fontWeight: 800, fontSize: '1.375rem' }}>Create your account</h1>
            <p className="text-sm text-[#78716C]">Join Magee Salon to book appointments</p>
          </div>

          {/* Form */}
          <div className="px-8 pb-8 pt-6">
            {error && (
              <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm text-[#57534E] mb-1.5" style={{ fontWeight: 600 }}>Full Name</label>
                <input
                  {...register('name', { required: 'Name is required' })}
                  type="text"
                  placeholder="Akosua Mensah"
                  className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] placeholder-[#A8A29E] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all"
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-[#57534E] mb-1.5" style={{ fontWeight: 600 }}>Email Address</label>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                  })}
                  type="email"
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] placeholder-[#A8A29E] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all"
                />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-[#57534E] mb-1.5" style={{ fontWeight: 600 }}>Password</label>
                <div className="relative">
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'At least 6 characters' },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min. 6 characters"
                    className="w-full px-4 py-3 pr-11 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] placeholder-[#A8A29E] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#57534E] cursor-pointer transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-[#57534E] mb-1.5" style={{ fontWeight: 600 }}>Confirm Password</label>
                <input
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (val) => val === watch('password') || 'Passwords do not match',
                  })}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] placeholder-[#A8A29E] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all"
                />
                {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm text-white bg-[#8B1A2B] hover:bg-[#A42133] disabled:opacity-60 transition-all shadow-lg shadow-[#8B1A2B]/20 mt-2"
                style={{ fontWeight: 600 }}
              >
                {isLoading
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account…</>
                  : <>Create Account <ArrowRight className="w-4 h-4" /></>
                }
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#78716C]">
              Already have an account?{' '}
              <Link to="/login" className="text-[#8B1A2B] hover:text-[#A42133] transition-colors" style={{ fontWeight: 600 }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
