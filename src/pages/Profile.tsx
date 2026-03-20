import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/client';
import api from '../api/client';
import { User, CheckCircle, Shield, ArrowRight } from 'lucide-react';

interface ProfileForm {
  name: string;
  phone: string;
}

export default function Profile() {
  const { user, updateVerified } = useAuth();
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileForm>();

  useEffect(() => {
    authApi.getMe().then((r) => {
      const u = r.data.user;
      setProfileData(u);
      reset({ name: u.name ?? '', phone: u.phone ?? '' });
    }).catch(() => {}).finally(() => setIsLoading(false));
  }, [reset]);

  const onSave = async (data: ProfileForm) => {
    setSaveError('');
    setSavedMessage('');
    setIsSaving(true);
    try {
      const res = await api.patch('/auth/me', data);
      const updated = res.data.user;
      setProfileData(updated);
      if (user) {
        updateVerified(localStorage.getItem('magee_token')!, { ...user, name: updated.name });
      }
      setSavedMessage('Profile updated successfully!');
      setTimeout(() => setSavedMessage(''), 3000);
    } catch (err: any) {
      setSaveError(err.response?.data?.error ?? 'Failed to save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#FAF5F3' }}>
      {/* Header */}
      <section className="bg-white border-b border-[#E7E5E4] py-10 md:py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[#8B1A2B] text-sm mb-2" style={{ fontWeight: 600 }}>My Account</p>
          <h1 className="text-[#1C1917] tracking-tight" style={{ fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
            My Profile
          </h1>
        </div>
      </section>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
        {/* Avatar card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E7E5E4] bg-gradient-to-br from-[#FEF2EE] to-white">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl bg-[#8B1A2B] text-white flex items-center justify-center text-2xl shrink-0 shadow-lg shadow-[#8B1A2B]/20"
              style={{ fontWeight: 800 }}
            >
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-[#1C1917]" style={{ fontWeight: 700, fontSize: '1.125rem' }}>
                {profileData?.name ?? user?.name}
              </h2>
              <p className="text-sm text-[#78716C]">{profileData?.email ?? user?.email}</p>
              <div className="mt-1.5">
                {user?.isVerified ? (
                  <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full" style={{ fontWeight: 600 }}>
                    <CheckCircle className="w-3 h-3" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full" style={{ fontWeight: 600 }}>
                    <Shield className="w-3 h-3" /> Not verified
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Feedback */}
        {savedMessage && (
          <div className="px-4 py-3 bg-[#FEF2EE] border border-[#F5C6BC] rounded-xl text-sm text-[#8B1A2B] flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" /> {savedMessage}
          </div>
        )}
        {saveError && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{saveError}</div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="bg-white rounded-3xl border border-[#E7E5E4] p-6 animate-pulse space-y-4">
            <div className="h-12 bg-[#FAF5F3] rounded-xl" />
            <div className="h-12 bg-[#FAF5F3] rounded-xl" />
          </div>
        )}

        {/* Profile form */}
        {!isLoading && (
          <div className="bg-white rounded-3xl border border-[#E7E5E4] shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-[#FEF2EE] flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-[#8B1A2B]" />
              </div>
              <h3 className="text-[#1C1917]" style={{ fontWeight: 600 }}>Personal Information</h3>
            </div>
            <form onSubmit={handleSubmit(onSave)} className="space-y-4">
              <div>
                <label className="block text-sm text-[#57534E] mb-1.5" style={{ fontWeight: 600 }}>Full Name</label>
                <input
                  {...register('name', { required: 'Name is required' })}
                  type="text"
                  className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all"
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-[#57534E] mb-1.5" style={{ fontWeight: 600 }}>Email Address</label>
                <input
                  type="email"
                  value={profileData?.email ?? ''}
                  disabled
                  className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#F0EDEC] text-[#A8A29E] cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-[#A8A29E]">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm text-[#57534E] mb-1.5" style={{ fontWeight: 600 }}>Phone Number</label>
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="0XX XXX XXXX"
                  className="w-full px-4 py-3 border border-[#E7E5E4] rounded-xl text-sm bg-[#FAF5F3] text-[#1C1917] placeholder-[#A8A29E] focus:bg-white focus:border-[#8B1A2B] focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]/15 transition-all"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm text-white bg-[#8B1A2B] hover:bg-[#A42133] disabled:opacity-60 transition-all shadow-sm cursor-pointer"
                  style={{ fontWeight: 600 }}
                >
                  {isSaving
                    ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
                    : <>Save Changes <ArrowRight className="w-4 h-4" /></>
                  }
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Account details */}
        {profileData && (
          <div className="bg-white rounded-3xl border border-[#E7E5E4] shadow-sm p-6">
            <h3 className="text-[#1C1917] mb-4" style={{ fontWeight: 600, fontSize: '0.875rem' }}>Account Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-2 border-b border-[#E7E5E4]">
                <span className="text-[#78716C]">Member since</span>
                <span className="text-[#1C1917]" style={{ fontWeight: 500 }}>
                  {new Date(profileData.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-[#78716C]">Account role</span>
                <span className="text-[#1C1917] capitalize px-2.5 py-0.5 rounded-full bg-[#FAF5F3] border border-[#E7E5E4] text-xs" style={{ fontWeight: 600 }}>
                  {profileData.role}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
