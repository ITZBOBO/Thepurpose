import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { TicketQRCode } from '../components/TicketQRCode';
import { useCinema } from '../context/CinemaContext';
import { formatNaira } from '../data/cinemaData';

export function BookingConfirmedPage() {
  const { latestConfirmedBooking, addToast } = useCinema();
  const booking = latestConfirmedBooking;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleDownloadTicket = () => {
    const ticketHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>E-Ticket ${booking.bookingRef} — The Purpose Hotel & Resort Cinema</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #F7F8FC; color: #0F1A38; padding: 32px; }
  .card { max-width: 680px; margin: 0 auto; background: #fff; border-radius: 16px; border: 1px solid #E3E8F2; overflow: hidden; }
  .head { background: #0D1F52; color: #fff; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; }
  .body { padding: 24px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding: 18px 0; border-top: 1px solid #E5E9F2; border-bottom: 1px solid #E5E9F2; margin: 18px 0; }
  .label { font-size: 11px; color: #64748B; margin-bottom: 4px; }
  .val { font-size: 14px; font-weight: 700; color: #0F1A38; }
  .mono { font-family: Consolas, monospace; color: #0D1F52; }
</style>
</head>
<body>
  <div class="card">
    <div class="head">
      <div><strong>The Purpose Hotel &amp; Resort Cinema</strong><br/><small>Block L14, Golden Jubilee Estate, Mowe</small></div>
      <div class="mono" style="color:#fff;font-size:12px;">ADMIT ${booking.ticketCount} · ${booking.hallLabel.toUpperCase()}</div>
    </div>
    <div class="body">
      <div style="font-size:11px;font-weight:700;color:#2451C6;letter-spacing:1px;">OFFICIAL CINEMA E-TICKET</div>
      <h1 style="margin:6px 0 4px;font-family:Georgia,serif;">${booking.movieTitle}</h1>
      <div style="font-size:13px;color:#64748B;">${booking.movieGenre} · ${booking.movieDuration} min · Rated ${booking.movieRating}</div>
      <div class="grid">
        <div><div class="label">Screening Date</div><div class="val">${booking.screeningDate}</div></div>
        <div><div class="label">Showtime</div><div class="val mono">${booking.showtime}</div></div>
        <div><div class="label">Selected Seats</div><div class="val mono">${booking.seats.join(', ')}</div></div>
        <div><div class="label">Amount Paid</div><div class="val mono">${formatNaira(booking.totalAmount)}</div></div>
        <div><div class="label">Payment Status</div><div class="val" style="color:#16A34A;">Paid (Paystack)</div></div>
        <div><div class="label">Booking Ref</div><div class="val mono">${booking.bookingRef}</div></div>
      </div>
      <div class="label">CUSTOMER DETAILS</div>
      <div style="font-size:13px;">${booking.customer.fullName} &nbsp;&bull;&nbsp; ${booking.customer.email} &nbsp;&bull;&nbsp; ${booking.customer.phone}</div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([ticketHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PurposeCinema-Ticket-${booking.bookingRef}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast('E-Ticket downloaded', `Saved pass for ${booking.bookingRef}.`);
  };

  return (
    <div className="bg-[#F7F8FC] py-12 px-4 sm:px-6">
      <div className="max-w-[840px] mx-auto">
        {/* Top Centered Confirmation Header */}
        <div className="text-center max-w-[640px] mx-auto mb-8">
          <div className="w-14 h-14 rounded-full bg-[#DCFCE7] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7 text-[#16A34A] stroke-[2.2]" />
          </div>

          <h1 className="font-editorial text-[32px] sm:text-[36px] font-bold text-[#0F1A38] leading-tight">
            Booking Confirmed!
          </h1>

          <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#5A657D]">
            Your seats are reserved and your e-ticket has been sent to{' '}
            <span className="text-[#334155] font-medium">{booking.customer.email}</span>.
            <br />
            Present this pass at the cinema entrance.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 bg-[#EEF2FF] text-[#475569] text-[12.5px] px-5 py-2 rounded-full">
            <span>Booking Reference:</span>
            <span className="font-tabular font-bold text-[#0D1F52] tracking-wide">
              {booking.bookingRef}
            </span>
          </div>
        </div>

        {/* Official E-Ticket Pass Card */}
        <article className="bg-white rounded-[18px] border border-[#E2E7F1] shadow-[0_18px_40px_-14px_rgba(13,31,82,0.12)] overflow-hidden">
          {/* Navy Ticket Header Bar */}
          <div className="bg-[#0D1F52] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <BrandLogo
              variant="dark"
              size="sm"
              subtitle="Block L14, Golden Jubilee Estate, Mowe"
            />
            <span className="bg-white/14 text-white font-tabular text-[11px] font-semibold tracking-wider px-3.5 py-1.5 rounded-full uppercase">
              ADMIT {booking.ticketCount} · {booking.hallLabel.toUpperCase()}
            </span>
          </div>

          {/* Ticket Two-Part Body */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Main Ticket Stub */}
            <div className="md:col-span-8 p-6 sm:p-7">
              <div className="flex items-start gap-4 pb-5 border-b border-[#E5E9F2]">
                <img
                  src={booking.moviePosterUrl}
                  alt={booking.movieTitle}
                  className="w-[68px] h-[94px] rounded-[9px] object-cover object-top shrink-0 shadow-xs"
                />
                <div className="min-w-0">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#2451C6]">
                    OFFICIAL CINEMA E-TICKET
                  </p>
                  <h2 className="font-editorial text-[19px] sm:text-[21px] font-bold text-[#0F1A38] tracking-[-0.01em] leading-snug mt-1">
                    {booking.movieTitle}
                  </h2>
                  <p className="text-[12px] text-[#64748B] mt-1">
                    {booking.movieGenre} · {booking.movieDuration} min · Rated {booking.movieRating}
                  </p>
                </div>
              </div>

              {/* 3x2 Metadata Grid */}
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4 py-5 border-b border-[#E5E9F2]">
                <div>
                  <dt className="text-[11px] text-[#64748B]">Screening Date</dt>
                  <dd className="text-[13.5px] font-bold text-[#0F1A38] mt-1">
                    {booking.screeningDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#64748B]">Showtime</dt>
                  <dd className="font-tabular text-[13.5px] font-bold text-[#0F1A38] mt-1">
                    {booking.showtime}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#64748B]">Selected Seats</dt>
                  <dd className="font-tabular text-[13.5px] font-bold text-[#0D1F52] mt-1">
                    {booking.seats.join(', ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#64748B]">Amount Paid</dt>
                  <dd className="font-tabular text-[13.5px] font-bold text-[#0D1F52] mt-1">
                    {formatNaira(booking.totalAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#64748B]">Payment Status</dt>
                  <dd className="text-[13px] font-bold text-[#16A34A] mt-1">
                    {booking.paymentStatus} (Paystack)
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#64748B]">Booking Ref</dt>
                  <dd className="font-tabular text-[12.5px] font-bold text-[#0F1A38] mt-1">
                    {booking.bookingRef}
                  </dd>
                </div>
              </dl>

              {/* Customer Details Strip */}
              <div className="pt-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#64748B] mb-1.5">
                  CUSTOMER DETAILS
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[12.5px] text-[#475569]">
                  <span className="font-semibold text-[#0F1A38]">{booking.customer.fullName}</span>
                  <span>{booking.customer.email}</span>
                  <span>{booking.customer.phone}</span>
                </div>
              </div>
            </div>

            {/* Right QR Code Stub */}
            <div className="md:col-span-4 bg-[#F9FAFD] border-t md:border-t-0 md:border-l border-dashed border-[#CBD5E1] p-6 flex flex-col items-center justify-center text-center">
              <div className="bg-white p-4 rounded-[16px] border border-[#E5E9F2] shadow-xs mb-4">
                <TicketQRCode value={booking.bookingRef} size={136} />
              </div>
              <p className="text-[13px] font-bold text-[#0D1F52]">Scan at Cinema Entrance</p>
              <p className="font-tabular text-[11.5px] text-[#64748B] mt-1">
                {booking.bookingRef}
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">Arrive 15 mins before showtime</p>
            </div>
          </div>
        </article>

        {/* Bottom Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 no-print">
          <button
            type="button"
            onClick={handleDownloadTicket}
            className="inline-flex items-center gap-2 bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13.5px] font-semibold px-6 py-3 rounded-[8px] shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Ticket
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center bg-white hover:bg-[#F2F5FC] text-[#0F1A38] border border-[#D3DAE8] text-[13.5px] font-semibold px-6 py-3 rounded-[8px] transition-colors"
          >
            Back to Home
          </Link>
        </div>

        {booking.isDemoTransaction && (
          <p className="mt-4 text-center text-[11.5px] text-[#7B879E] no-print">
            Demo booking confirmation generated locally — no real Paystack payment was charged.
          </p>
        )}
      </div>
    </div>
  );
}
