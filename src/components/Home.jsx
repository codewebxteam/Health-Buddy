import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import hb1 from '../assets/hb1.png';
import UploadPrescription from './UploadPrescription';

export default function Home() {
  const [isCopied, setIsCopied] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);

  const handleShare = (e) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  return (
    <div className="w-full font-sans text-slate-900">
      {/* Main Hero Container */}
      <main className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-12">
        {/* HERO SECTION BANNER WITH EXACT RIGHT SIDE CONTENT */}
        <section className="relative rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl border border-blue-900/15 group bg-slate-950 select-none">
          {/* Aspect-Ratio Container strictly maintaining natural banner aspect ratio */}
          <div className="relative w-full aspect-[2155/730] overflow-hidden">
            {/* The Base Photo (hb1.png) */}
            <img
              src={hb1}
              alt="Healthbuddy Ayushman Medicals"
              className="w-full h-full object-cover object-center pointer-events-none"
            />

            {/* RIGHT SIDE TEXT & ACTIONS (EXACTLY AS IN USER'S REFERENCE) */}
            <div className="absolute inset-y-0 right-0 w-[44%] sm:w-[42%] flex flex-col items-center justify-center text-center px-1 sm:px-4 md:px-6 z-20 pointer-events-auto">
              {/* Heading: Bachat 25% */}
              <h1 className="text-white font-extrabold text-[clamp(11px,2.8vw,48px)] tracking-tight leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)] whitespace-nowrap">
                Bachat <span className="text-[#FFD200] font-black">25%</span>
              </h1>

              {/* Subheading: Medicine Order */}
              <h2 className="text-white font-extrabold text-[clamp(9px,2.4vw,42px)] tracking-tight leading-none mt-[2%] drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)] whitespace-nowrap">
                Medicine Order
              </h2>

              {/* Tagline Pill Badge: Stay Healthy, Stay Happy */}
              <div className="mt-[3%]">
                <span className="inline-block px-2 sm:px-4 md:px-6 py-0.5 sm:py-1 md:py-1.5 rounded-full bg-[#FFC700] hover:bg-[#FFD200] text-slate-950 font-extrabold text-[clamp(7px,1.1vw,17px)] tracking-tight shadow-md leading-none select-none transition-transform whitespace-nowrap">
                  Stay Healthy, Stay Happy
                </span>
              </div>

              {/* Action Button: Shop Now → */}
              <div className="mt-[3.5%]">
                <button
                  onClick={() => setShowOfferModal(true)}
                  className="group/btn relative inline-flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-5 md:px-7 py-1 sm:py-1.5 md:py-2.5 rounded-full bg-gradient-to-b from-[#FFD200] to-[#FFAE00] hover:from-[#FFE033] hover:to-[#FFB814] active:scale-95 text-slate-950 font-black text-[clamp(8px,1.3vw,20px)] tracking-tight shadow-2xl transition-all duration-200 cursor-pointer border border-amber-200/50 whitespace-nowrap"
                >
                  <span>Shop Now</span>
                  <span className="transition-transform duration-200 group-hover/btn:translate-x-1 font-black">
                    →
                  </span>
                  {/* Subtle pulsing glow */}
                  <span className="absolute -inset-1 rounded-full bg-amber-400/30 animate-pulse pointer-events-none -z-10"></span>
                </button>
              </div>
            </div>

            {/* Bottom-Right Circular Share Button */}
            <button
              onClick={handleShare}
              title="Share this offer"
              className="absolute right-[2%] bottom-[5%] z-20 p-[1.2%] sm:p-2 md:p-2.5 rounded-full bg-[#05378c]/80 hover:bg-[#0747b0] text-white backdrop-blur-md border border-white/25 shadow-lg transition-transform duration-200 hover:scale-110 active:scale-90 cursor-pointer flex items-center justify-center"
            >
              <svg
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </button>
          </div>
        </section>

        {/* Copy Link Toast Notification */}
        {isCopied && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 border border-slate-700 animate-bounce text-sm">
            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
            </svg>
            <span>Offer link copied to clipboard!</span>
          </div>
        )}

        {/* 4 Feature Highlights / Trust Badges Below Hero */}
        <section className="mt-8 hidden md:grid grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3 hover:shadow-md transition">
            <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Wide Range of Medicines</h3>
              <p className="text-xs text-slate-500">Over 50,000+ certified products</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3 hover:shadow-md transition">
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Free Express Delivery</h3>
              <p className="text-xs text-slate-500">On all orders above ₹499</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3 hover:shadow-md transition">
            <div className="w-11 h-11 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Safe & Secure Shopping</h3>
              <p className="text-xs text-slate-500">100% Genuine & Batch-tested</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3 hover:shadow-md transition">
            <div className="w-11 h-11 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Expert Pharmacists</h3>
              <p className="text-xs text-slate-500">Free prescription verification</p>
            </div>
          </div>
        </section>

        {/* Upload Prescription / Receipt Section (Exact Match to Reference) */}
        <section className="mt-8 sm:mt-10" id="upload-prescription-section">
          <UploadPrescription embedded={true} />
        </section>
      </main>

      {/* Offer Modal */}
      {showOfferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowOfferModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center mb-3">
                <span className="text-2xl font-bold">25%</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">Bachat 25% Medicine Order</h3>
              <p className="text-xs text-slate-500 mt-1">
                Congratulations! Your special discount coupon for Healthbuddy Ayushman Medicals is active.
              </p>

              <div className="mt-4 p-3 bg-blue-50 border-2 border-dashed border-blue-300 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-blue-600 uppercase font-bold">Promo Code</div>
                  <div className="font-mono text-lg font-extrabold text-blue-900">HEALTH25</div>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText('HEALTH25');
                    setIsCopied(true);
                    setTimeout(() => setIsCopied(false), 2000);
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer transition"
                >
                  Copy Code
                </button>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setShowOfferModal(false)}
                  className="flex-1 py-2.5 bg-[#FFD200] hover:bg-[#FFC700] text-slate-950 font-bold rounded-xl transition text-sm cursor-pointer"
                >
                  Apply & Shop Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
