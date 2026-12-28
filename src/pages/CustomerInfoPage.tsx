import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Mail, Phone, User } from 'lucide-react';
import { BookingStepper } from '../components/BookingStepper';
import { useCinema } from '../context/CinemaContext';
import { formatNaira, SCREENING_DATES } from '../data/cinemaData';

export function CustomerInfoPage() {
  const navigate = useNavigate();
  const {
    movies,
    pricing,
    bookingDraft,
    currentUser,
    getMovieBySlug,
    getShowtimesForMovieAndDate,
    getPriceForHall,
    updateCustomerDetails,
    openAuthModal,
  } = useCinema();

  const [fullName, setFullName] = useState(bookingDraft.customer.fullName);
  const [email, setEmail] = useState(bookingDraft.customer.email);
  const [phone, setPhone] = useState(bookingDraft.customer.phone);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; phone?: string }>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phone);
    }
  }, [currentUser]);

  const movie = useMemo(
    () => getMovieBySlug(bookingDraft.movieSlug) ?? movies[0],
    [bookingDraft.movieSlug, getMovieBySlug, movies]
  );

  const selectedDate =
    SCREENING_DATES.find((d) => d.id === bookingDraft.dateId) ?? SCREENING_DATES[0];
  const dateShowtimes = getShowtimesForMovieAndDate(movie.id, selectedDate.id);
  const selectedShowtime =
    dateShowtimes.find((s) => s.id === bookingDraft.showtimeId) ?? dateShowtimes[0];

  const pricePerSeat = selectedShowtime ? getPriceForHall(selectedShowtime.hallType) : pricing.vipPrice;
  const seats = bookingDraft.selectedSeats.length > 0 ? bookingDraft.selectedSeats : ['D4', 'D5'];
  const ticketQty = seats.length;
  const subtotal = pricePerSeat * ticketQty;
  const totalPayable = subtotal + pricing.serviceCharge;
  const tierLabel = selectedShowtime?.hallType === 'vip' ? 'VIP Recliner' : 'Standard Seat';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the full name for cinema entrance verification.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address to receive your e-ticket.';
    }
    if (phone.trim().replace(/\D/g, '').length < 8) {
      nextErrors.phone = 'Please enter a valid Nigerian or international phone number.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    updateCustomerDetails({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
    navigate('/booking/payment');
  };

  return (
    <div className="bg-[#F7F8FC] pb-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-6">
        {/* Top Navigation & Progress Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <Link
            to={`/movies/${movie.slug}/book`}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0D1F52] hover:text-[#2451C6] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Seat Selection
          </Link>
          <BookingStepper currentStep={2} />
        </div>

        {/* Page Title */}
        <div className="mb-7">
          <h1 className="font-editorial text-[28px] sm:text-[32px] font-bold text-[#0F1A38] leading-tight">
            Customer Information
          </h1>
          <p className="text-[13.5px] text-[#5A657D] mt-1">
            Enter your contact details to receive your e-ticket and QR pass before completing
            payment.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Guest Contact Details Card */}
            <div className="lg:col-span-7">
              <section className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 sm:p-7 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
                <h2 className="font-editorial text-[22px] font-bold text-[#0F1A38]">
                  Guest Contact Details
                </h2>
                <p className="text-[13px] text-[#64748B] mt-1 pb-5 border-b border-[#E5E9F2]">
                  Your booking confirmation and entrance QR code will be sent here.
                </p>

                <div className="space-y-5 mt-5">
                  {/* Full name */}
                  <div>
                    <label
                      htmlFor="guest-full-name"
                      className="block text-[12px] font-bold text-[#0F1A38] mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="guest-full-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                      }}
                      placeholder="Adebayo Ogunleye"
                      className={`w-full h-[44px] px-3.5 rounded-[9px] border bg-white text-[14px] text-[#0F1A38] placeholder:text-[#94A3B8] transition-colors ${
                        errors.fullName ? 'border-[#DC2626]' : 'border-[#D3DAE8] focus:border-[#0D1F52]'
                      }`}
                    />
                    {errors.fullName ? (
                      <p className="text-[11.5px] text-[#DC2626] mt-1.5">{errors.fullName}</p>
                    ) : (
                      <p className="text-[11.5px] text-[#64748B] mt-1.5">
                        Matches the name presented at the cinema entrance
                      </p>
                    )}
                  </div>

                  {/* Email address */}
                  <div>
                    <label
                      htmlFor="guest-email"
                      className="block text-[12px] font-bold text-[#0F1A38] mb-1.5"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#7B879E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="guest-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="adebayo.ogunleye@gmail.com"
                        className={`w-full h-[44px] pl-10 pr-3.5 rounded-[9px] border bg-white text-[14px] text-[#0F1A38] placeholder:text-[#94A3B8] transition-colors ${
                          errors.email ? 'border-[#DC2626]' : 'border-[#D3DAE8] focus:border-[#0D1F52]'
                        }`}
                      />
                    </div>
                    {errors.email ? (
                      <p className="text-[11.5px] text-[#DC2626] mt-1.5">{errors.email}</p>
                    ) : (
                      <p className="text-[11.5px] text-[#64748B] mt-1.5">
                        We will send your downloadable e-ticket to this inbox
                      </p>
                    )}
                  </div>

                  {/* Phone number */}
                  <div>
                    <label
                      htmlFor="guest-phone"
                      className="block text-[12px] font-bold text-[#0F1A38] mb-1.5"
                    >
                      Phone number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#7B879E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="guest-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        placeholder="+234 803 412 8890"
                        className={`w-full h-[44px] pl-10 pr-3.5 rounded-[9px] border bg-white text-[14px] text-[#0F1A38] placeholder:text-[#94A3B8] transition-colors ${
                          errors.phone ? 'border-[#DC2626]' : 'border-[#D3DAE8] focus:border-[#0D1F52]'
                        }`}
                      />
                    </div>
                    {errors.phone ? (
                      <p className="text-[11.5px] text-[#DC2626] mt-1.5">{errors.phone}</p>
                    ) : (
                      <p className="text-[11.5px] text-[#64748B] mt-1.5">
                        Used for SMS booking alerts and box office assistance
                      </p>
                    )}
                  </div>
                </div>

                {/* Already have an account callout */}
                <div className="mt-6 bg-[#F2F5FC] border border-[#E2E8F7] rounded-[12px] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#E3EAFD] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-[#0D1F52]" />
                    </div>
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0D1F52]">
                        {currentUser ? `Signed in as ${currentUser.name}` : 'Already have an account?'}
                      </p>
                      <p className="text-[11.5px] text-[#5A657D]">
                        {currentUser
                          ? 'This ticket will automatically be saved to My Bookings.'
                          : 'Sign in to save this ticket to My Bookings automatically.'}
                      </p>
                    </div>
                  </div>
                  {!currentUser && (
                    <button
                      type="button"
                      onClick={() => openAuthModal('signin')}
                      className="px-4 py-2 rounded-[8px] bg-white border border-[#D3DAE8] hover:border-[#9EB0D4] text-[#0D1F52] text-[12.5px] font-semibold transition-colors shrink-0 cursor-pointer"
                    >
                      Sign In
                    </button>
                  )}
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: Review Booking Card */}
            <aside className="lg:col-span-5 lg:sticky lg:top-[92px]">
              <div className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 shadow-[0_6px_22px_-8px_rgba(13,31,82,0.08)]">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E9F2]">
                  <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                    Review Booking
                  </h2>
                  <Link
                    to={`/movies/${movie.slug}/book`}
                    className="text-[12px] font-semibold text-[#2451C6] hover:underline"
                  >
                    Edit Seats
                  </Link>
                </div>

                {/* Movie Mini Header */}
                <div className="flex items-center gap-3.5 py-4 border-b border-[#E5E9F2]">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-14 h-[76px] rounded-[8px] object-cover object-top shrink-0 shadow-xs"
                  />
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-bold text-[#0F1A38] leading-snug">
                      {movie.title}
                    </p>
                    <p className="text-[11.5px] text-[#64748B] mt-1">
                      {movie.genre} · {movie.durationMinutes} min · {movie.rating}
                    </p>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">The Purpose Cinema, Mowe</p>
                  </div>
                </div>

                {/* Screening Details */}
                <dl className="py-4 space-y-2.5 border-b border-[#E5E9F2] text-[13px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Screening Date</dt>
                    <dd className="font-bold text-[#0F1A38]">{selectedDate.fullDate}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Showtime</dt>
                    <dd className="font-bold text-[#0F1A38]">
                      {selectedShowtime?.time} · {selectedShowtime?.hallShort}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Selected Seats</dt>
                    <dd className="font-tabular font-bold text-[#0D1F52]">
                      {seats.join(', ')} ({ticketQty} {ticketQty === 1 ? 'Ticket' : 'Tickets'})
                    </dd>
                  </div>
                </dl>

                {/* Price Breakdown */}
                <dl className="py-4 space-y-2.5 text-[13px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">
                      {ticketQty} × {tierLabel} ({formatNaira(pricePerSeat)})
                    </dt>
                    <dd className="font-tabular font-bold text-[#0F1A38]">
                      {formatNaira(subtotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Booking &amp; Service Charge</dt>
                    <dd className="font-tabular font-bold text-[#0F1A38]">
                      {formatNaira(pricing.serviceCharge)}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between pt-2 pb-5">
                  <span className="text-[14.5px] font-bold text-[#0F1A38]">Total Payable</span>
                  <span className="font-tabular text-[22px] font-bold text-[#0D1F52]">
                    {formatNaira(totalPayable)}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-[8px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  Continue to Payment
                  <Lock className="w-3.5 h-3.5" />
                </button>

                <p className="text-center text-[11px] text-[#64748B] mt-3">
                  Secured checkout · Card &amp; Bank Transfer via Paystack
                </p>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
