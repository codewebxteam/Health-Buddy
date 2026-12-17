import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import navbarLogo from '../assets/hb logo.png';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Upload Prescription', path: '/upload-prescription' },
    { name: 'Medicines', path: '/medicines' },
    { name: 'About Us', path: '/about-us' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className="w-full bg-white border-b border-slate-200 shadow-xs sticky top-0 z-40 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Brand Logo, Divider & Location (Basti) */}
        <div className="flex items-center shrink-0">
          <Link to="/" className="flex items-center gap-2 group">
            <img
              src={navbarLogo}
              alt="Healthbuddy Ayushman Medicals"
              className="h-14 sm:h-16 md:h-18 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </Link>
          <div className="h-9 sm:h-11 w-[2px] bg-slate-300 mx-3 sm:mx-4"></div>
          <div className="flex items-center gap-1.5 text-slate-900">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-red-500 shrink-0 drop-shadow-xs" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            <span className="font-black text-xl sm:text-2xl text-[#0f2b5c] tracking-tight drop-shadow-2xs">
              Basti
            </span>
          </div>
        </div>

        {/* Center: Navigation Links in Reference Capsule Container */}
        <div className="hidden md:flex items-center bg-[#f0f4f9] p-1.5 rounded-full border border-slate-200/90 shadow-2xs gap-0.5">
          {/* Home Link */}
          <Link
            to="/"
            className={`transition-all whitespace-nowrap flex flex-col items-center justify-center cursor-pointer ${
              location.pathname === '/'
                ? 'bg-white px-4 lg:px-5 py-1.5 rounded-full shadow-sm text-[#0284c7] font-black'
                : 'px-2.5 lg:px-3.5 py-1.5 rounded-full text-slate-700 hover:text-[#0284c7] font-extrabold text-xs sm:text-sm hover:bg-white/40'
            }`}
          >
            <span className="leading-tight">Home</span>
            {location.pathname === '/' && (
              <span className="w-3.5 h-[2.5px] bg-[#0284c7] rounded-full mt-0.5"></span>
            )}
          </Link>

          {/* Clean Links with Reference Capsule Pill Design */}
          {navLinks.map((item, idx) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={idx}
                to={item.path}
                className={`transition-all whitespace-nowrap flex flex-col items-center justify-center cursor-pointer ${
                  isActive
                    ? 'bg-white px-3.5 lg:px-4.5 py-1.5 rounded-full shadow-sm text-[#0284c7] font-black'
                    : 'px-2.5 lg:px-3 py-1.5 rounded-full text-slate-700 hover:text-[#0284c7] font-extrabold text-xs sm:text-sm hover:bg-white/40'
                }`}
              >
                <span className="leading-tight">{item.name}</span>
                {isActive && (
                  <span className="w-3.5 h-[2.5px] bg-[#0284c7] rounded-full mt-0.5"></span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Actions: WhatsApp Chat & Number */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <a
            href="https://wa.me/919455309600?text=Namaste%20Healthbuddy%2C%20mujhe%20medicine%20order%20karna%20hai"
            target="_blank"
            rel="noopener noreferrer"
            title="WhatsApp par baat karein (+91 94553 09600)"
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-[#25D366]/10 hover:bg-[#25D366] text-[#128C7E] hover:text-white border border-[#25D366]/45 text-xs md:text-sm font-extrabold tracking-wide transition-all cursor-pointer whitespace-nowrap shadow-2xs hover:shadow-md"
          >
            <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current shrink-0" viewBox="0 0 24 24">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
            </svg>
            <span className="hidden sm:inline">+91 94553 09600</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-slate-700 hover:text-[#0356C5] cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 animate-in slide-in-from-top duration-200">
          <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
            <a
              href="https://wa.me/919455309600?text=Namaste%20Healthbuddy%2C%20mujhe%20medicine%20order%20karna%20hai"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 text-xs font-extrabold text-[#128C7E] hover:text-[#075E54]"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
              </svg>
              <span>WhatsApp: +91 94553 09600</span>
            </a>
          </div>

          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0356C5] text-white font-bold text-sm"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span>Home</span>
          </Link>

          {navLinks.map((item, idx) => (
            <div key={idx} className="border-b border-slate-50 py-1.5">
              <Link
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block font-semibold text-sm ${
                  item.name === 'Upload Prescription'
                    ? 'text-emerald-700 font-bold'
                    : 'text-slate-800 hover:text-[#0356C5]'
                }`}
              >
                {item.name}
              </Link>
            </div>
          ))}
        </div>
      )}
    </nav>
  );
}
