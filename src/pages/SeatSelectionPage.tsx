import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';
import { BookingStepper } from '../components/BookingStepper';
import { useCinema } from '../context/CinemaContext';
import { formatNaira, SCREENING_DATES } from '../data/cinemaData';

const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const LEFT_COLS = [1, 2, 3, 4] as const;
const RIGHT_COLS = [5, 6, 7, 8] as const;

export function SeatSelectionPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const {
    movies,
    bookingDraft,
    getMovieBySlug,
    getShowtimesForMovieAndDate,
    getPriceForHall,
    getSeatMap,
    selectMovieForBooking,
    updateBookingDraft,
    setTicketCount,
    toggleSeatSelection,
    addToast,
  } = useCinema();

  const movie = useMemo(
    () => (slug ? getMovieBySlug(slug) : undefined) ?? getMovieBySlug(bookingDraft.movieSlug) ?? movies[0],
    [slug, getMovieBySlug, bookingDraft.movieSlug, movies]
  );

  // Sync draft movie if user navigated directly via URL
  useEffect(() => {
    if (slug && slug !== bookingDraft.movieSlug) {
      selectMovieForBooking(slug);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug, bookingDraft.movieSlug, selectMovieForBooking]);

  const dateShowtimes = useMemo(
    () => getShowtimesForMovieAndDate(movie.id, bookingDraft.dateId),
    [movie.id, bookingDraft.dateId, getShowtimesForMovieAndDate]
  );

  const selectedDate =
    SCREENING_DATES.find((d) => d.id === bookingDraft.dateId) ?? SCREENING_DATES[0];
  const selectedShowtime =
    dateShowtimes.find((s) => s.id === bookingDraft.showtimeId) ?? dateShowtimes[0];

  const pricePerSeat = selectedShowtime ? getPriceForHall(selectedShowtime.hallType) : 5000;
  const seatMap = getSeatMap(selectedShowtime?.id ?? 'st-baba-24-1930');
  const occupiedSet = useMemo(
    () => new Set([...seatMap.booked, ...seatMap.blocked]),
    [seatMap]
  );

  const validSelectedSeats = bookingDraft.selectedSeats.filter((s) => !occupiedSet.has(s));
  const totalTicketCost = pricePerSeat * bookingDraft.ticketCount;
  const isReadyToContinue = validSelectedSeats.length === bookingDraft.ticketCount;

  const handleDateChange = (dateId: string) => {
    const nextSlots = getShowtimesForMovieAndDate(movie.id, dateId);
    const preferred = nextSlots.find((s) => s.time === '7:30 PM') ?? nextSlots[0];
    const nextMap = getSeatMap(preferred.id);
    const blocked = new Set([...nextMap.booked, ...nextMap.blocked]);
    const retained = bookingDraft.selectedSeats.filter((s) => !blocked.has(s));
    updateBookingDraft({
      dateId,
      showtimeId: preferred.id,
      selectedSeats: retained,
    });
  };

  const handleShowtimeChange = (showtimeId: string) => {
    const nextMap = getSeatMap(showtimeId);
    const blocked = new Set([...nextMap.booked, ...nextMap.blocked]);
    const retained = bookingDraft.selectedSeats.filter((s) => !blocked.has(s));
    updateBookingDraft({
      showtimeId,
      selectedSeats: retained,
    });
  };

  const handleContinue = () => {
    if (!isReadyToContinue) {
      addToast(
        'Select your seats to continue',
        `Please select ${bookingDraft.ticketCount} ${
          bookingDraft.ticketCount === 1 ? 'seat' : 'seats'
        } from the auditorium layout.`,
        'info'
      );
      return;
    }
    navigate('/booking/details');
  };

  const renderSeatButton = (seatId: string) => {
    const isOccupied = occupiedSet.has(seatId);
    const isSelected = validSelectedSeats.includes(seatId);

    return (
      <button
        key={seatId}
        type="button"
        disabled={isOccupied}
        onClick={() => toggleSeatSelection(seatId)}
        aria-label={`Seat ${seatId} ${
          isOccupied ? 'occupied' : isSelected ? 'selected' : 'available'
        }`}
        aria-pressed={isSelected}
        className={`w-7 h-7 sm:w-11 sm:h-10 rounded-[5px] sm:rounded-[7px] font-tabular text-[9.5px] sm:text-[11.5px] font-semibold transition-all flex items-center justify-center ${
          isOccupied
            ? 'bg-[#DCE1EA] border border-[#CFD6E3] text-[#8E98AA] cursor-not-allowed'
            : isSelected
              ? 'bg-[#0D1F52] border border-[#0D1F52] text-white shadow-xs scale-[1.02] cursor-pointer'
              : 'bg-white border border-[#CBD5E1] text-[#0F1A38] hover:border-[#0D1F52] hover:bg-[#EEF2FF] cursor-pointer'
        }`}
      >
        {seatId}
      </button>
    );
  };

  return (
    <div className="bg-[#F7F8FC] pb-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-6">
        {/* Top Back Link & 3-Step Pill Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <Link
            to={`/movies/${movie.slug}`}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0D1F52] hover:text-[#2451C6] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Movie Details
          </Link>
          <BookingStepper currentStep={1} />
        </div>

        {/* Page Title */}
        <div className="mb-7">
          <h1 className="font-editorial text-[28px] sm:text-[32px] font-bold text-[#0F1A38] leading-tight">
            Select Showtime &amp; Seats
          </h1>
          <p className="text-[13.5px] text-[#5A657D] mt-1">
            {movie.title} · The Purpose Hotel &amp; Resort Cinema, Mowe
          </p>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Date/Time, Ticket Counter, Seat Map */}
          <div className="lg:col-span-8 space-y-5">
            {/* Card 1: Preferred Date & Showtime */}
            <section className="bg-white rounded-[16px] border border-[#E3E8F2] p-5 sm:p-6 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38] mb-4">
                1. Preferred Date &amp; Showtime
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                {SCREENING_DATES.map((date) => {
                  const active = date.id === bookingDraft.dateId;
                  return (
                    <button
                      key={date.id}
                      type="button"
                      onClick={() => handleDateChange(date.id)}
                      className={`rounded-[10px] px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#EEF2FF] border-[1.5px] border-[#0D1F52]'
                          : 'bg-white border border-[#DCE2EE] hover:border-[#94A3B8]'
                      }`}
                    >
                      <p className="text-[13px] font-bold text-[#0F1A38]">{date.label}</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">{date.subLabel}</p>
                    </button>
                  );
                })}
              </div>

              <p className="text-[12px] font-bold text-[#0F1A38] mb-2.5">
                Available Screening Times
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {dateShowtimes.map((st) => {
                  const active = st.id === selectedShowtime?.id;
                  const price = getPriceForHall(st.hallType);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleShowtimeChange(st.id)}
                      className={`rounded-[10px] px-3.5 py-3 text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#EEF2FF] border-[1.5px] border-[#0D1F52]'
                          : 'bg-white border border-[#DCE2EE] hover:border-[#94A3B8]'
                      }`}
                    >
                      <p className="font-tabular text-[13.5px] font-bold text-[#0F1A38]">
                        {st.time}
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">{st.hallShort}</p>
                      <p className="font-tabular text-[12px] font-bold text-[#0D1F52] mt-1.5">
                        {formatNaira(price)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Card 2: Number of Tickets */}
            <section className="bg-white rounded-[16px] border border-[#E3E8F2] px-5 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <div>
                <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                  2. Number of Tickets
                </h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  {selectedShowtime?.hallShort ?? 'Hall 2 VIP'} · {formatNaira(pricePerSeat)} per
                  seat
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setTicketCount(bookingDraft.ticketCount - 1)}
                  disabled={bookingDraft.ticketCount <= 1}
                  aria-label="Decrease ticket count"
                  className="w-9 h-9 rounded-[8px] border border-[#D5DCE8] bg-white hover:bg-[#F2F5FC] disabled:opacity-40 flex items-center justify-center text-[#0F1A38] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-tabular text-[16px] font-bold text-[#0F1A38] min-w-[20px] text-center">
                  {bookingDraft.ticketCount}
                </span>
                <button
                  type="button"
                  onClick={() => setTicketCount(bookingDraft.ticketCount + 1)}
                  disabled={bookingDraft.ticketCount >= 8}
                  aria-label="Increase ticket count"
                  className="w-9 h-9 rounded-[8px] border border-[#D5DCE8] bg-white hover:bg-[#F2F5FC] disabled:opacity-40 flex items-center justify-center text-[#0F1A38] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* Card 3: Interactive Seat Selection Map */}
            <section className="bg-white rounded-[16px] border border-[#E3E8F2] p-5 sm:p-6 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                    3. Select Your Seats
                  </h2>
                  <p className="text-[12.5px] text-[#64748B] mt-0.5">
                    Select {bookingDraft.ticketCount}{' '}
                    {bookingDraft.ticketCount === 1 ? 'seat' : 'seats'} from the auditorium layout
                    below
                  </p>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 text-[11.5px] text-[#475569] pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-[4px] border border-[#CBD5E1] bg-white" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-[4px] bg-[#0D1F52]" />
                    Selected
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-[4px] bg-[#DCE1EA] border border-[#CFD6E3]" />
                    Occupied
                  </span>
                </div>
              </div>

              {/* Screen Banner */}
              <div className="max-w-[500px] mx-auto mb-7 text-center">
                <div className="h-[9px] rounded-full bg-gradient-to-r from-[#DCE4F7] via-[#C3D3F7] to-[#DCE4F7] border border-[#9EB4E8]" />
                <p className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  CINEMA SCREEN — {(selectedShowtime?.hallShort ?? 'HALL 2 VIP').toUpperCase()}
                </p>
              </div>

              {/* Seat Rows A - F with Center Aisle */}
              <div className="overflow-x-auto pb-2">
                <div className="max-w-[540px] mx-auto space-y-2 sm:space-y-2.5">
                  {SEAT_ROWS.map((row) => (
                    <div key={row} className="flex items-center justify-center gap-1.5 sm:gap-7">
                      <span className="w-3.5 sm:w-5 text-[10.5px] sm:text-[11.5px] font-semibold text-[#64748B] text-left shrink-0">
                        {row}
                      </span>
                      <div className="flex items-center gap-1 sm:gap-2">
                        {LEFT_COLS.map((col) => renderSeatButton(`${row}${col}`))}
                      </div>
                      <div className="w-1.5 sm:w-4 shrink-0" aria-hidden="true" />
                      <div className="flex items-center gap-1 sm:gap-2">
                        {RIGHT_COLS.map((col) => renderSeatButton(`${row}${col}`))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Sticky Booking Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-[92px]">
            <div className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 shadow-[0_6px_22px_-8px_rgba(13,31,82,0.08)]">
              <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38] pb-4 border-b border-[#E5E9F2]">
                Booking Summary
              </h2>

              <div className="flex items-center gap-3.5 py-4 border-b border-[#E5E9F2]">
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="w-14 h-[74px] rounded-[8px] object-cover object-top shrink-0 shadow-xs"
                />
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#0F1A38] leading-snug">{movie.title}</p>
                  <p className="text-[11.5px] text-[#64748B] mt-1">
                    {movie.genre} · {movie.durationMinutes} min · {movie.rating}
                  </p>
                </div>
              </div>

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
                  <dt className="text-[#64748B]">Tickets</dt>
                  <dd className="font-bold text-[#0F1A38]">
                    {bookingDraft.ticketCount}{' '}
                    {bookingDraft.ticketCount === 1 ? 'Ticket' : 'Tickets'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Selected Seats</dt>
                  <dd className="font-tabular font-bold text-[#0D1F52]">
                    {validSelectedSeats.length > 0 ? validSelectedSeats.join(', ') : 'None yet'}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between py-4">
                <span className="text-[14px] font-bold text-[#0F1A38]">Total Ticket Cost</span>
                <span className="font-tabular text-[20px] font-bold text-[#0D1F52]">
                  {formatNaira(totalTicketCost)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                className={`w-full py-3 rounded-[8px] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isReadyToContinue
                    ? 'bg-[#0D1F52] hover:bg-[#162D6E] text-white shadow-xs'
                    : 'bg-[#0D1F52]/55 text-white/90'
                }`}
              >
                Continue to Payment
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-center text-[11.5px] text-[#64748B] mt-3">
                {isReadyToContinue
                  ? 'Seats are held for 10 minutes during checkout.'
                  : `Please select ${bookingDraft.ticketCount - validSelectedSeats.length} more ${
                      bookingDraft.ticketCount - validSelectedSeats.length === 1 ? 'seat' : 'seats'
                    }.`}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
