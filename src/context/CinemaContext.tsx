import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_DAILY_SLOTS,
  INITIAL_BOOKINGS,
  INITIAL_MOVIES,
  INITIAL_PRICING,
  INITIAL_SEAT_MAPS,
  INITIAL_SHOWTIMES,
  SCREENING_DATES,
} from '../data/cinemaData';
import type {
  BookingDraft,
  ConfirmedBooking,
  CustomerDetails,
  HallType,
  Movie,
  PaymentMethod,
  PricingTiers,
  SeatMapState,
  Showtime,
  UserAccount,
} from '../types/cinema';

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning';
}

interface CinemaContextValue {
  movies: Movie[];
  pricing: PricingTiers;
  showtimes: Showtime[];
  seatMaps: Record<string, SeatMapState>;
  bookings: ConfirmedBooking[];
  bookingDraft: BookingDraft;
  latestConfirmedBooking: ConfirmedBooking;
  notifiedMovieIds: string[];
  currentUser: UserAccount | null;
  trailerMovie: Movie | null;
  authModalMode: 'signin' | 'signup' | 'bookings' | null;
  toasts: ToastMessage[];

  // Helpers
  getMovieBySlug: (slug: string) => Movie | undefined;
  getShowtimesForMovieAndDate: (movieId: string, dateId: string) => Showtime[];
  getPriceForHall: (hallType: HallType) => number;
  getSeatMap: (screeningKey: string) => SeatMapState;

  // Public booking actions
  selectMovieForBooking: (slug: string, dateId?: string, showtimeId?: string) => void;
  updateBookingDraft: (patch: Partial<BookingDraft>) => void;
  updateCustomerDetails: (customer: CustomerDetails) => void;
  toggleSeatSelection: (seatId: string) => void;
  setTicketCount: (count: number) => void;
  completePayment: (paymentMethod: PaymentMethod) => ConfirmedBooking;
  toggleNotifyMe: (movieId: string, movieTitle: string) => void;

  // Modals & Auth
  openTrailer: (movie: Movie) => void;
  closeTrailer: () => void;
  openAuthModal: (mode: 'signin' | 'signup' | 'bookings') => void;
  closeAuthModal: () => void;
  signInUser: (user: UserAccount) => void;
  signOutUser: () => void;
  addToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;

  // Admin actions
  addMovie: (movie: Omit<Movie, 'id'>) => void;
  updateMovie: (movie: Movie) => void;
  deleteMovie: (movieId: string) => void;
  updatePricing: (tiers: PricingTiers) => void;
  addShowtime: (showtime: Omit<Showtime, 'id'>) => void;
  deleteShowtime: (showtimeId: string) => void;
  toggleAdminSeatBlock: (screeningKey: string, seatId: string) => void;
}

const STORAGE_KEY = 'purpose_cinema_state_v1';

interface PersistedState {
  movies: Movie[];
  pricing: PricingTiers;
  showtimes: Showtime[];
  seatMaps: Record<string, SeatMapState>;
  bookings: ConfirmedBooking[];
  notifiedMovieIds: string[];
}

function loadPersistedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!Array.isArray(parsed.movies) || !parsed.pricing) return null;
    return parsed;
  } catch {
    return null;
  }
}

const DEFAULT_DRAFT: BookingDraft = {
  movieSlug: 'the-secret-lives-of-baba-segis-wives',
  dateId: '2026-12-24',
  showtimeId: 'st-baba-24-1930',
  ticketCount: 2,
  selectedSeats: ['D4', 'D5'],
  customer: {
    fullName: 'Adebayo Ogunleye',
    email: 'adebayo.ogunleye@gmail.com',
    phone: '+234 803 412 8890',
  },
  paymentMethod: 'card',
};

const CinemaContext = createContext<CinemaContextValue | undefined>(undefined);

export function CinemaProvider({ children }: { children: React.ReactNode }) {
  const persisted = loadPersistedState();

  const [movies, setMovies] = useState<Movie[]>(persisted?.movies ?? INITIAL_MOVIES);
  const [pricing, setPricing] = useState<PricingTiers>(persisted?.pricing ?? INITIAL_PRICING);
  const [showtimes, setShowtimes] = useState<Showtime[]>(persisted?.showtimes ?? INITIAL_SHOWTIMES);
  const [seatMaps, setSeatMaps] = useState<Record<string, SeatMapState>>(
    persisted?.seatMaps ?? INITIAL_SEAT_MAPS
  );
  const [bookings, setBookings] = useState<ConfirmedBooking[]>(
    persisted?.bookings ?? INITIAL_BOOKINGS
  );
  const [notifiedMovieIds, setNotifiedMovieIds] = useState<string[]>(
    persisted?.notifiedMovieIds ?? []
  );

  const [bookingDraft, setBookingDraft] = useState<BookingDraft>(DEFAULT_DRAFT);
  const [latestConfirmedBooking, setLatestConfirmedBooking] = useState<ConfirmedBooking>(
    persisted?.bookings?.[0] ?? INITIAL_BOOKINGS[0]
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup' | 'bookings' | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        movies,
        pricing,
        showtimes,
        seatMaps,
        bookings,
        notifiedMovieIds,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [movies, pricing, showtimes, seatMaps, bookings, notifiedMovieIds]);

  const addToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getMovieBySlug = useCallback(
    (slug: string) => movies.find((m) => m.slug === slug),
    [movies]
  );

  const getPriceForHall = useCallback(
    (hallType: HallType) => (hallType === 'vip' ? pricing.vipPrice : pricing.standardPrice),
    [pricing]
  );

  const getShowtimesForMovieAndDate = useCallback(
    (movieId: string, dateId: string): Showtime[] => {
      const explicit = showtimes.filter((s) => s.movieId === movieId && s.dateId === dateId);
      if (explicit.length >= 3) {
        return explicit;
      }
      const dateObj = SCREENING_DATES.find((d) => d.id === dateId) ?? SCREENING_DATES[0];
      const slots = dateId === '2026-12-27' ? DEFAULT_DAILY_SLOTS.slice(0, 3) : DEFAULT_DAILY_SLOTS;
      const generated: Showtime[] = slots.map((slot, idx) => ({
        id: `gen-${movieId}-${dateId}-${idx}`,
        movieId,
        dateId,
        dateLabel: dateObj.label,
        time: slot.time,
        hallName: slot.hallName,
        hallShort: slot.hallShort,
        hallType: slot.hallType,
      }));
      // Merge any custom admin showtimes with generated fallback so every date has full showtimes
      const existingTimes = new Set(explicit.map((s) => s.time));
      return [...explicit, ...generated.filter((g) => !existingTimes.has(g.time))];
    },
    [showtimes]
  );

  const getSeatMap = useCallback(
    (screeningKey: string): SeatMapState => {
      if (seatMaps[screeningKey]) return seatMaps[screeningKey];
      // Deterministic realistic occupancy for generated screenings
      return {
        booked: ['A3', 'A4', 'B5', 'B6', 'C4', 'C5', 'D6', 'E2', 'E3', 'F7', 'F8'],
        blocked: [],
      };
    },
    [seatMaps]
  );

  const selectMovieForBooking = useCallback(
    (slug: string, dateId?: string, showtimeId?: string) => {
      const targetMovie = movies.find((m) => m.slug === slug) ?? movies[0];
      const targetDate = dateId ?? '2026-12-24';
      const available = getShowtimesForMovieAndDate(targetMovie.id, targetDate);
      const preferredVip = available.find((s) => s.time === '7:30 PM') ?? available[0];
      const chosenShowtimeId = showtimeId ?? preferredVip.id;

      const seatMap = getSeatMap(chosenShowtimeId);
      const unavailable = new Set([...seatMap.booked, ...seatMap.blocked]);
      // Pre-select D4, D5 when available (matches design spec for Baba Segi 7:30 PM!)
      const defaultSeats =
        !unavailable.has('D4') && !unavailable.has('D5')
          ? ['D4', 'D5']
          : ['D1', 'D2'].filter((s) => !unavailable.has(s));

      setBookingDraft((prev) => ({
        ...prev,
        movieSlug: targetMovie.slug,
        dateId: targetDate,
        showtimeId: chosenShowtimeId,
        ticketCount: defaultSeats.length || 2,
        selectedSeats: defaultSeats,
      }));
    },
    [movies, getShowtimesForMovieAndDate, getSeatMap]
  );

  const updateBookingDraft = useCallback((patch: Partial<BookingDraft>) => {
    setBookingDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateCustomerDetails = useCallback((customer: CustomerDetails) => {
    setBookingDraft((prev) => ({ ...prev, customer }));
  }, []);

  const setTicketCount = useCallback((count: number) => {
    const clamped = Math.max(1, Math.min(8, count));
    setBookingDraft((prev) => ({
      ...prev,
      ticketCount: clamped,
      selectedSeats: prev.selectedSeats.slice(0, clamped),
    }));
  }, []);

  const toggleSeatSelection = useCallback(
    (seatId: string) => {
      setBookingDraft((prev) => {
        const map = getSeatMap(prev.showtimeId);
        if (map.booked.includes(seatId) || map.blocked.includes(seatId)) {
          return prev;
        }
        const alreadySelected = prev.selectedSeats.includes(seatId);
        if (alreadySelected) {
          return {
            ...prev,
            selectedSeats: prev.selectedSeats.filter((s) => s !== seatId),
          };
        }
        if (prev.selectedSeats.length >= prev.ticketCount) {
          // Smoothly replace oldest seat or alert limit reached — replacing oldest feels effortless!
          const nextSeats = [...prev.selectedSeats.slice(1), seatId].sort();
          return { ...prev, selectedSeats: nextSeats };
        }
        return {
          ...prev,
          selectedSeats: [...prev.selectedSeats, seatId].sort(),
        };
      });
    },
    [getSeatMap]
  );

  const completePayment = useCallback(
    (paymentMethod: PaymentMethod): ConfirmedBooking => {
      const movie = movies.find((m) => m.slug === bookingDraft.movieSlug) ?? movies[0];
      const dateObj =
        SCREENING_DATES.find((d) => d.id === bookingDraft.dateId) ?? SCREENING_DATES[0];
      const dateShowtimes = getShowtimesForMovieAndDate(movie.id, dateObj.id);
      const st =
        dateShowtimes.find((s) => s.id === bookingDraft.showtimeId) ?? dateShowtimes[0];

      const priceEach = getPriceForHall(st.hallType);
      const seats = bookingDraft.selectedSeats.length > 0 ? bookingDraft.selectedSeats : ['D4', 'D5'];
      const subtotal = priceEach * seats.length;
      const totalAmount = subtotal + pricing.serviceCharge;
      const randomNum = Math.floor(84921 + Math.random() * 14900);
      const bookingRef = `TPC-2026-${randomNum}`;

      const confirmed: ConfirmedBooking = {
        id: `bk-${Date.now()}`,
        bookingRef,
        movieId: movie.id,
        movieTitle: movie.title,
        movieShortTitle: movie.shortTitle,
        movieGenre: movie.genre,
        movieDuration: movie.durationMinutes,
        movieRating: movie.rating,
        moviePosterUrl: movie.posterUrl,
        screeningDate: dateObj.fullDate,
        shortDate: dateObj.label.replace(/^[A-Za-z]+,\s*/, ''),
        showtime: st.time,
        hallLabel: st.hallShort,
        hallType: st.hallType,
        ticketCount: seats.length,
        seats,
        ticketPriceEach: priceEach,
        subtotal,
        serviceCharge: pricing.serviceCharge,
        totalAmount,
        customer: { ...bookingDraft.customer },
        paymentMethod,
        paymentStatus: 'Paid',
        createdAt: new Date().toISOString(),
        isDemoTransaction: true,
      };

      // Mark booked seats in seat map
      setSeatMaps((prev) => {
        const current = prev[st.id] ?? {
          booked: ['A3', 'A4', 'B5', 'B6', 'C4', 'C5', 'D6', 'E2', 'E3', 'F7', 'F8'],
          blocked: [],
        };
        const mergedBooked = Array.from(new Set([...current.booked, ...seats]));
        return {
          ...prev,
          [st.id]: {
            ...current,
            booked: mergedBooked,
          },
        };
      });

      setBookings((prev) => [confirmed, ...prev]);
      setLatestConfirmedBooking(confirmed);
      setBookingDraft((prev) => ({ ...prev, paymentMethod }));
      return confirmed;
    },
    [bookingDraft, movies, getShowtimesForMovieAndDate, getPriceForHall, pricing.serviceCharge]
  );

  const toggleNotifyMe = useCallback(
    (movieId: string, movieTitle: string) => {
      setNotifiedMovieIds((prev) => {
        const exists = prev.includes(movieId);
        if (exists) {
          addToast('Reminder removed', `You will no longer be notified for ${movieTitle}.`, 'info');
          return prev.filter((id) => id !== movieId);
        }
        addToast(
          'Premiere alert saved',
          `We'll notify you as soon as ${movieTitle} tickets open in Mowe.`,
          'success'
        );
        return [...prev, movieId];
      });
    },
    [addToast]
  );

  // Admin actions
  const addMovie = useCallback(
    (movieData: Omit<Movie, 'id'>) => {
      const newMovie: Movie = {
        ...movieData,
        id: `movie-${Date.now()}`,
      };
      setMovies((prev) => [newMovie, ...prev]);
      addToast('Movie added to catalogue', `${newMovie.title} is now live.`);
    },
    [addToast]
  );

  const updateMovie = useCallback(
    (updated: Movie) => {
      setMovies((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      addToast('Movie updated', `${updated.title} details have been saved.`);
    },
    [addToast]
  );

  const deleteMovie = useCallback(
    (movieId: string) => {
      const target = movies.find((m) => m.id === movieId);
      setMovies((prev) => prev.filter((m) => m.id !== movieId));
      addToast('Movie removed', target ? `${target.title} was removed from the catalogue.` : undefined, 'info');
    },
    [movies, addToast]
  );

  const updatePricing = useCallback(
    (tiers: PricingTiers) => {
      setPricing(tiers);
      addToast(
        'Ticket prices updated',
        `Standard ₦${tiers.standardPrice.toLocaleString()} · VIP ₦${tiers.vipPrice.toLocaleString()} · Service ₦${tiers.serviceCharge.toLocaleString()}`
      );
    },
    [addToast]
  );

  const addShowtime = useCallback(
    (stData: Omit<Showtime, 'id'>) => {
      const newSt: Showtime = {
        ...stData,
        id: `st-custom-${Date.now()}`,
      };
      setShowtimes((prev) => [newSt, ...prev]);
      addToast('Showtime scheduled', `${stData.dateLabel} · ${stData.time} (${stData.hallName})`);
    },
    [addToast]
  );

  const deleteShowtime = useCallback(
    (showtimeId: string) => {
      setShowtimes((prev) => prev.filter((s) => s.id !== showtimeId));
      addToast('Showtime removed', 'The screening slot has been removed from schedule.', 'info');
    },
    [addToast]
  );

  const toggleAdminSeatBlock = useCallback((screeningKey: string, seatId: string) => {
    setSeatMaps((prev) => {
      const current = prev[screeningKey] ?? { booked: [], blocked: [] };
      if (current.booked.includes(seatId)) return prev;
      const isBlocked = current.blocked.includes(seatId);
      const nextBlocked = isBlocked
        ? current.blocked.filter((s) => s !== seatId)
        : [...current.blocked, seatId].sort();
      return {
        ...prev,
        [screeningKey]: {
          ...current,
          blocked: nextBlocked,
        },
      };
    });
  }, []);

  const signInUser = useCallback(
    (user: UserAccount) => {
      setCurrentUser(user);
      setBookingDraft((prev) => ({
        ...prev,
        customer: {
          fullName: user.name,
          email: user.email,
          phone: user.phone,
        },
      }));
      setAuthModalMode(null);
      addToast(`Welcome back, ${user.name.split(' ')[0]}`, 'Your account details are synced for booking.');
    },
    [addToast]
  );

  const signOutUser = useCallback(() => {
    setCurrentUser(null);
    addToast('Signed out', 'You have been signed out of your account.', 'info');
  }, [addToast]);

  return (
    <CinemaContext.Provider
      value={{
        movies,
        pricing,
        showtimes,
        seatMaps,
        bookings,
        bookingDraft,
        latestConfirmedBooking,
        notifiedMovieIds,
        currentUser,
        trailerMovie,
        authModalMode,
        toasts,
        getMovieBySlug,
        getShowtimesForMovieAndDate,
        getPriceForHall,
        getSeatMap,
        selectMovieForBooking,
        updateBookingDraft,
        updateCustomerDetails,
        toggleSeatSelection,
        setTicketCount,
        completePayment,
        toggleNotifyMe,
        openTrailer: setTrailerMovie,
        closeTrailer: () => setTrailerMovie(null),
        openAuthModal: setAuthModalMode,
        closeAuthModal: () => setAuthModalMode(null),
        signInUser,
        signOutUser,
        addToast,
        dismissToast,
        addMovie,
        updateMovie,
        deleteMovie,
        updatePricing,
        addShowtime,
        deleteShowtime,
        toggleAdminSeatBlock,
      }}
    >
      {children}
    </CinemaContext.Provider>
  );
}

export function useCinema(): CinemaContextValue {
  const ctx = useContext(CinemaContext);
  if (!ctx) throw new Error('useCinema must be used inside CinemaProvider');
  return ctx;
}
