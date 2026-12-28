import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, ShieldCheck, Ticket, User, X } from 'lucide-react';
import { useCinema } from '../context/CinemaContext';
import { formatNaira } from '../data/cinemaData';

export function AuthModal() {
  const navigate = useNavigate();
  const { authModalMode, closeAuthModal, signInUser, bookings } = useCinema();
  const [tab, setTab] = useState<'signin' | 'signup'>(
    authModalMode === 'signup' ? 'signup' : 'signin'
  );
  const [fullName, setFullName] = useState('Adebayo Ogunleye');
  const [email, setEmail] = useState('adebayo.ogunleye@gmail.com');
  const [phone, setPhone] = useState('+234 803 412 8890');
  const [password, setPassword] = useState('••••••••');

  if (!authModalMode) return null;

  const isBookingsView = authModalMode === 'bookings';
  const activeTab = authModalMode === 'signup' && tab === 'signin' ? 'signup' : tab;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInUser({
      name: fullName.trim() || 'Adebayo Ogunleye',
      email: email.trim() || 'adebayo.ogunleye@gmail.com',
      phone: phone.trim() || '+234 803 412 8890',
      role: 'guest',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071029]/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isBookingsView ? 'My Bookings' : 'Account Sign In'}
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-[460px] bg-white rounded-2xl border border-[#E3E8F2] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#0D1F52] text-white flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[#9EB2DC] font-semibold">
              The Purpose Hotel &amp; Resort Cinema
            </p>
            <h2 className="font-editorial text-[20px] font-bold mt-0.5">
              {isBookingsView
                ? 'My Ticket Bookings'
                : activeTab === 'signup'
                  ? 'Create Guest Account'
                  : 'Sign In to Your Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isBookingsView ? (
          <div className="p-6 max-h-[70vh] overflow-y-auto space-y-3">
            {bookings.slice(0, 5).map((bk) => (
              <div
                key={bk.id}
                className="p-4 rounded-xl border border-[#E3E8F2] bg-[#F9FAFD] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={bk.moviePosterUrl}
                    alt={bk.movieTitle}
                    className="w-11 h-14 rounded-md object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold text-[#0F1A38] truncate">
                      {bk.movieTitle}
                    </p>
                    <p className="text-[11.5px] text-[#64748B]">
                      {bk.shortDate} · {bk.showtime} · {bk.hallLabel}
                    </p>
                    <p className="font-tabular text-[11.5px] font-semibold text-[#0D1F52] mt-0.5">
                      {bk.bookingRef} · Seats {bk.seats.join(', ')}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-tabular text-[13px] font-bold text-[#0D1F52]">
                    {formatNaira(bk.totalAmount)}
                  </p>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                      bk.paymentStatus === 'Paid'
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : bk.paymentStatus === 'Pending'
                          ? 'bg-[#EEF2FF] text-[#1E3A8A]'
                          : 'bg-[#FEE2E2] text-[#DC2626]'
                    }`}
                  >
                    {bk.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6">
            {/* Switch Tabs */}
            <div className="grid grid-cols-2 bg-[#F1F4F9] p-1 rounded-lg mb-5">
              <button
                type="button"
                onClick={() => setTab('signin')}
                className={`py-2 rounded-md text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  activeTab === 'signin'
                    ? 'bg-white text-[#0D1F52] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F1A38]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setTab('signup')}
                className={`py-2 rounded-md text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  activeTab === 'signup'
                    ? 'bg-white text-[#0D1F52] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F1A38]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {activeTab === 'signup' && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1A38] mb-1.5">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#7B879E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-[#D3DAE8] text-[13.5px] text-[#0F1A38]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1A38] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7B879E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-[#D3DAE8] text-[13.5px] text-[#0F1A38]"
                  />
                </div>
              </div>

              {activeTab === 'signup' && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1A38] mb-1.5">
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#7B879E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-[#D3DAE8] text-[13.5px] text-[#0F1A38]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1A38] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7B879E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-[#D3DAE8] text-[13.5px] text-[#0F1A38]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
              >
                {activeTab === 'signup' ? 'Create Account & Continue' : 'Sign In'}
              </button>
            </form>

            {/* Cinema Manager Portal Shortcut */}
            <div className="mt-5 pt-4 border-t border-[#E5E9F2] flex items-center justify-between gap-3 bg-[#F2F5FC] -mx-6 -mb-6 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2451C6] shrink-0" />
                <div>
                  <p className="text-[12px] font-semibold text-[#0F1A38]">Cinema Box Office Staff?</p>
                  <p className="text-[11px] text-[#64748B]">
                    Open Cinema Management Dashboard
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  signInUser({
                    name: 'Tunde Adeyemi',
                    email: 'tunde.adeyemi@thepurposehotel.ng',
                    phone: '+234 803 555 0149',
                    role: 'admin',
                  });
                  navigate('/admin');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#0D1F52] text-[12px] font-semibold hover:bg-[#EEF2FF] transition-colors shrink-0 cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" />
                Admin Portal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
