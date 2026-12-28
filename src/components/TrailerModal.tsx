import { useEffect, useState } from 'react';
import { Pause, Play, Ticket, Volume2, VolumeX, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCinema } from '../context/CinemaContext';

export function TrailerModal() {
  const { trailerMovie, closeTrailer, selectMovieForBooking } = useCinema();
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    if (!trailerMovie) return;
    setIsPlaying(true);
    setProgress(8);
  }, [trailerMovie]);

  useEffect(() => {
    if (!trailerMovie || !isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : +(prev + 0.7).toFixed(1)));
    }, 300);
    return () => window.clearInterval(timer);
  }, [trailerMovie, isPlaying]);

  useEffect(() => {
    if (!trailerMovie) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTrailer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trailerMovie, closeTrailer]);

  if (!trailerMovie) return null;

  const totalSeconds = 134;
  const currentSec = Math.floor((progress / 100) * totalSeconds);
  const mm = String(Math.floor(currentSec / 60)).padStart(2, '0');
  const ss = String(currentSec % 60).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071029]/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Official trailer preview for ${trailerMovie.title}`}
      onClick={closeTrailer}
    >
      <div
        className="w-full max-w-[820px] bg-[#0B1942] border border-white/15 rounded-2xl overflow-hidden shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10">
          <div>
            <p className="text-[10.5px] uppercase tracking-wider font-semibold text-[#8EA7E9]">
              Official Trailer Preview · HD
            </p>
            <h3 className="font-editorial text-[18px] font-bold text-white leading-tight">
              {trailerMovie.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeTrailer}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close trailer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Simulated Cinematic Player Stage */}
        <div className="relative aspect-video bg-[#050C21] overflow-hidden">
          <img
            src={trailerMovie.backdropUrl}
            alt={trailerMovie.title}
            className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-linear ${
              isPlaying ? 'scale-105' : 'scale-100'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050C21]/90 via-[#050C21]/25 to-transparent" />

          {/* Cinematic Caption Overlay */}
          <div className="absolute inset-x-0 bottom-16 px-6 text-center pointer-events-none">
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-medium tracking-wide text-white/90 mb-2">
              THE PURPOSE HOTEL &amp; RESORT CINEMA · MOWE
            </span>
            <p className="font-editorial text-[20px] sm:text-[24px] font-bold text-white drop-shadow">
              {progress < 33
                ? `Directed by ${trailerMovie.director}`
                : progress < 68
                  ? trailerMovie.title
                  : trailerMovie.status === 'now-showing'
                    ? 'Now Showing in Hall 1 Standard & Hall 2 VIP'
                    : `Arriving ${trailerMovie.releaseMonth ?? 'Soon'} at Mowe`}
            </p>
          </div>

          {/* Center Play/Pause Toggle */}
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="absolute inset-0 flex items-center justify-center group cursor-pointer"
            aria-label={isPlaying ? 'Pause trailer preview' : 'Play trailer preview'}
          >
            <span
              className={`w-16 h-16 rounded-full bg-white/95 text-[#0D1F52] flex items-center justify-center shadow-xl transition-all ${
                isPlaying ? 'opacity-0 group-hover:opacity-100 scale-95' : 'opacity-100 scale-100'
              }`}
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </span>
          </button>

          {/* Bottom Scrubber Controls */}
          <div className="absolute inset-x-0 bottom-0 px-5 py-3.5 bg-gradient-to-t from-[#050C21] to-transparent">
            <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mb-3 cursor-pointer">
              <div
                className="h-full bg-[#3B82F6] rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="hover:text-[#93C5FD] transition-colors cursor-pointer"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="hover:text-[#93C5FD] transition-colors cursor-pointer"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <span className="font-tabular text-[#CBD5E1]">
                  {mm}:{ss} / {trailerMovie.trailerDuration}
                </span>
              </div>
              <span className="text-[11px] text-[#94A3B8]">
                {trailerMovie.trailerFilename} (Interactive Preview)
              </span>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-3.5 bg-[#0D1F52] flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[#CBD5E1]">
            {trailerMovie.genre} · {trailerMovie.durationMinutes} min · Rated {trailerMovie.rating}
          </p>
          {trailerMovie.status === 'now-showing' && (
            <button
              type="button"
              onClick={() => {
                selectMovieForBooking(trailerMovie.slug);
                closeTrailer();
                navigate(`/movies/${trailerMovie.slug}/book`);
              }}
              className="inline-flex items-center gap-2 bg-white text-[#0D1F52] hover:bg-[#EEF2FF] px-4 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <Ticket className="w-4 h-4" />
              Book Tickets Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
