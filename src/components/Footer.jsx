import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/hb logo.png';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-[#081b3e] via-[#061633] to-[#040e22] text-slate-300 pt-12 sm:pt-16 pb-8 border-t border-blue-900/40 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ================= MAIN 4-COLUMN FOOTER CONTENT ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-slate-800">
          {/* Column 1: Brand Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <Link to="/" className="inline-block bg-white/95 p-1 rounded-xl shadow-md">
                <img
                  src={logo}
                  alt="Healthbuddy Ayushman Medicals"
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              </Link>
              <div className="h-10 w-[2px] bg-slate-700"></div>
              <div className="flex items-center gap-1.5 text-white">
                <svg className="w-5 h-5 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span className="font-black text-xl text-white tracking-tight">Basti</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pr-2">
              <strong>Healthbuddy Ayushman Medicals</strong> Basti ka ek vishwasniya medical store hai. Yahan 100% genuine aur certified dawaiyan{' '}
              <span className="text-amber-400 font-bold">Bachat Up to 80%</span> ke sath milti hain. Experienced pharmacists dwara savdhani-purvak jaanch ke baad hi dawaiyan deliver ki jaati hain.
            </p>

            {/* Badges / Trust Markers */}
            <div className="pt-1 flex flex-wrap gap-2 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-blue-900/40 text-blue-300 border border-blue-800/60 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                100% Genuine Medicines
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-blue-900/40 text-blue-300 border border-blue-800/60 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Registered Pharmacists
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-900/30 text-amber-300 border border-amber-800/50 flex items-center gap-1.5">
                ★ Bachat Up to 80%
              </span>
            </div>
          </div>

          {/* Column 2: Quick Links (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-white text-sm font-black uppercase tracking-wider border-b border-blue-900/80 pb-2">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="text-blue-500">›</span> Home
                </Link>
              </li>
              <li>
                <Link to="/upload-prescription" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="text-blue-500">›</span> Upload Prescription
                </Link>
              </li>
              <li>
                <Link to="/about-us" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="text-blue-500">›</span> About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="text-blue-500">›</span> Contact Us
                </Link>
              </li>
              <li>
                <span className="text-slate-400 flex items-center gap-1.5 cursor-default">
                  <span className="text-blue-500">›</span> Medicines & Care
                </span>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Care & Services (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-white text-sm font-black uppercase tracking-wider border-b border-blue-900/80 pb-2">
              Hamari Sevaayein
            </h4>
            <ul className="space-y-2 text-xs text-slate-300 font-medium">
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Bachat Up to 80% on Orders
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Doorstep Fast Delivery
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Free Doctor&apos;s Prescription Verification
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> 24x7 Emergency Help
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Health & Wellness Care
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Store Info (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-white text-sm font-black uppercase tracking-wider border-b border-blue-900/80 pb-2">
              Store & Sampark
            </h4>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-red-400 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <a
                  href="https://maps.app.goo.gl/vUvskKbaWEZyKX8bA?g_st=aw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                  title="Open Live Location on Google Maps"
                >
                  <strong>M/s Healthbuddy Ayushman Medicals</strong><br />
                  Near Hanumangadhi, Jalkal Compound,<br />
                  Gandhi Nagar, Basti, Uttar Pradesh — 272001
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#FFD200] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a href="tel:+919455309600" className="hover:text-white font-bold transition">
                  +91 94553 09600 (Helpline & Query)
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-emerald-400 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                </svg>
                <a
                  href="https://wa.me/919455309600"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 font-bold transition"
                >
                  WhatsApp: +91 94553 09600
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  Timing - 10:30 morning to 9:30 evening<br />
                  <span className="text-amber-300 font-semibold">Sunday closed</span>
                </span>
              </div>

              <div className="pt-2 border-t border-blue-900/60 text-[11px] text-slate-400 space-y-1">
                <div>
                  <strong className="text-slate-200">DL No.:</strong>{' '}
                  <span className="font-mono">RLF20UP2025006043, RLF21UP2025005997</span>
                </div>
                <div>
                  <strong className="text-slate-200">GSTIN:</strong>{' '}
                  <span className="font-mono">09DEFPB6606R4ZY</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= BOTTOM COPYRIGHT BAR ================= */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Healthbuddy Ayushman Medicals, Basti. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
            <Link to="/about-us" className="hover:text-slate-200 transition">About Store</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-slate-200 transition">Contact Us</Link>
            <span>•</span>
            <span className="text-slate-400">100% Genuine Medicine Guaranteed</span>
            <span>•</span>
            <Link to="/admin/login" className="hover:text-blue-400 transition flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Admin Login
            </Link>
            <span>•</span>
            <Link to="/staff/login" className="hover:text-emerald-400 transition flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Staff Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

