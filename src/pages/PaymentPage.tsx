import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { BookingStepper } from '../components/BookingStepper';
import { useCinema } from '../context/CinemaContext';
import { formatNaira, SCREENING_DATES } from '../data/cinemaData';
import type { PaymentMethod } from '../types/cinema';

export function PaymentPage() {
  const navigate = useNavigate();
  const {
    movies,
    pricing,
    bookingDraft,
    getMovieBySlug,
    getShowtimesForMovieAndDate,
    getPriceForHall,
    completePayment,
    addToast,
  } = useCinema();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(bookingDraft.paymentMethod);
  const [cardholderName, setCardholderName] = useState(
    bookingDraft.customer.fullName || 'Adebayo Ogunleye'
  );
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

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

  const formatCardNumberInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1  ');
  };

  const formatExpiryInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
    }
    return digits;
  };

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText('9941208455');
      setCopiedAccount(true);
      addToast('Account number copied', '9941208455 (Wema Bank · Paystack Checkout)');
      setTimeout(() => setCopiedAccount(false), 2400);
    } catch {
      addToast('Account number: 9941208455', 'Copy manually for transfer.', 'info');
    }
  };

  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    setIsProcessing(true);
    window.setTimeout(() => {
      completePayment(paymentMethod);
      setIsProcessing(false);
      navigate('/booking/confirmed');
    }, 850);
  };

  return (
    <div className="bg-[#F7F8FC] pb-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-6">
        {/* Top Back Link & 3-Step Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <Link
            to="/booking/details"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0D1F52] hover:text-[#2451C6] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Customer Information
          </Link>
          <BookingStepper currentStep={3} />
        </div>

        {/* Page Title & Paystack SSL Pill */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[32px] font-bold text-[#0F1A38] leading-tight">
              Complete Payment
            </h1>
            <p className="text-[13.5px] text-[#5A657D] mt-1">
              Choose your preferred Nigerian payment method to confirm your cinema seats
              immediately.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-[#DCFCE7] text-[#15803D] text-[12px] font-semibold px-3.5 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            256-Bit SSL Encrypted · Secured by Paystack
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Payment Method Card */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handlePayNow}
              className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 sm:p-7 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E9F2] mb-5">
                <h2 className="font-editorial text-[22px] font-bold text-[#0F1A38]">
                  Payment Method
                </h2>
                <span className="bg-[#EEF2FF] text-[#1E3A8A] text-[11.5px] font-semibold px-3 py-1 rounded-full">
                  Paystack Checkout (NGN ₦)
                </span>
              </div>

              {/* Payment Method Selector Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`rounded-[12px] p-4 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-[#EEF2FF] border-[1.5px] border-[#0D1F52]'
                      : 'bg-white border border-[#D8DFEC] hover:border-[#9EB0D4]'
                  }`}
                >
                  <CreditCard
                    className={`w-5 h-5 shrink-0 ${
                      paymentMethod === 'card' ? 'text-[#0D1F52]' : 'text-[#5A657D]'
                    }`}
                  />
                  <div>
                    <p className="text-[13.5px] font-bold text-[#0D1F52]">Debit / Credit Card</p>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">Verve, Mastercard, Visa</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('transfer')}
                  className={`rounded-[12px] p-4 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                    paymentMethod === 'transfer'
                      ? 'bg-[#EEF2FF] border-[1.5px] border-[#0D1F52]'
                      : 'bg-white border border-[#D8DFEC] hover:border-[#9EB0D4]'
                  }`}
                >
                  <Landmark
                    className={`w-5 h-5 shrink-0 ${
                      paymentMethod === 'transfer' ? 'text-[#0D1F52]' : 'text-[#5A657D]'
                    }`}
                  />
                  <div>
                    <p className="text-[13.5px] font-bold text-[#0F1A38]">Bank Transfer</p>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">
                      Instant Nigerian Naira Transfer
                    </p>
                  </div>
                </button>
              </div>

              {paymentMethod === 'card' ? (
                <div className="space-y-4">
                  {/* Cardholder Name */}
                  <div>
                    <label
                      htmlFor="cardholder-name"
                      className="block text-[12px] font-bold text-[#0F1A38] mb-1.5"
                    >
                      Cardholder Name
                    </label>
                    <input
                      id="cardholder-name"
                      type="text"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      placeholder="Adebayo Ogunleye"
                      className="w-full h-[44px] px-3.5 rounded-[9px] border border-[#D3DAE8] bg-white text-[14px] text-[#0F1A38] focus:border-[#0D1F52]"
                    />
                  </div>

                  {/* Card Number */}
                  <div>
                    <label
                      htmlFor="card-number"
                      className="block text-[12px] font-bold text-[#0F1A38] mb-1.5"
                    >
                      Card Number
                    </label>
                    <div className="relative">
                      <CreditCard className="w-4 h-4 text-[#7B879E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumberInput(e.target.value))}
                        placeholder="5399   XXXX   XXXX   4812"
                        className="w-full h-[44px] pl-10 pr-3.5 rounded-[9px] border border-[#D3DAE8] bg-white font-tabular text-[13.5px] text-[#0F1A38] placeholder:text-[#8E9BB0] focus:border-[#0D1F52]"
                      />
                    </div>
                  </div>

                  {/* Expiry & CVV */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="card-expiry"
                        className="block text-[12px] font-bold text-[#0F1A38] mb-1.5"
                      >
                        Expiry Date
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        inputMode="numeric"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(formatExpiryInput(e.target.value))}
                        placeholder="MM  /  YY"
                        className="w-full h-[44px] px-3.5 rounded-[9px] border border-[#D3DAE8] bg-white font-tabular text-[13.5px] text-[#0F1A38] placeholder:text-[#8E9BB0] focus:border-[#0D1F52]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="card-cvv"
                        className="block text-[12px] font-bold text-[#0F1A38] mb-1.5"
                      >
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                        className="w-full h-[44px] px-3.5 rounded-[9px] border border-[#D3DAE8] bg-white font-tabular text-[14px] text-[#0F1A38] placeholder:text-[#64748B] focus:border-[#0D1F52]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[12px] border border-[#DCE4F5] bg-[#F8FAFE] p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#5A657D]">Bank Name</span>
                    <span className="text-[13.5px] font-bold text-[#0F1A38]">
                      Wema Bank (Paystack Virtual)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#5A657D]">Account Number</span>
                    <div className="flex items-center gap-2">
                      <span className="font-tabular text-[15px] font-bold text-[#0D1F52]">
                        9941 2084 55
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#CBD5E1] text-[11.5px] font-semibold text-[#0D1F52] hover:bg-[#EEF2FF] cursor-pointer"
                      >
                        {copiedAccount ? (
                          <>
                            <Check className="w-3 h-3 text-[#16A34A]" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#5A657D]">Account Name</span>
                    <span className="text-[13px] font-semibold text-[#0F1A38]">
                      The Purpose Cinema — Paystack
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E3E8F2]">
                    <span className="text-[12px] font-semibold text-[#5A657D]">Exact Amount</span>
                    <span className="font-tabular text-[15px] font-bold text-[#0D1F52]">
                      {formatNaira(totalPayable)}
                    </span>
                  </div>
                </div>
              )}

              {/* Paystack Gateway Security Note */}
              <div className="mt-5 bg-[#F2F5FC] border border-[#E2E8F7] rounded-[12px] px-4 py-3.5 flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#0D1F52] shrink-0 mt-0.5" />
                <p className="text-[12px] leading-[1.55] text-[#475569]">
                  Paystack Nigeria Gateway: Card, Bank Transfer, and USSD transactions are
                  processed securely in Nigerian Naira (₦). Your card details are never stored on
                  our servers.
                </p>
              </div>

              {/* Pay Now Submit CTA */}
              <button
                type="submit"
                disabled={isProcessing}
                className="mt-5 w-full py-3.5 rounded-[9px] bg-[#0D1F52] hover:bg-[#162D6E] disabled:opacity-80 text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing Sandbox Payment...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    {paymentMethod === 'transfer'
                      ? `I've Sent ${formatNaira(totalPayable)} — Verify Transfer`
                      : `Pay Now — ${formatNaira(totalPayable)}`}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* RIGHT COLUMN: Booking Summary Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-[92px]">
            <div className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 shadow-[0_6px_22px_-8px_rgba(13,31,82,0.08)]">
              <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38] pb-4 border-b border-[#E5E9F2]">
                Booking Summary
              </h2>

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

              <dl className="py-4 space-y-2.5 border-b border-[#E5E9F2] text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Customer</dt>
                  <dd className="font-bold text-[#0F1A38]">{bookingDraft.customer.fullName}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Email</dt>
                  <dd className="text-[#475569] truncate max-w-[220px]">
                    {bookingDraft.customer.email}
                  </dd>
                </div>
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

              <dl className="py-4 space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">
                    Ticket Subtotal ({ticketQty} × {formatNaira(pricePerSeat)})
                  </dt>
                  <dd className="font-tabular font-bold text-[#0F1A38]">
                    {formatNaira(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Service Charge</dt>
                  <dd className="font-tabular font-bold text-[#0F1A38]">
                    {formatNaira(pricing.serviceCharge)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[14.5px] font-bold text-[#0F1A38]">
                  Total Amount Payable
                </span>
                <span className="font-tabular text-[22px] font-bold text-[#0D1F52]">
                  {formatNaira(totalPayable)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
