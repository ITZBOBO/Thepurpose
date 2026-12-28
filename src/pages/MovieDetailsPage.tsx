import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Armchair, ArrowLeft, Bell, BellRing, Clock, Play, PlayCircle } from 'lucide-react';
import { useCinema } from '../context/CinemaContext';
import { formatNaira, SCREENING_DATES } from '../data/cinemaData';

export function MovieDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const showtimesPanelRef = useRef<HTMLDivElement>(null);

  const {
    movies,
    getMovieBySlug,
    getShowtimesForMovieAndDate,
    getPriceForHall,
    selectMovieForBooking,
    openTrailer,
    notifiedMovieIds,
    toggleNotifyMe,
  } = useCinema();

  const movie = useMemo(
    () => (slug ? getMovieBySlug(slug) : undefined) ?? movies[0],
    [slug, getMovieBySlug, movies]
  );

  const [selectedDateId, setSelectedDateId] = useState(SCREENING_DATES[0].id);
  const dateShowtimes = useMemo(
    () => getShowtimesForMovieAndDate(movie.id, selectedDateId),
    [movie.id, selectedDateId, getShowtimesForMovieAndDate]
  );

  const defaultShowtimeId = useMemo(() => {
    const vipSlot = dateShowtimes.find((s) => s.time === '7:30 PM');
    return vipSlot?.id ?? dateShowtimes[0]?.id ?? '';
  }, [dateShowtimes]);

  const [selectedShowtimeId, setSelectedShowtimeId] = useState(defaultShowtimeId);

  useEffect(() => {
    setSelectedShowtimeId(defaultShowtimeId);
  }, [defaultShowtimeId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  const selectedDate =
    SCREENING_DATES.find((d) => d.id === selectedDateId) ?? SCREENING_DATES[0];
  const selectedShowtime =
    dateShowtimes.find((s) => s.id === selectedShowtimeId) ?? dateShowtimes[0];
  const selectedPrice = selectedShowtime ? getPriceForHall(selectedShowtime.hallType) : 5000;
  const isComingSoon = movie.status === 'coming-soon';
  const isNotified = notifiedMovieIds.includes(movie.id);

  const handleProceedToSeats = () => {
    selectMovieForBooking(movie.slug, selectedDateId, selectedShowtime?.id);
    navigate(`/movies/${movie.slug}/book`);
  };

  return (
    <div className="bg-[#F7F8FC]">
      {/* DARK NAVY CINEMATIC MOVIE HERO */}
      <section className="relative w-full overflow-hidden bg-[#0A1842] text-white">
        {/* Background Mansion / Movie Backdrop Image with Deep Navy Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55 scale-105"
          style={{ backgroundImage: `url(${movie.backdropUrl})` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#09163B]/92 via-[#0B1C4C]/70 to-[#0A1842]/55"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0A1842]/92 via-[#0A1842]/20 to-[#09163B]/55"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-10 lg:pb-12">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#CBD5E1] hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Now Showing
          </Link>

          <div className="flex flex-col md:flex-row gap-7 lg:gap-9 items-start md:items-end">
            {/* Tall Poster */}
            <div className="w-[210px] sm:w-[240px] lg:w-[270px] aspect-[3/4.1] rounded-[14px] overflow-hidden shadow-[0_24px_50px_-10px_rgba(2,7,24,0.75)] ring-1 ring-white/15 shrink-0 bg-[#0D1F52]">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* Movie Title, Stat Boxes, Actions */}
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="bg-white text-[#0D1F52] text-[11px] font-semibold px-3 py-0.5 rounded-full">
                  {isComingSoon ? `Coming ${movie.releaseMonth ?? 'Soon'}` : 'Now Showing'}
                </span>
                <span className="bg-white text-[#0D1F52] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  {movie.rating}
                </span>
                <span className="bg-white/15 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                  {movie.releaseYear}
                </span>
              </div>

              <h1 className="font-editorial font-bold text-white text-[30px] sm:text-[36px] lg:text-[42px] leading-[1.14] tracking-[-0.015em]">
                {movie.title}
              </h1>

              {/* 4 Metadata Cards */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-[680px]">
                <div className="bg-[#1C326D]/75 backdrop-blur-xs border border-white/12 rounded-[10px] px-4 py-3">
                  <p className="text-[11px] text-[#A4B5D6] font-medium">Genre</p>
                  <p className="text-[14px] font-bold text-white mt-0.5">{movie.genre}</p>
                </div>
                <div className="bg-[#1C326D]/75 backdrop-blur-xs border border-white/12 rounded-[10px] px-4 py-3">
                  <p className="text-[11px] text-[#A4B5D6] font-medium">Duration</p>
                  <p className="text-[14px] font-bold text-white mt-0.5">
                    {movie.durationMinutes} min
                  </p>
                </div>
                <div className="bg-[#1C326D]/75 backdrop-blur-xs border border-white/12 rounded-[10px] px-4 py-3">
                  <p className="text-[11px] text-[#A4B5D6] font-medium">Age Rating</p>
                  <p className="text-[14px] font-bold text-white mt-0.5">{movie.ratingLabel}</p>
                </div>
                <div className="bg-[#1C326D]/75 backdrop-blur-xs border border-white/12 rounded-[10px] px-4 py-3">
                  <p className="text-[11px] text-[#A4B5D6] font-medium">Release Year</p>
                  <p className="text-[14px] font-bold text-white mt-0.5">{movie.releaseYear}</p>
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {isComingSoon ? (
                  <button
                    type="button"
                    onClick={() => toggleNotifyMe(movie.id, movie.title)}
                    className="inline-flex items-center gap-2 bg-white hover:bg-[#EEF2FF] text-[#0D1F52] text-[13px] font-semibold px-5 py-2.5 rounded-[7px] shadow-xs transition-colors cursor-pointer"
                  >
                    {isNotified ? (
                      <>
                        <BellRing className="w-4 h-4 text-[#16A34A]" />
                        Premiere Alert Active
                      </>
                    ) : (
                      <>
                        <Bell className="w-4 h-4" />
                        Notify Me on Release
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      showtimesPanelRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      })
                    }
                    className="inline-flex items-center gap-2 bg-white hover:bg-[#EEF2FF] text-[#0D1F52] text-[13px] font-semibold px-5 py-2.5 rounded-[7px] shadow-xs transition-colors cursor-pointer"
                  >
                    <Clock className="w-4 h-4" />
                    Select Showtime
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openTrailer(movie)}
                  className="inline-flex items-center gap-2 bg-transparent hover:bg-white/10 text-white border border-white/35 hover:border-white/70 text-[13px] font-semibold px-5 py-2.5 rounded-[7px] transition-colors cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  Watch Trailer
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN 2-COLUMN CONTENT */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN: Synopsis, Official Trailer Preview, Cast & Crew */}
          <div className="lg:col-span-7 space-y-6">
            {/* Synopsis Card */}
            <section className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 sm:p-7 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <h2 className="font-editorial text-[22px] font-bold text-[#0F1A38] mb-3.5">
                Synopsis
              </h2>
              <div className="space-y-3.5 text-[14px] leading-[1.72] text-[#475569]">
                {movie.synopsis.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>

            {/* Official Trailer Preview Card */}
            <section className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 sm:p-7 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-editorial text-[22px] font-bold text-[#0F1A38]">
                  Official Trailer Preview
                </h2>
                <span className="font-tabular text-[12px] text-[#64748B] font-medium">
                  {movie.trailerDuration} · HD
                </span>
              </div>

              <button
                type="button"
                onClick={() => openTrailer(movie)}
                className="relative w-full aspect-[16/10] rounded-[12px] overflow-hidden bg-[#0A1842] group cursor-pointer block text-left"
                aria-label={`Play official trailer for ${movie.title}`}
              >
                <img
                  src={movie.backdropUrl}
                  alt={`${movie.title} trailer preview`}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-[#0A1842]/28 group-hover:bg-[#0A1842]/18 transition-colors" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="w-14 h-14 rounded-full bg-white text-[#0D1F52] shadow-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="w-6 h-6 fill-[#0D1F52] ml-0.5" />
                  </span>
                  <span className="mt-3 bg-white text-[#0F1A38] text-[12px] font-semibold px-4 py-1.5 rounded-full shadow-md">
                    Preview Official Trailer
                  </span>
                </div>
              </button>
            </section>

            {/* Cast & Crew Card */}
            <section className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 sm:p-7 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <h2 className="font-editorial text-[22px] font-bold text-[#0F1A38] mb-5">
                Cast &amp; Crew
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                    DIRECTOR
                  </p>
                  <p className="text-[14px] font-bold text-[#0F1A38] mt-1">{movie.director}</p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                    SCREENPLAY
                  </p>
                  <p className="text-[14px] font-bold text-[#0F1A38] mt-1">{movie.screenplay}</p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                  PRODUCTION
                </p>
                <p className="text-[13px] text-[#475569] mt-1">{movie.production}</p>
              </div>

              <hr className="my-5 border-[#E5E9F2]" />

              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B] mb-3">
                STARRING CAST
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {movie.cast.map((member) => (
                  <div
                    key={member.actor}
                    className="bg-[#F7F9FC] border border-[#EDF0F7] rounded-[9px] px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <span className="text-[13px] font-bold text-[#0F1A38]">{member.actor}</span>
                    <span className="text-[12px] text-[#64748B]">{member.role}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Sticky Screening Dates & Showtimes */}
          <aside ref={showtimesPanelRef} className="lg:col-span-5 lg:sticky lg:top-[92px]">
            <div className="bg-white rounded-[16px] border border-[#E3E8F2] p-6 shadow-[0_6px_22px_-8px_rgba(13,31,82,0.08)]">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#2451C6]">
                THE PURPOSE CINEMA · MOWE
              </p>
              <h2 className="font-editorial text-[22px] font-bold text-[#0F1A38] mt-1 mb-5">
                Screening Dates &amp; Showtimes
              </h2>

              {isComingSoon ? (
                <div className="bg-[#F2F5FC] border border-[#DCE4F7] rounded-xl p-5 text-center">
                  <p className="text-[13.5px] font-bold text-[#0F1A38]">
                    Arriving {movie.releaseMonth ?? 'Soon'}
                  </p>
                  <p className="text-[12.5px] text-[#5A657D] mt-1.5 leading-relaxed">
                    Advance showtimes for {movie.title} will be announced soon. Set an alert to get
                    first access to Hall 2 VIP Recliner seats.
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleNotifyMe(movie.id, movie.title)}
                    className="mt-4 w-full py-3 rounded-[8px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {isNotified ? (
                      <>
                        <BellRing className="w-4 h-4" />
                        Reminder Saved
                      </>
                    ) : (
                      <>
                        <Bell className="w-4 h-4" />
                        Notify Me When Tickets Open
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <>
                  {/* Step 1: Screening Date */}
                  <div>
                    <p className="text-[12px] font-bold text-[#0F1A38] mb-2.5">
                      1. Choose a screening date
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {SCREENING_DATES.map((date) => {
                        const active = date.id === selectedDateId;
                        return (
                          <button
                            key={date.id}
                            type="button"
                            onClick={() => setSelectedDateId(date.id)}
                            className={`rounded-[10px] px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-[#EEF2FF] border-[1.5px] border-[#0D1F52]'
                                : 'bg-white border border-[#DCE2EE] hover:border-[#94A3B8]'
                            }`}
                          >
                            <p className="text-[13px] font-bold text-[#0F1A38]">{date.label}</p>
                            <p className="text-[11px] text-[#64748B] mt-0.5">
                              {date.subLabel} · {date.showsCount} shows
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Available Showtimes */}
                  <div className="mt-5">
                    <p className="text-[12px] font-bold text-[#0F1A38] mb-2.5">
                      2. Available showtimes
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {dateShowtimes.map((st) => {
                        const active = st.id === selectedShowtime?.id;
                        const stPrice = getPriceForHall(st.hallType);
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setSelectedShowtimeId(st.id)}
                            className={`rounded-[10px] px-3.5 py-3 text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-[#EEF2FF] border-[1.5px] border-[#0D1F52]'
                                : 'bg-white border border-[#DCE2EE] hover:border-[#94A3B8]'
                            }`}
                          >
                            <p className="font-tabular text-[13.5px] font-bold text-[#0F1A38]">
                              {st.time}
                            </p>
                            <p className="text-[11px] text-[#64748B] mt-0.5">{st.hallName}</p>
                            <p className="font-tabular text-[12px] font-bold text-[#0D1F52] mt-1.5">
                              {formatNaira(stPrice)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Screening Summary Box */}
                  {selectedShowtime && (
                    <div className="mt-5 bg-[#F6F8FC] border border-[#E5E9F2] rounded-[10px] px-4 py-3">
                      <p className="text-[11px] text-[#64748B] font-medium">Selected Screening</p>
                      <p className="text-[13.5px] font-bold text-[#0F1A38] mt-0.5">
                        {selectedDate.label} · {selectedShowtime.time} ·{' '}
                        {selectedShowtime.hallShort} ({formatNaira(selectedPrice)})
                      </p>
                    </div>
                  )}

                  {/* Primary CTA */}
                  <button
                    type="button"
                    onClick={handleProceedToSeats}
                    className="mt-4 w-full py-3 rounded-[8px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                  >
                    <Armchair className="w-4 h-4" />
                    Select Showtime
                  </button>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
