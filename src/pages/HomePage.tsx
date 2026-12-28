import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Armchair,
  Bell,
  BellRing,
  Calendar,
  ChevronDown,
  Clock,
  Film,
  PlayCircle,
  Search,
  ShieldCheck,
  Speaker,
  Ticket,
  Utensils,
} from 'lucide-react';
import { useCinema } from '../context/CinemaContext';
import { formatNaira, SCREENING_DATES } from '../data/cinemaData';

export function HomePage() {
  const navigate = useNavigate();
  const {
    movies,
    pricing,
    notifiedMovieIds,
    openTrailer,
    selectMovieForBooking,
    toggleNotifyMe,
  } = useCinema();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All Genres');
  const [selectedDateId, setSelectedDateId] = useState(SCREENING_DATES[0].id);

  const featuredMovie = useMemo(
    () => movies.find((m) => m.featured) ?? movies.find((m) => m.status === 'now-showing') ?? movies[0],
    [movies]
  );

  const nowShowingAll = useMemo(
    () => movies.filter((m) => m.status === 'now-showing'),
    [movies]
  );

  const comingSoonAll = useMemo(
    () => movies.filter((m) => m.status === 'coming-soon'),
    [movies]
  );

  const availableGenres = useMemo(() => {
    const set = new Set<string>(['All Genres']);
    movies.forEach((m) => set.add(m.genre));
    return Array.from(set);
  }, [movies]);

  const filteredNowShowing = useMemo(() => {
    return nowShowingAll.filter((movie) => {
      const matchesQuery =
        !searchQuery.trim() ||
        movie.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        movie.genre.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        movie.director.toLowerCase().includes(searchQuery.trim().toLowerCase());
      const matchesGenre = selectedGenre === 'All Genres' || movie.genre === selectedGenre;
      return matchesQuery && matchesGenre;
    });
  }, [nowShowingAll, searchQuery, selectedGenre]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('All Genres');
    setSelectedDateId(SCREENING_DATES[0].id);
  };

  const handleBookNow = (slug: string) => {
    selectMovieForBooking(slug, selectedDateId);
    navigate(`/movies/${slug}`);
  };

  return (
    <div className="flex flex-col bg-[#F7F8FC]">
      {/* HERO SECTION */}
      <section className="relative w-full bg-gradient-to-br from-[#0A1842] via-[#0D1F52] to-[#102561] text-white pt-10 pb-20 lg:pt-12 lg:pb-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 bg-white text-[#0D1F52] text-[11px] font-semibold px-3 py-1 rounded-full shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2451C6]" />
                  Featured Screening · Mowe
                </span>
                <span className="inline-flex items-center bg-white/14 text-[#E2E8F0] text-[11px] font-medium px-3 py-1 rounded-full">
                  {featuredMovie.rating} · {featuredMovie.durationMinutes} min
                </span>
              </div>

              <h1 className="font-editorial font-bold text-white text-[34px] sm:text-[42px] lg:text-[48px] leading-[1.12] tracking-[-0.015em] max-w-[540px]">
                {featuredMovie.title}
              </h1>

              <p className="mt-4 text-[14.5px] leading-[1.68] text-[#C6D2E8] max-w-[515px]">
                {featuredMovie.heroSummary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#C6D2E8]">
                <span className="inline-flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-[#8EA7E9]" />
                  {featuredMovie.genre}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#8EA7E9]" />
                  {featuredMovie.durationMinutes} min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#8EA7E9]" />
                  Today: 4:30 PM · 7:30 PM
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    selectMovieForBooking(featuredMovie.slug, selectedDateId);
                    navigate(`/movies/${featuredMovie.slug}/book`);
                  }}
                  className="inline-flex items-center gap-2 bg-white hover:bg-[#EEF2FF] text-[#0D1F52] text-[13.5px] font-semibold px-5 py-2.5 rounded-[7px] shadow-sm transition-colors cursor-pointer"
                >
                  <Ticket className="w-4 h-4" />
                  Book Tickets
                </button>
                <button
                  type="button"
                  onClick={() => openTrailer(featuredMovie)}
                  className="inline-flex items-center gap-2 bg-transparent hover:bg-white/10 text-white border border-white/35 hover:border-white/70 text-[13.5px] font-semibold px-5 py-2.5 rounded-[7px] transition-colors cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  Watch Trailer
                </button>
              </div>
            </div>

            {/* Hero Right Featured Poster Card */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[332px] rounded-[14px] overflow-hidden bg-white shadow-[0_24px_48px_-12px_rgba(3,10,30,0.65)] ring-1 ring-white/10">
                <Link
                  to={`/movies/${featuredMovie.slug}`}
                  className="block relative aspect-[3/3.65] overflow-hidden group"
                >
                  <img
                    src={featuredMovie.posterUrl}
                    alt={featuredMovie.title}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </Link>
                <div className="px-4 py-3.5 bg-white flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10.5px] font-medium text-[#64748B]">
                      Standard &amp; VIP Hall
                    </p>
                    <p className="font-tabular text-[13.5px] font-bold text-[#0D1F52] mt-0.5">
                      From {formatNaira(pricing.standardPrice)}
                    </p>
                  </div>
                  <span className="bg-[#EEF2FF] text-[#1E3A8A] text-[11px] font-semibold px-2.5 py-1 rounded-full">
                    {featuredMovie.releaseYear} Release
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING SEARCH & FILTER BAR */}
      <div className="relative z-10 -mt-10 max-w-[1200px] w-full mx-auto px-5 sm:px-6">
        <div className="bg-white rounded-[14px] border border-[#E3E8F2] shadow-[0_12px_30px_-8px_rgba(13,31,82,0.08)] p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            {/* Search input */}
            <div className="md:col-span-5">
              <label
                htmlFor="movie-search"
                className="block text-[11.5px] font-semibold text-[#1E293B] mb-1.5"
              >
                Search movies
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#8592A8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="movie-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Nollywood title..."
                  className="w-full h-[42px] pl-10 pr-3.5 rounded-[8px] border border-[#D8DFEC] bg-white text-[13.5px] text-[#0F1A38] placeholder:text-[#8E9BB0] focus:border-[#0D1F52] transition-colors"
                />
              </div>
            </div>

            {/* Genre select */}
            <div className="md:col-span-3">
              <label
                htmlFor="genre-filter"
                className="block text-[11.5px] font-semibold text-[#1E293B] mb-1.5"
              >
                Genre
              </label>
              <div className="relative">
                <select
                  id="genre-filter"
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="w-full h-[42px] pl-3.5 pr-9 rounded-[8px] border border-[#D8DFEC] bg-white text-[13.5px] text-[#0F1A38] appearance-none focus:border-[#0D1F52] cursor-pointer"
                >
                  {availableGenres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#64748B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Screening date select */}
            <div className="md:col-span-3">
              <label
                htmlFor="date-filter"
                className="block text-[11.5px] font-semibold text-[#1E293B] mb-1.5"
              >
                Screening date
              </label>
              <div className="relative">
                <select
                  id="date-filter"
                  value={selectedDateId}
                  onChange={(e) => setSelectedDateId(e.target.value)}
                  className="w-full h-[42px] pl-3.5 pr-9 rounded-[8px] border border-[#D8DFEC] bg-white text-[13.5px] text-[#0F1A38] appearance-none focus:border-[#0D1F52] cursor-pointer"
                >
                  {SCREENING_DATES.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.selectLabel}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#64748B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Reset button */}
            <div className="md:col-span-1">
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full h-[42px] rounded-[8px] bg-[#EEF2FF] hover:bg-[#DFE7FD] text-[#0D1F52] text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* NOW SHOWING SECTION */}
      <section id="now-showing" className="w-full pt-12 pb-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#2451C6]">
                IN CINEMAS TODAY
              </p>
              <h2 className="font-editorial text-[28px] sm:text-[30px] font-bold text-[#0F1A38] leading-tight mt-1">
                Now Showing
              </h2>
            </div>
            <p className="text-[12.5px] text-[#64748B] font-medium">
              Showing {filteredNowShowing.length} Nollywood{' '}
              {filteredNowShowing.length === 1 ? 'film' : 'films'}
            </p>
          </div>

          {filteredNowShowing.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E3E8F2] p-12 text-center">
              <Film className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
              <h3 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                No matching films found
              </h3>
              <p className="text-[13.5px] text-[#64748B] mt-1.5 max-w-[400px] mx-auto">
                We couldn&apos;t find any screenings matching &ldquo;{searchQuery || selectedGenre}
                &rdquo;. Try clearing your search or choosing another genre.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {filteredNowShowing.map((movie) => (
                <article
                  key={movie.id}
                  className="bg-white rounded-[12px] border border-[#E3E8F2] overflow-hidden shadow-[0_2px_10px_-4px_rgba(13,31,82,0.06)] hover:shadow-[0_12px_24px_-8px_rgba(13,31,82,0.14)] transition-all flex flex-col group"
                >
                  <Link
                    to={`/movies/${movie.slug}`}
                    className="relative block aspect-[3/4.1] overflow-hidden bg-[#0D1F52]"
                  >
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 right-2.5 bg-white/95 text-[#0D1F52] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                      {movie.rating}
                    </span>
                  </Link>
                  <div className="p-3.5 flex flex-col flex-1">
                    <Link
                      to={`/movies/${movie.slug}`}
                      className="text-[13.5px] font-bold text-[#0F1A38] hover:text-[#2451C6] leading-[1.35] line-clamp-2 min-h-[36px] transition-colors"
                    >
                      {movie.title}
                    </Link>
                    <p className="text-[11.5px] text-[#64748B] mt-1 mb-3.5">
                      {movie.genre} · {movie.durationMinutes} min
                    </p>
                    <button
                      type="button"
                      onClick={() => handleBookNow(movie.slug)}
                      className="mt-auto w-full py-2 rounded-[7px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      Book Now
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* COMING SOON SECTION */}
      <section className="w-full bg-[#EEF1F7]/85 border-y border-[#E3E8F2] py-14">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#2451C6]">
                UPCOMING PREMIERES
              </p>
              <h2 className="font-editorial text-[28px] sm:text-[30px] font-bold text-[#0F1A38] leading-tight mt-1">
                Coming Soon
              </h2>
            </div>
            <p className="text-[12.5px] text-[#64748B] font-medium">
              Anticipated Nigerian releases arriving at Mowe
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {comingSoonAll.map((movie) => {
              const isNotified = notifiedMovieIds.includes(movie.id);
              return (
                <article
                  key={movie.id}
                  className="bg-white rounded-[14px] border border-[#E3E8F2] overflow-hidden shadow-[0_2px_10px_-4px_rgba(13,31,82,0.06)] hover:shadow-[0_14px_26px_-10px_rgba(13,31,82,0.12)] transition-all flex flex-col group"
                >
                  <Link
                    to={`/movies/${movie.slug}`}
                    className="relative block aspect-[3/3.6] overflow-hidden bg-[#0D1F52]"
                  >
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    {movie.releaseMonth && (
                      <span className="absolute top-3 left-3 bg-white/95 text-[#0D1F52] text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs">
                        {movie.releaseMonth}
                      </span>
                    )}
                  </Link>
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#64748B]">{movie.genre}</span>
                      <span className="bg-[#EEF2FF] text-[#1E3A8A] text-[10px] font-bold px-2 py-0.5 rounded-[5px]">
                        {movie.rating}
                      </span>
                    </div>
                    <Link
                      to={`/movies/${movie.slug}`}
                      className="text-[16px] font-bold text-[#0F1A38] hover:text-[#2451C6] mt-1 leading-snug transition-colors"
                    >
                      {movie.title}
                    </Link>
                    <p className="text-[11.5px] text-[#64748B] mt-1 mb-4">
                      {movie.cardSubMeta ?? `${movie.durationMinutes} min · Dir. ${movie.director}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleNotifyMe(movie.id, movie.title)}
                      className={`mt-auto w-full py-2.5 rounded-[7px] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                        isNotified
                          ? 'bg-[#E8F8EE] border-[#86EFAC] text-[#15803D]'
                          : 'bg-white border-[#D5DCE8] text-[#0D1F52] hover:bg-[#F2F5FC] hover:border-[#9EB0D4]'
                      }`}
                    >
                      {isNotified ? (
                        <>
                          <BellRing className="w-3.5 h-3.5" />
                          Reminder Saved
                        </>
                      ) : (
                        <>
                          <Bell className="w-3.5 h-3.5" />
                          Notify Me
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY WATCH AT THE PURPOSE HOTEL & RESORT CINEMA */}
      <section id="about" className="w-full bg-white py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy & 2x2 Amenity Grid */}
            <div className="lg:col-span-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.11em] text-[#2451C6]">
                RESORT HOSPITALITY MEETS CINEMA
              </p>
              <h2 className="font-editorial text-[28px] sm:text-[32px] font-bold text-[#0F1A38] leading-[1.2] mt-1.5">
                Why Watch at The Purpose
                <br />
                Hotel &amp; Resort Cinema
              </h2>
              <p className="mt-3 text-[14px] leading-[1.65] text-[#5A657D] max-w-[520px]">
                Nestled inside Golden Jubilee Estate in Mowe, our cinema pairs serene resort comfort
                with crisp projection, spacious seating, and seamless online booking.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-white border border-[#E3E8F2] rounded-[12px] p-4 hover:border-[#C7D4EE] transition-colors">
                  <Armchair className="w-[18px] h-[18px] text-[#0D1F52] mb-2.5" />
                  <h3 className="text-[13.5px] font-bold text-[#0F1A38]">Plush Recliner Halls</h3>
                  <p className="text-[12px] leading-[1.55] text-[#64748B] mt-1">
                    Generous legroom and tailored navy velvet seating across every row.
                  </p>
                </div>

                <div className="bg-white border border-[#E3E8F2] rounded-[12px] p-4 hover:border-[#C7D4EE] transition-colors">
                  <Speaker className="w-[18px] h-[18px] text-[#0D1F52] mb-2.5" />
                  <h3 className="text-[13.5px] font-bold text-[#0F1A38]">Dolby Digital Sound</h3>
                  <p className="text-[12px] leading-[1.55] text-[#64748B] mt-1">
                    Calibrated laser projection and immersive acoustic isolation.
                  </p>
                </div>

                <div className="bg-white border border-[#E3E8F2] rounded-[12px] p-4 hover:border-[#C7D4EE] transition-colors">
                  <Utensils className="w-[18px] h-[18px] text-[#0D1F52] mb-2.5" />
                  <h3 className="text-[13.5px] font-bold text-[#0F1A38]">
                    Resort Dining &amp; Lounge
                  </h3>
                  <p className="text-[12px] leading-[1.55] text-[#64748B] mt-1">
                    Fresh gourmet popcorn, small chops, and full resort dining steps away.
                  </p>
                </div>

                <div className="bg-white border border-[#E3E8F2] rounded-[12px] p-4 hover:border-[#C7D4EE] transition-colors">
                  <ShieldCheck className="w-[18px] h-[18px] text-[#0D1F52] mb-2.5" />
                  <h3 className="text-[13.5px] font-bold text-[#0F1A38]">
                    Instant Paystack Tickets
                  </h3>
                  <p className="text-[12px] leading-[1.55] text-[#64748B] mt-1">
                    Reserve exact seats online and scan your QR pass at the door.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Cinema Hall Showcase Card */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-[16px] border border-[#E3E8F2] overflow-hidden shadow-[0_14px_32px_-12px_rgba(13,31,82,0.12)]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#0D1F52]">
                  <img
                    src="/images/cinema-hall.jpg"
                    alt="The Purpose Hotel & Resort Cinema Hall in Mowe"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-5 py-4 bg-[#F8FAFD] border-t border-[#E3E8F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-bold text-[#0F1A38]">
                      Block L14, Golden Jubilee Estate
                    </p>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">
                      Mowe, Ogun State · Open Daily 11:00 AM – 11:00 PM
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      selectMovieForBooking(featuredMovie.slug, selectedDateId);
                      navigate(`/movies/${featuredMovie.slug}/book`);
                    }}
                    className="px-4 py-2.5 rounded-[7px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Reserve Seats
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
