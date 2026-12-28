import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Armchair,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Film,
  Menu,
  Pencil,
  Plus,
  Search,
  Ticket,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useCinema } from '../context/CinemaContext';
import { formatNaira, REVENUE_DATA_BY_PERIOD, SCREENING_DATES } from '../data/cinemaData';
import type { HallType, Movie, MovieStatus } from '../types/cinema';

const ADMIN_SEAT_ROWS = ['A', 'B', 'C', 'D', 'E'] as const;
const ADMIN_SEAT_COLS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const SIDEBAR_ITEMS = [
  { id: 'admin-sales', label: 'Sales & Overview', icon: BarChart3 },
  { id: 'admin-movies', label: 'Movies & Trailers', icon: Film },
  { id: 'admin-showtimes', label: 'Showtimes & Pricing', icon: Clock },
  { id: 'admin-seating', label: 'Seating Availability', icon: Armchair },
  { id: 'admin-bookings', label: 'Bookings & Payments', icon: Ticket },
] as const;

export function AdminDashboardPage() {
  const {
    movies,
    pricing,
    showtimes,
    bookings,
    getSeatMap,
    getPriceForHall,
    addMovie,
    updateMovie,
    deleteMovie,
    updatePricing,
    addShowtime,
    deleteShowtime,
    toggleAdminSeatBlock,
  } = useCinema();

  const [activeNav, setActiveNav] = useState<string>('admin-sales');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Section 1: Revenue period
  const [revenuePeriod, setRevenuePeriod] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  // Section 3: Pricing form state
  const [standardPriceInput, setStandardPriceInput] = useState(String(pricing.standardPrice));
  const [vipPriceInput, setVipPriceInput] = useState(String(pricing.vipPrice));
  const [serviceChargeInput, setServiceChargeInput] = useState(String(pricing.serviceCharge));

  // Section 4: Seating Availability screening selector
  const adminScreeningOptions = useMemo(
    () => [
      {
        key: 'admin-st-baba-24-1930',
        label: "Baba Segi's Wives · Thu Dec 24 · 7:30 PM (Hall 2 VIP)",
      },
      {
        key: 'st-four-24-1700',
        label: 'The Four · Thu Dec 24 · 5:00 PM (Hall 1 Standard)',
      },
      {
        key: 'st-bestie-25-2030',
        label: 'Bestie · Fri Dec 25 · 8:30 PM (Hall 1 Standard)',
      },
      {
        key: 'st-agbaranla-25-1600',
        label: 'Agbaranla · Fri Dec 25 · 4:00 PM (Hall 2 VIP)',
      },
    ],
    []
  );
  const [selectedScreeningKey, setSelectedScreeningKey] = useState(adminScreeningOptions[0].key);

  // Section 5: Bookings search & filter
  const [bookingSearch, setBookingSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Refunded'>('All');

  // Modals: Movie Form & Showtime Form
  const [movieModalOpen, setMovieModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [showtimeModalOpen, setShowtimeModalOpen] = useState(false);

  // Movie modal fields
  const [mTitle, setMTitle] = useState('');
  const [mGenre, setMGenre] = useState('Drama');
  const [mRating, setMRating] = useState('15');
  const [mDuration, setMDuration] = useState('120');
  const [mStatus, setMStatus] = useState<MovieStatus>('now-showing');
  const [mTrailer, setMTrailer] = useState('new-release-trailer.mp4');
  const [mSynopsis, setMSynopsis] = useState('');
  const [mDirector, setMDirector] = useState('');

  // Showtime modal fields
  const [stMovieId, setStMovieId] = useState(movies[0]?.id ?? 'movie-baba-segi');
  const [stDateId, setStDateId] = useState(SCREENING_DATES[0].id);
  const [stTime, setStTime] = useState('6:00 PM');
  const [stHallType, setStHallType] = useState<HallType>('vip');

  const revenueData = REVENUE_DATA_BY_PERIOD[revenuePeriod];
  const maxBarAmount = Math.max(...revenueData.bars.map((b) => b.amount));

  // Admin schedule rows (matches Screen 7: 4 primary active schedule slots + any newly added)
  const adminScheduleRows = useMemo(() => {
    const featuredIds = new Set([
      'st-baba-24-1930',
      'st-four-24-1700',
      'st-bestie-25-2030',
      'st-agbaranla-25-1600',
    ]);
    return showtimes.filter((s) => featuredIds.has(s.id) || s.id.startsWith('st-custom-'));
  }, [showtimes]);

  // Admin catalogue preview list (shows the 5 featured admin rows + any added movies)
  const adminCatalogueMovies = useMemo(() => {
    const primaryIds = [
      'movie-baba-segi',
      'movie-the-four',
      'movie-bestie',
      'movie-agbaranla',
      'movie-77-festac',
    ];
    const custom = movies.filter((m) => !m.id.startsWith('movie-'));
    const ordered = primaryIds
      .map((id) => movies.find((m) => m.id === id))
      .filter((m): m is Movie => Boolean(m));
    return [...custom, ...ordered];
  }, [movies]);

  const currentSeatMap = getSeatMap(selectedScreeningKey);
  const totalSeatsCount = ADMIN_SEAT_ROWS.length * ADMIN_SEAT_COLS.length; // 40
  const bookedCount = currentSeatMap.booked.filter((s) =>
    ADMIN_SEAT_ROWS.includes(s[0] as (typeof ADMIN_SEAT_ROWS)[number])
  ).length;
  const blockedCount = currentSeatMap.blocked.filter((s) =>
    ADMIN_SEAT_ROWS.includes(s[0] as (typeof ADMIN_SEAT_ROWS)[number])
  ).length;
  const availableCount = Math.max(0, totalSeatsCount - bookedCount - blockedCount);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const q = bookingSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        b.bookingRef.toLowerCase().includes(q) ||
        b.customer.fullName.toLowerCase().includes(q) ||
        b.customer.email.toLowerCase().includes(q) ||
        b.movieShortTitle.toLowerCase().includes(q);
      const matchesStatus =
        paymentStatusFilter === 'All' || b.paymentStatus === paymentStatusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [bookings, bookingSearch, paymentStatusFilter]);

  const scrollToSection = (id: string) => {
    setActiveNav(id);
    setMobileSidebarOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openAddMovieModal = () => {
    setEditingMovie(null);
    setMTitle('');
    setMGenre('Drama');
    setMRating('15');
    setMDuration('125');
    setMStatus('now-showing');
    setMTrailer('new-film-trailer.mp4');
    setMSynopsis('');
    setMDirector('Daniel Oriahi');
    setMovieModalOpen(true);
  };

  const openEditMovieModal = (movie: Movie) => {
    setEditingMovie(movie);
    setMTitle(movie.title);
    setMGenre(movie.genre);
    setMRating(movie.adminRating);
    setMDuration(String(movie.durationMinutes));
    setMStatus(movie.status);
    setMTrailer(movie.trailerFilename);
    setMSynopsis(movie.synopsis[0] ?? movie.heroSummary);
    setMDirector(movie.director);
    setMovieModalOpen(true);
  };

  const handleSaveMovie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) return;
    const mins = Math.max(60, parseInt(mDuration, 10) || 120);
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    const formattedDur = `${hrs}h ${String(rem).padStart(2, '0')}m`;
    const snippet =
      (mSynopsis.trim() || `New Nollywood release screening at The Purpose Cinema, Mowe.`).slice(
        0,
        54
      ) + '...';

    if (editingMovie) {
      updateMovie({
        ...editingMovie,
        title: mTitle.trim(),
        shortTitle: mTitle.trim().slice(0, 22),
        genre: mGenre,
        adminGenre: mGenre,
        rating: mRating,
        adminRating: mRating,
        durationMinutes: mins,
        adminDuration: formattedDur,
        status: mStatus,
        trailerFilename: mTrailer.trim() || editingMovie.trailerFilename,
        adminSnippet: snippet,
        synopsis: [mSynopsis.trim() || editingMovie.synopsis[0]],
        director: mDirector.trim() || editingMovie.director,
      });
    } else {
      const slug = mTitle
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      addMovie({
        slug: slug || `movie-${Date.now()}`,
        title: mTitle.trim(),
        shortTitle: mTitle.trim().slice(0, 22),
        status: mStatus,
        genre: mGenre,
        adminGenre: mGenre,
        durationMinutes: mins,
        adminDuration: formattedDur,
        rating: mRating,
        ratingLabel: `${mRating} Rated`,
        adminRating: mRating,
        releaseYear: mStatus === 'coming-soon' ? 2027 : 2026,
        releaseMonth: mStatus === 'coming-soon' ? 'Apr 2027' : undefined,
        posterUrl: '/images/baba-segi-poster.jpg',
        backdropUrl: '/images/baba-segi-mansion.jpg',
        trailerFilename: mTrailer.trim() || `${slug}-trailer.mp4`,
        trailerDuration: '02:15',
        heroSummary: mSynopsis.trim() || 'Screening exclusively at The Purpose Hotel & Resort Cinema.',
        synopsis: [
          mSynopsis.trim() || 'Screening exclusively at The Purpose Hotel & Resort Cinema, Mowe.',
        ],
        adminSnippet: snippet,
        director: mDirector.trim() || 'Nigerian Film Collective',
        screenplay: mDirector.trim() || 'Nigerian Film Collective',
        production: 'The Purpose Cinema Presents',
        cast: [
          { actor: 'Lead Ensemble', role: 'Starring Cast' },
        ],
      });
    }
    setMovieModalOpen(false);
  };

  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    const std = Math.max(500, parseInt(standardPriceInput, 10) || 3500);
    const vip = Math.max(500, parseInt(vipPriceInput, 10) || 5000);
    const svc = Math.max(0, parseInt(serviceChargeInput, 10) || 500);
    updatePricing({
      standardPrice: std,
      vipPrice: vip,
      serviceCharge: svc,
    });
  };

  const handleCreateShowtime = (e: React.FormEvent) => {
    e.preventDefault();
    const dateObj = SCREENING_DATES.find((d) => d.id === stDateId) ?? SCREENING_DATES[0];
    addShowtime({
      movieId: stMovieId,
      dateId: dateObj.id,
      dateLabel: dateObj.label,
      time: stTime,
      hallName: stHallType === 'vip' ? 'Hall 2 · VIP Recliner' : 'Hall 1 · Standard',
      hallShort: stHallType === 'vip' ? 'Hall 2 VIP' : 'Hall 1 Standard',
      hallType: stHallType,
    });
    setShowtimeModalOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FC]">
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#071029]/60 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* LEFT DARK NAVY SIDEBAR */}
      <aside
        className={`fixed lg:static top-0 left-0 z-50 h-screen lg:h-auto lg:min-h-screen w-[232px] bg-[#0B1B4D] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <Link to="/" className="block">
            <BrandLogo variant="admin" size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden text-white/70 hover:text-white p-1"
            aria-label="Close admin sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Admin sections" className="px-3 py-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-[12.5px] font-medium transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-white/14 text-white font-semibold'
                    : 'text-[#B8C6E0] hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Venue Card */}
        <div className="mx-3 mt-4 bg-white/8 border border-white/10 rounded-[12px] p-3.5">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#98ABD1]">
            ACTIVE VENUE
          </p>
          <p className="text-[12.5px] font-bold text-white mt-1">Mowe Flagship Multiplex</p>
          <p className="text-[11px] leading-[1.5] text-[#BDCBE4] mt-1">
            Block L14, Golden Jubilee Estate, Mowe, Ogun, Nigeria
          </p>
        </div>

        {/* Bottom Public Link & Manager Profile */}
        <div className="mt-auto border-t border-white/10 p-4 space-y-3">
          <Link
            to="/"
            className="flex items-center justify-between text-[12px] font-medium text-[#CBD5E1] hover:text-white py-1 transition-colors"
          >
            <span>View Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <div className="pt-3 border-t border-white/10 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/16 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              TA
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-white truncate">Tunde Adeyemi</p>
              <p className="text-[10.5px] text-[#98ABD1] truncate">Cinema Manager</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN ADMIN CONTENT */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White Dashboard Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#E3E8F2] px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#D8DFEC] text-[#0D1F52]"
              aria-label="Open sidebar navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.11em] text-[#2451C6]">
                OPERATIONS &amp; BOX OFFICE
              </p>
              <h1 className="font-editorial text-[22px] sm:text-[25px] font-bold text-[#0F1A38] leading-tight">
                Cinema Management Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowtimeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[#D3DAE8] bg-white hover:bg-[#F2F5FC] text-[#0F1A38] text-[12.5px] font-semibold transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#0D1F52]" />
              Add Showtime
            </button>
            <button
              type="button"
              onClick={openAddMovieModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[12.5px] font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add New Movie
            </button>
          </div>
        </header>

        {/* Dashboard Content Sections */}
        <main className="px-5 sm:px-8 py-7 space-y-9 max-w-[1160px] w-full">
          {/* 1. TICKET SALES & REVENUE */}
          <section id="admin-sales" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                  Ticket Sales &amp; Revenue
                </h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Track box-office performance across daily, weekly, and monthly periods.
                </p>
              </div>
              <div className="bg-[#EEF1F7] p-1 rounded-[9px] inline-flex text-[12px] font-semibold">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setRevenuePeriod(period)}
                    className={`px-3.5 py-1.5 rounded-[7px] transition-all cursor-pointer ${
                      revenuePeriod === period
                        ? 'bg-white text-[#0F1A38] shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F1A38]'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
              {/* Total Revenue */}
              <div className="bg-white rounded-[14px] border border-[#E3E8F2] p-4 shadow-[0_2px_8px_-4px_rgba(13,31,82,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                    TOTAL REVENUE
                  </span>
                  <span className="w-7 h-7 rounded-[7px] bg-[#EEF2FF] text-[#1E3A8A] flex items-center justify-center">
                    <Wallet className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-tabular text-[22px] font-bold text-[#0F1A38] mt-2">
                  {formatNaira(revenueData.totalRevenue)}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#16A34A]">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {revenueData.revenueDelta}
                </p>
              </div>

              {/* Tickets Sold */}
              <div className="bg-white rounded-[14px] border border-[#E3E8F2] p-4 shadow-[0_2px_8px_-4px_rgba(13,31,82,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                    TICKETS SOLD
                  </span>
                  <span className="w-7 h-7 rounded-[7px] bg-[#EEF2FF] text-[#1E3A8A] flex items-center justify-center">
                    <Ticket className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-tabular text-[22px] font-bold text-[#0F1A38] mt-2">
                  {revenueData.ticketsSold.toLocaleString()}
                </p>
                <p className="mt-1 text-[11.5px] text-[#64748B]">{revenueData.ticketsSub}</p>
              </div>

              {/* Hall Occupancy */}
              <div className="bg-white rounded-[14px] border border-[#E3E8F2] p-4 shadow-[0_2px_8px_-4px_rgba(13,31,82,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                    HALL OCCUPANCY
                  </span>
                  <span className="w-7 h-7 rounded-[7px] bg-[#EEF2FF] text-[#1E3A8A] flex items-center justify-center">
                    <Armchair className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-tabular text-[22px] font-bold text-[#0F1A38] mt-2">
                  {revenueData.hallOccupancy}
                </p>
                <p className="mt-1 text-[11.5px] text-[#64748B]">{revenueData.occupancySub}</p>
              </div>

              {/* Paystack Success */}
              <div className="bg-white rounded-[14px] border border-[#E3E8F2] p-4 shadow-[0_2px_8px_-4px_rgba(13,31,82,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                    PAYSTACK SUCCESS
                  </span>
                  <span className="w-7 h-7 rounded-[7px] bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-tabular text-[22px] font-bold text-[#0F1A38] mt-2">
                  {revenueData.paystackSuccess}
                </p>
                <p className="mt-1 text-[11.5px] text-[#64748B]">{revenueData.paystackSub}</p>
              </div>
            </div>

            {/* Hourly Sales Bar Chart Card */}
            <div className="bg-white rounded-[16px] border border-[#E3E8F2] p-5 sm:p-6 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-7">
                <div>
                  <h3 className="text-[15px] font-bold text-[#0F1A38]">{revenueData.chartTitle}</h3>
                  <p className="text-[12px] text-[#64748B] mt-0.5">{revenueData.chartSubtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 bg-[#EEF2FF] text-[#1E3A8A] text-[11px] font-semibold px-3 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E5BE8]" />
                  Live Box Office Feed
                </span>
              </div>

              {/* Bar Chart Columns */}
              <div className="h-[205px] flex items-end justify-between sm:justify-around gap-1.5 sm:gap-6 px-0 sm:px-6 pt-6">
                {revenueData.bars.map((bar, idx) => {
                  const pct = Math.max(22, Math.round((bar.amount / maxBarAmount) * 100));
                  const isHovered = hoveredBarIdx === idx;
                  return (
                    <div
                      key={bar.label}
                      className="flex-1 max-w-[78px] h-full flex flex-col items-center justify-end relative min-w-0"
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                    >
                      {isHovered && (
                        <div className="absolute -top-9 bg-[#0D1F52] text-white text-[10.5px] font-medium px-2.5 py-1 rounded-md shadow-md whitespace-nowrap z-10">
                          {formatNaira(bar.amount)} · {bar.tickets} seats
                        </div>
                      )}
                      <span className="font-tabular text-[9.5px] sm:text-[11px] font-semibold text-[#334155] mb-1.5">
                        {bar.displayValue}
                      </span>
                      <div
                        className={`w-full max-w-[36px] sm:max-w-[48px] rounded-t-[6px] transition-all duration-300 ${
                          isHovered ? 'bg-[#0D1F52]' : 'bg-[#2E5BE8]'
                        }`}
                        style={{ height: `${pct * 0.8}%` }}
                      />
                      <span className="font-tabular text-[8.5px] sm:text-[10.5px] text-[#64748B] mt-2.5 whitespace-nowrap">
                        {bar.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2. MOVIE CATALOGUE & TRAILERS */}
          <section id="admin-movies" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                  Movie Catalogue &amp; Trailers
                </h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Add, edit, or remove films, upload posters and trailers, and manage synopses and
                  genres.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddMovieModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Movie
              </button>
            </div>

            <div className="bg-white rounded-[16px] border border-[#E3E8F2] overflow-hidden shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-[#E5E9F2] bg-[#FAFBFD] text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                      <th className="py-3.5 pl-5 pr-3">Movie</th>
                      <th className="py-3.5 px-3">Genre &amp; Rating</th>
                      <th className="py-3.5 px-3">Duration</th>
                      <th className="py-3.5 px-3">Trailer &amp; Status</th>
                      <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1F7] text-[13px]">
                    {adminCatalogueMovies.map((movie) => (
                      <tr key={movie.id} className="hover:bg-[#FAFBFD] transition-colors">
                        <td className="py-3.5 pl-5 pr-3">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={movie.posterUrl}
                              alt={movie.title}
                              className="w-10 h-13 rounded-[6px] object-cover object-top shrink-0 shadow-xs"
                            />
                            <div className="min-w-0 max-w-[290px]">
                              <p className="font-bold text-[#0F1A38] leading-snug">{movie.title}</p>
                              <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                                {movie.adminSnippet}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="text-[12.5px] text-[#334155] font-medium">
                            {movie.adminGenre}
                          </p>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#EEF1F7] text-[#475569] font-tabular text-[10.5px] font-semibold">
                            {movie.adminRating}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-tabular text-[12.5px] font-semibold text-[#0F1A38]">
                          {movie.adminDuration}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              movie.status === 'now-showing'
                                ? 'bg-[#DCFCE7] text-[#15803D]'
                                : 'bg-[#EEF2FF] text-[#1E3A8A]'
                            }`}
                          >
                            {movie.status === 'now-showing' ? 'Now Showing' : 'Coming Soon'}
                          </span>
                          <p className="font-tabular text-[11px] text-[#64748B] mt-1">
                            {movie.trailerFilename}
                          </p>
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditMovieModal(movie)}
                              className="p-1.5 rounded-md text-[#2451C6] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
                              aria-label={`Edit ${movie.title}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteMovie(movie.id)}
                              className="p-1.5 rounded-md text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                              aria-label={`Delete ${movie.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 3. SCREENING DATES, SHOWTIMES & PRICING */}
          <section id="admin-showtimes" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                  Screening Dates, Showtimes &amp; Pricing
                </h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Schedule screenings across cinema halls and configure standard and VIP ticket
                  prices.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowtimeModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#D3DAE8] bg-white hover:bg-[#F2F5FC] text-[#0F1A38] text-[12.5px] font-semibold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Showtime
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Ticket Pricing Tiers Card */}
              <form
                onSubmit={handleSavePricing}
                className="lg:col-span-4 bg-white rounded-[16px] border border-[#E3E8F2] p-5 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] font-bold text-[#0F1A38]">Ticket Pricing Tiers</h3>
                  <span className="text-[11px] font-medium text-[#64748B]">NGN (₦)</span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="tier-standard"
                      className="block text-[11.5px] font-medium text-[#475569] mb-1.5"
                    >
                      Hall 1 — Standard Seat
                    </label>
                    <div className="relative">
                      <span className="font-tabular text-[13px] font-semibold text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2">
                        ₦
                      </span>
                      <input
                        id="tier-standard"
                        type="number"
                        min={500}
                        step={100}
                        value={standardPriceInput}
                        onChange={(e) => setStandardPriceInput(e.target.value)}
                        className="w-full h-10 pl-8 pr-3 rounded-[8px] border border-[#D3DAE8] font-tabular text-[13.5px] font-semibold text-[#0F1A38]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="tier-vip"
                      className="block text-[11.5px] font-medium text-[#475569] mb-1.5"
                    >
                      Hall 2 — VIP Recliner
                    </label>
                    <div className="relative">
                      <span className="font-tabular text-[13px] font-semibold text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2">
                        ₦
                      </span>
                      <input
                        id="tier-vip"
                        type="number"
                        min={500}
                        step={100}
                        value={vipPriceInput}
                        onChange={(e) => setVipPriceInput(e.target.value)}
                        className="w-full h-10 pl-8 pr-3 rounded-[8px] border border-[#D3DAE8] font-tabular text-[13.5px] font-semibold text-[#0F1A38]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="tier-service"
                      className="block text-[11.5px] font-medium text-[#475569] mb-1.5"
                    >
                      Booking Service Charge
                    </label>
                    <div className="relative">
                      <span className="font-tabular text-[13px] font-semibold text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2">
                        ₦
                      </span>
                      <input
                        id="tier-service"
                        type="number"
                        min={0}
                        step={50}
                        value={serviceChargeInput}
                        onChange={(e) => setServiceChargeInput(e.target.value)}
                        className="w-full h-10 pl-8 pr-3 rounded-[8px] border border-[#D3DAE8] font-tabular text-[13.5px] font-semibold text-[#0F1A38]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-5 w-full py-2.5 rounded-[8px] bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  Save Ticket Prices
                </button>
              </form>

              {/* Active Showtime Schedule Card */}
              <div className="lg:col-span-8 bg-white rounded-[16px] border border-[#E3E8F2] p-5 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] font-bold text-[#0F1A38]">Active Showtime Schedule</h3>
                  <span className="text-[11.5px] text-[#64748B]">Dec 24 – Dec 26, 2026</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[520px]">
                    <thead>
                      <tr className="border-b border-[#E5E9F2] text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                        <th className="py-2.5 pr-3">Movie</th>
                        <th className="py-2.5 px-3">Date &amp; Time</th>
                        <th className="py-2.5 px-3">Hall</th>
                        <th className="py-2.5 px-3">Price</th>
                        <th className="py-2.5 pl-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF1F7] text-[12.5px]">
                      {adminScheduleRows.map((st) => {
                        const movieObj = movies.find((m) => m.id === st.movieId);
                        const price = getPriceForHall(st.hallType);
                        return (
                          <tr key={st.id} className="hover:bg-[#FAFBFD]">
                            <td className="py-3.5 pr-3 font-medium text-[#0F1A38] max-w-[175px]">
                              {movieObj?.title ?? 'Scheduled Film'}
                            </td>
                            <td className="py-3.5 px-3 font-bold text-[#0F1A38]">
                              {st.dateLabel} · <span className="font-tabular">{st.time}</span>
                            </td>
                            <td className="py-3.5 px-3 text-[#475569]">{st.hallName}</td>
                            <td className="py-3.5 px-3 font-tabular font-bold text-[#0D1F52]">
                              {formatNaira(price)}
                            </td>
                            <td className="py-3.5 pl-3 text-right">
                              <button
                                type="button"
                                onClick={() => deleteShowtime(st.id)}
                                className="p-1.5 rounded-md text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                                aria-label={`Remove ${st.time} showtime`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* 4. CINEMA SEATING AVAILABILITY */}
          <section id="admin-seating" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                  Cinema Seating Availability
                </h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Click any available or blocked seat to toggle its availability for the selected
                  screening.
                </p>
              </div>
              <div className="relative">
                <select
                  aria-label="Select screening to manage seats"
                  value={selectedScreeningKey}
                  onChange={(e) => setSelectedScreeningKey(e.target.value)}
                  className="h-9 pl-3.5 pr-8 rounded-[8px] border border-[#D3DAE8] bg-white text-[12px] font-medium text-[#0F1A38] appearance-none cursor-pointer"
                >
                  {adminScreeningOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="bg-white rounded-[16px] border border-[#E3E8F2] p-5 sm:p-6 shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E9F2] mb-6">
                <div className="flex flex-wrap items-center gap-4 text-[11.5px] text-[#475569]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-[4px] border border-[#CBD5E1] bg-white" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-[4px] bg-[#DCE1EA] border border-[#CFD6E3]" />
                    Booked (Customer)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-[4px] bg-[#FEE2E2] border border-[#FCA5A5]" />
                    Blocked / Maintenance
                  </span>
                </div>
                <p className="font-tabular text-[12px] font-bold text-[#0D1F52]">
                  {availableCount} Available · {bookedCount} Booked · {blockedCount} Blocked
                </p>
              </div>

              {/* Screen Indicator */}
              <div className="max-w-[540px] mx-auto mb-6 text-center">
                <div className="h-[6px] rounded-full bg-gradient-to-r from-[#E4EAF9] via-[#CBD7F6] to-[#E4EAF9]" />
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  CINEMA SCREEN
                </p>
              </div>

              {/* 5x8 Admin Seat Matrix */}
              <div className="overflow-x-auto pb-1">
                <div className="max-w-[500px] mx-auto space-y-2 sm:space-y-2.5">
                  {ADMIN_SEAT_ROWS.map((row) => (
                    <div key={row} className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                      <span className="w-4 sm:w-5 text-[11px] font-semibold text-[#64748B] shrink-0">
                        {row}
                      </span>
                      {ADMIN_SEAT_COLS.map((col) => {
                        const seatId = `${row}${col}`;
                        const isBooked = currentSeatMap.booked.includes(seatId);
                        const isBlocked = currentSeatMap.blocked.includes(seatId);

                        return (
                          <button
                            key={seatId}
                            type="button"
                            disabled={isBooked}
                            onClick={() => toggleAdminSeatBlock(selectedScreeningKey, seatId)}
                            title={
                              isBooked
                                ? `Seat ${seatId} — Booked by customer`
                                : isBlocked
                                  ? `Seat ${seatId} — Click to unblock`
                                  : `Seat ${seatId} — Click to mark Blocked / Maintenance`
                            }
                            className={`w-8 h-8 sm:w-10 sm:h-9 rounded-[6px] font-tabular text-[10px] sm:text-[11px] font-semibold transition-all flex items-center justify-center ${
                              isBooked
                                ? 'bg-[#DCE1EA] border border-[#CFD6E3] text-[#7D879A] cursor-not-allowed'
                                : isBlocked
                                  ? 'bg-[#FEE2E2] border border-[#F87171] text-[#DC2626] hover:bg-[#FECACA] cursor-pointer'
                                  : 'bg-white border border-[#CBD5E1] text-[#0F1A38] hover:border-[#0D1F52] hover:bg-[#EEF2FF] cursor-pointer'
                            }`}
                          >
                            {seatId}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 5. CUSTOMER BOOKINGS & PAYSTACK STATUS */}
          <section id="admin-bookings" className="scroll-mt-24 pb-8">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-[20px] font-bold text-[#0F1A38]">
                  Customer Bookings &amp; Paystack Status
                </h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Review ticket reservations, seat assignments, and real-time Paystack payment
                  confirmations.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#8592A8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search ref or customer..."
                    className="h-9 w-[210px] pl-8 pr-3 rounded-[8px] border border-[#D3DAE8] bg-white text-[12px] text-[#0F1A38] placeholder:text-[#94A3B8]"
                  />
                </div>
                <div className="relative">
                  <select
                    aria-label="Filter bookings by payment status"
                    value={paymentStatusFilter}
                    onChange={(e) =>
                      setPaymentStatusFilter(
                        e.target.value as 'All' | 'Paid' | 'Pending' | 'Refunded'
                      )
                    }
                    className="h-9 pl-3 pr-8 rounded-[8px] border border-[#D3DAE8] bg-white text-[12px] font-medium text-[#0F1A38] appearance-none cursor-pointer"
                  >
                    <option value="All">All Payments</option>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[16px] border border-[#E3E8F2] overflow-hidden shadow-[0_2px_10px_-4px_rgba(13,31,82,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[740px]">
                  <thead>
                    <tr className="border-b border-[#E5E9F2] bg-[#FAFBFD] text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                      <th className="py-3.5 pl-5 pr-3">Booking Ref</th>
                      <th className="py-3.5 px-3">Customer</th>
                      <th className="py-3.5 px-3">Movie &amp; Showtime</th>
                      <th className="py-3.5 px-3">Seats</th>
                      <th className="py-3.5 px-3">Amount</th>
                      <th className="py-3.5 pl-3 pr-5">Payment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1F7] text-[12.5px]">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-[#64748B]">
                          No bookings match your current search or payment filter.
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((bk) => (
                        <tr key={bk.id} className="hover:bg-[#FAFBFD] transition-colors">
                          <td className="py-3.5 pl-5 pr-3 font-tabular font-bold text-[#0D1F52]">
                            {bk.bookingRef}
                          </td>
                          <td className="py-3.5 px-3">
                            <p className="font-semibold text-[#0F1A38]">{bk.customer.fullName}</p>
                            <p className="text-[11px] text-[#64748B]">{bk.customer.email}</p>
                          </td>
                          <td className="py-3.5 px-3">
                            <p className="font-semibold text-[#0F1A38]">{bk.movieShortTitle}</p>
                            <p className="font-tabular text-[11px] text-[#64748B]">
                              {bk.shortDate} · {bk.showtime}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 font-tabular font-bold text-[#0F1A38]">
                            {bk.seats.join(', ')}
                          </td>
                          <td className="py-3.5 px-3 font-tabular font-bold text-[#0D1F52]">
                            {formatNaira(bk.totalAmount)}
                          </td>
                          <td className="py-3.5 pl-3 pr-5">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold ${
                                bk.paymentStatus === 'Paid'
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : bk.paymentStatus === 'Pending'
                                    ? 'bg-[#EEF2FF] text-[#2451C6]'
                                    : 'bg-[#FEE2E2] text-[#DC2626]'
                              }`}
                            >
                              {bk.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* ADD / EDIT MOVIE MODAL */}
      {movieModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071029]/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setMovieModalOpen(false)}
        >
          <div
            className="w-full max-w-[500px] bg-white rounded-2xl border border-[#E3E8F2] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0D1F52] text-white flex items-center justify-between">
              <h3 className="font-editorial text-[19px] font-bold">
                {editingMovie ? 'Edit Movie Details' : 'Add New Movie to Catalogue'}
              </h3>
              <button
                type="button"
                onClick={() => setMovieModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMovie} className="p-6 space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">
                  Movie Title
                </label>
                <input
                  type="text"
                  required
                  value={mTitle}
                  onChange={(e) => setMTitle(e.target.value)}
                  placeholder="e.g., Lagos After Dark"
                  className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">Genre</label>
                  <input
                    type="text"
                    value={mGenre}
                    onChange={(e) => setMGenre(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">
                    Age Rating
                  </label>
                  <select
                    value={mRating}
                    onChange={(e) => setMRating(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px] bg-white"
                  >
                    <option value="G">G</option>
                    <option value="PG">PG</option>
                    <option value="12A">12A</option>
                    <option value="PG13">PG13</option>
                    <option value="15">15</option>
                    <option value="18">18</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={60}
                    max={240}
                    value={mDuration}
                    onChange={(e) => setMDuration(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] font-tabular text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">Status</label>
                  <select
                    value={mStatus}
                    onChange={(e) => setMStatus(e.target.value as MovieStatus)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px] bg-white"
                  >
                    <option value="now-showing">Now Showing</option>
                    <option value="coming-soon">Coming Soon</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">
                    Director
                  </label>
                  <input
                    type="text"
                    value={mDirector}
                    onChange={(e) => setMDirector(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">
                    Trailer File
                  </label>
                  <input
                    type="text"
                    value={mTrailer}
                    onChange={(e) => setMTrailer(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] font-tabular text-[12.5px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">Synopsis</label>
                <textarea
                  rows={3}
                  value={mSynopsis}
                  onChange={(e) => setMSynopsis(e.target.value)}
                  placeholder="Enter film synopsis..."
                  className="w-full p-3 rounded-lg border border-[#D3DAE8] text-[13px]"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setMovieModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D3DAE8] text-[13px] font-semibold text-[#475569] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13px] font-semibold cursor-pointer"
                >
                  {editingMovie ? 'Save Changes' : 'Publish Movie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE SHOWTIME MODAL */}
      {showtimeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071029]/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowtimeModalOpen(false)}
        >
          <div
            className="w-full max-w-[440px] bg-white rounded-2xl border border-[#E3E8F2] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0D1F52] text-white flex items-center justify-between">
              <h3 className="font-editorial text-[19px] font-bold">Schedule New Showtime</h3>
              <button
                type="button"
                onClick={() => setShowtimeModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateShowtime} className="p-6 space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">Movie</label>
                <select
                  value={stMovieId}
                  onChange={(e) => setStMovieId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px] bg-white"
                >
                  {movies
                    .filter((m) => m.status === 'now-showing')
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">
                    Screening Date
                  </label>
                  <select
                    value={stDateId}
                    onChange={(e) => setStDateId(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px] bg-white"
                  >
                    {SCREENING_DATES.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">Time</label>
                  <input
                    type="text"
                    required
                    value={stTime}
                    onChange={(e) => setStTime(e.target.value)}
                    placeholder="6:00 PM"
                    className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] font-tabular text-[13.5px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#0F1A38] mb-1">
                  Cinema Hall &amp; Pricing Tier
                </label>
                <select
                  value={stHallType}
                  onChange={(e) => setStHallType(e.target.value as HallType)}
                  className="w-full h-10 px-3 rounded-lg border border-[#D3DAE8] text-[13.5px] bg-white"
                >
                  <option value="standard">
                    Hall 1 · Standard ({formatNaira(pricing.standardPrice)})
                  </option>
                  <option value="vip">
                    Hall 2 · VIP Recliner ({formatNaira(pricing.vipPrice)})
                  </option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowtimeModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D3DAE8] text-[13px] font-semibold text-[#475569] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0D1F52] hover:bg-[#162D6E] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Create Showtime
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
