"use client"

export function GlobalFooter() {
  return (
    <footer 
      className="w-full"
      style={{
        backgroundColor: '#0a0a0a',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          {/* Section 1: Follow Us */}
          <div>
            <h3 
              className="text-white mb-6 tracking-widest uppercase"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '0.875rem',
                letterSpacing: '0.2em',
                fontWeight: 400,
              }}
            >
              FOLLOW US
            </h3>
            <div className="flex items-center gap-6">
              {/* TikTok */}
              <a
                href="#"
                className="text-white hover:text-[#D4AF37] transition-colors duration-300"
                aria-label="TikTok"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="#"
                className="text-white hover:text-[#D4AF37] transition-colors duration-300"
                aria-label="Instagram"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>

              {/* X (Twitter) */}
              <a
                href="#"
                className="text-white hover:text-[#D4AF37] transition-colors duration-300"
                aria-label="X (Twitter)"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="#"
                className="text-white hover:text-[#D4AF37] transition-colors duration-300"
                aria-label="Facebook"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Section 2: Careers & Inquiries */}
          <div>
            <h3 
              className="text-white mb-2 tracking-widest uppercase"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '0.875rem',
                letterSpacing: '0.2em',
                fontWeight: 400,
              }}
            >
              CAREERS & INQUIRIES
            </h3>
            <p 
              className="text-gray-400 mb-8 text-sm"
              style={{
                fontSize: '0.75rem',
                letterSpacing: '0.05em',
              }}
            >
              Speak directly with our Talent Acquisition team.
            </p>
            <a
              href="tel:+861085551234"
              className="text-white hover:text-[#D4AF37] transition-all duration-300 block group"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '1.75rem',
                letterSpacing: '0.08em',
                fontWeight: 300,
                lineHeight: '1.6',
              }}
            >
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                +86 10 8555 1234
              </span>
            </a>
          </div>
        </div>

        {/* Section 3: Legal & Copyright */}
        <div 
          className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-500"
          style={{
            fontSize: '0.75rem',
          }}
        >
          <p>© 2025 VAYRON PERFUMES</p>
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="text-gray-500 hover:text-white transition-colors duration-300"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-gray-500 hover:text-white transition-colors duration-300"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

