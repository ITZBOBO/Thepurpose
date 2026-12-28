import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const goToSection = (hash: string) => {
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer id="contact" className="w-full bg-[#0D1F52] text-white no-print">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-9 pb-8 md:pt-12 md:pb-10">
        <div className="grid grid-cols-12 gap-x-4 gap-y-7 md:gap-10">
          {/* Brand Column */}
          <div className="col-span-12 md:col-span-5 pb-6 border-b border-white/12 md:pb-0 md:border-b-0">
            <Link to="/" className="inline-block">
              <BrandLogo variant="dark" />
            </Link>
            <p className="mt-3.5 text-[12.5px] sm:text-[13px] leading-[1.65] text-[#B9C6DF] max-w-[360px]">
              Block L14, Golden Jubilee Estate, Mowe, Ogun, Nigeria. Experience the finest Nigerian
              and international cinema in serene resort comfort.
            </p>
          </div>

          {/* Navigation Column (Left side on mobile) */}
          <div className="col-span-4 md:col-span-3">
            <h3 className="text-[13px] sm:text-[13.5px] font-semibold text-white mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-[12.5px] sm:text-[13px] text-[#B9C6DF]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goToSection('#now-showing')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Movies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goToSection('#about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goToSection('#contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Box Office Column (Right side on mobile) */}
          <div className="col-span-8 md:col-span-4">
            <h3 className="text-[13px] sm:text-[13.5px] font-semibold text-white mb-3">
              Contact &amp; Box Office
            </h3>
            <div className="space-y-1.5 text-[12.5px] sm:text-[13px] text-[#B9C6DF]">
              <p>
                <a href="tel:+2348035550149" className="hover:text-white transition-colors">
                  +234 (0) 803 555 0149
                </a>
              </p>
              <p>
                <a
                  href="mailto:cinema@thepurposehotel.ng"
                  className="hover:text-white transition-colors break-all sm:break-normal"
                >
                  cinema@thepurposehotel.ng
                </a>
              </p>
            </div>

            {/* Social Media Logos matched to site navy & white palette */}
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="#contact"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                title="Instagram"
                className="w-9 h-9 rounded-[8px] bg-[#162C6B] border border-white/15 text-[#E8EEF9] hover:bg-white hover:text-[#0D1F52] hover:border-white flex items-center justify-center transition-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[17px] h-[17px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>

              <a
                href="#contact"
                onClick={(e) => e.preventDefault()}
                aria-label="X (Twitter)"
                title="X (Twitter)"
                className="w-9 h-9 rounded-[8px] bg-[#162C6B] border border-white/15 text-[#E8EEF9] hover:bg-white hover:text-[#0D1F52] hover:border-white flex items-center justify-center transition-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[15px] h-[15px]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href="#contact"
                onClick={(e) => e.preventDefault()}
                aria-label="Facebook"
                title="Facebook"
                className="w-9 h-9 rounded-[8px] bg-[#162C6B] border border-white/15 text-[#E8EEF9] hover:bg-white hover:text-[#0D1F52] hover:border-white flex items-center justify-center transition-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[16px] h-[16px]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/12 bg-[#0A1944]/60">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center sm:text-left text-[11px] sm:text-[11.5px] text-[#95A6C6]">
          <p>&copy; 2026 The Purpose Hotel &amp; Resort Cinema. All rights reserved.</p>
          <p>Payments powered by Paystack</p>
        </div>
      </div>
    </footer>
  );
}
