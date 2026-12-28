export type MovieStatus = 'now-showing' | 'coming-soon';

export interface CastMember {
  actor: string;
  role: string;
}

export interface Movie {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  status: MovieStatus;
  genre: string;
  adminGenre: string;
  durationMinutes: number;
  adminDuration: string;
  rating: string;
  ratingLabel: string;
  adminRating: string;
  releaseYear: number;
  releaseMonth?: string;
  featured?: boolean;
  posterUrl: string;
  backdropUrl: string;
  trailerFilename: string;
  trailerDuration: string;
  heroSummary: string;
  synopsis: string[];
  adminSnippet: string;
  director: string;
  screenplay: string;
  production: string;
  cardSubMeta?: string;
  cast: CastMember[];
}

export interface ScreeningDateOption {
  id: string;
  label: string;
  fullDate: string;
  subLabel: string;
  selectLabel: string;
  showsCount: number;
}

export type HallType = 'standard' | 'vip';

export interface Showtime {
  id: string;
  movieId: string;
  dateId: string;
  dateLabel: string;
  time: string;
  hallName: string;
  hallShort: string;
  hallType: HallType;
  priceOverride?: number;
}

export interface PricingTiers {
  standardPrice: number;
  vipPrice: number;
  serviceCharge: number;
}

export interface SeatMapState {
  booked: string[];
  blocked: string[];
}

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
}

export type PaymentMethod = 'card' | 'transfer';

export interface BookingDraft {
  movieSlug: string;
  dateId: string;
  showtimeId: string;
  ticketCount: number;
  selectedSeats: string[];
  customer: CustomerDetails;
  paymentMethod: PaymentMethod;
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';

export interface ConfirmedBooking {
  id: string;
  bookingRef: string;
  movieId: string;
  movieTitle: string;
  movieShortTitle: string;
  movieGenre: string;
  movieDuration: number;
  movieRating: string;
  moviePosterUrl: string;
  screeningDate: string;
  shortDate: string;
  showtime: string;
  hallLabel: string;
  hallType: HallType;
  ticketCount: number;
  seats: string[];
  ticketPriceEach: number;
  subtotal: number;
  serviceCharge: number;
  totalAmount: number;
  customer: CustomerDetails;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
  isDemoTransaction?: boolean;
}

export interface RevenueBarPoint {
  label: string;
  amount: number;
  displayValue: string;
  tickets: number;
}

export interface RevenuePeriodData {
  period: 'Daily' | 'Weekly' | 'Monthly';
  totalRevenue: number;
  revenueDelta: string;
  ticketsSold: number;
  ticketsSub: string;
  hallOccupancy: string;
  occupancySub: string;
  paystackSuccess: string;
  paystackSub: string;
  chartTitle: string;
  chartSubtitle: string;
  bars: RevenueBarPoint[];
}

export interface UserAccount {
  name: string;
  email: string;
  phone: string;
  role: 'guest' | 'admin';
}
