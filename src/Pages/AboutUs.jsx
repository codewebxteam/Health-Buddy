import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import hospital1 from '../assets/hospital (1).jpeg';
import hospital2 from '../assets/hospital (2).jpeg';
import directorImg from '../assets/dr3 (1).jpeg';
// Pehle wale Staff Members (Upar)
import staff1 from '../assets/d1 (1).jpeg';
import staff2 from '../assets/d1 (2).jpeg';
import staff3 from '../assets/d1 (3).jpeg';
import staff4 from '../assets/d1 (5).jpeg';
// Naye Staff Members (Neeche)
import staff5 from '../assets/dr3 (2).jpeg';
import staff6 from '../assets/dr3 (3).jpeg';
import staff7 from '../assets/dr3 (4).jpeg';
import staff8 from '../assets/dr8.jpg';

export default function AboutUs() {
  // Hospital Facility Photo Slider
  const hospitalSlides = [
    {
      id: 1,
      image: hospital1,
      title: 'Healthbuddy Ayushman Hospital',
      tag: 'Hospital & Healthcare Facility',
    },
    {
      id: 2,
      image: hospital2,
      title: 'Healthbuddy Ayushman Medicals',
      tag: 'Retail Pharmacy · 10:30 AM – 9:30 PM (Sunday Closed)',
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto slide every 3.5 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % hospitalSlides.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [isPaused, hospitalSlides.length]);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + hospitalSlides.length) % hospitalSlides.length);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % hospitalSlides.length);
  };

  const staffMembers = [
    // Pehle wale staff members (Row 1 / Upar)
    {
      id: 1,
      name: 'Aqueel Ahmad',
      image: staff1,
      role: 'Store Head',
      department: 'Healthbuddy Ayushman Medicals',
    },
    {
      id: 2,
      name: 'Mahak Srivastava',
      image: staff2,
      role: 'Sales Head',
      department: 'Healthbuddy Ayushman Medicals',
    },
    {
      id: 3,
      name: 'Alauddin',
      image: staff3,
      role: 'Store Manager',
      department: 'Healthbuddy Ayushman Medicals',
    },
    {
      id: 4,
      name: 'Shahab Rais Khan',
      image: staff4,
      role: 'Operation Head',
      department: 'Healthbuddy Ayushman Medicals',
    },
    // Naye staff members (Row 2 / Neeche)
    {
      id: 5,
      name: 'Ankit Srivastava',
      image: staff5,
      role: 'Finance & IT Head',
      department: 'Healthbuddy Ayushman Medicals',
    },
    {
      id: 6,
      name: 'Rohan Kumar',
      image: staff6,
      role: 'Marketing Head',
      department: 'Healthbuddy Ayushman Medicals',
    },
    {
      id: 7,
      name: 'Dev Srivastava',
      image: staff7,
      role: 'Purchase Head',
      department: 'Healthbuddy Ayushman Medicals',
    },
    {
      id: 8,
      name: 'Himanshu',
      image: staff8,
      role: 'Supply Head',
      department: 'Healthbuddy Ayushman Medicals',
    },
  ];

  const values = [
    {
      title: '100% Genuine Medicines',
      desc: 'Certified aur authentic batch-tested pharmaceuticals.',
      icon: (
        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    {
      title: 'Bachat Up to 80%',
      desc: 'Har medicine order par bachat up to 80%.',
      icon: (
        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
      color: 'bg-amber-50 text-amber-600 border-amber-200',
    },
    {
      title: 'Expert Pharmacist Verification',
      desc: 'Experienced pharmacists dwara savdhani-purvak jaanch.',
      icon: (
        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      color: 'bg-blue-50 text-[#0356c5] border-blue-200',
    },
    {
      title: '24x7 Quick Assistance',
      desc: 'Emergency medicines aur prescription upload service.',
      icon: (
        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    },
  ];

  return (
    <div className="w-full font-sans text-slate-900 bg-slate-50 min-h-screen select-none">
      {/* ================= HERO / TOP SECTION ================= */}
      {/* Left side: Hospital Photo Slider | Right side: Company Details */}
      <section className="bg-gradient-to-b from-[#eef5ff] via-white to-slate-50 border-b border-slate-200/80 py-6 sm:py-8 px-4 sm:px-6">
        <div className="max-w-[1020px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Side: Hospital Photos Slider */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="relative rounded-2xl overflow-hidden shadow-md border-2 border-blue-200/90 group bg-slate-900 aspect-[4/3] max-h-[290px] w-full"
              >
                {/* Cross-fade Sliding Images */}
                {hospitalSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                      idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"></div>
                  </div>
                ))}

                {/* Top Slide Counter */}
                <div className="absolute top-2.5 right-2.5 z-20 px-2.5 py-0.5 rounded-full bg-slate-900/70 backdrop-blur-xs text-white text-[10px] font-bold border border-white/20">
                  {currentSlide + 1} / {hospitalSlides.length}
                </div>

                {/* Previous Slide Arrow */}
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-slate-900/60 hover:bg-slate-900/90 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer opacity-80 hover:opacity-100 shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                {/* Next Slide Arrow */}
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-slate-900/60 hover:bg-slate-900/90 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer opacity-80 hover:opacity-100 shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Bottom Caption & Interactive Dots */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-white text-xs font-black truncate drop-shadow-md">
                      {hospitalSlides[currentSlide].title}
                    </div>
                    <div className="text-emerald-300 text-[10px] font-bold truncate">
                      {hospitalSlides[currentSlide].tag}
                    </div>
                  </div>

                  {/* Indicator Dots */}
                  <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/50 backdrop-blur-xs px-2 py-1 rounded-full border border-white/20">
                    {hospitalSlides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentSlide(idx)}
                        className={`transition-all rounded-full cursor-pointer ${
                          idx === currentSlide
                            ? 'w-4 h-1.5 bg-[#FFD200]'
                            : 'w-1.5 h-1.5 bg-white/60 hover:bg-white'
                        }`}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Company Information */}
            <div className="lg:col-span-7 space-y-3 sm:space-y-3.5 order-1 lg:order-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100/80 border border-blue-200 text-[#0356c5] text-[10px] sm:text-[11px] font-black tracking-wide uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0356c5] animate-pulse"></span>
                About Healthbuddy Ayushman Medicals
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-[#0f2b5c] tracking-tight leading-tight">
                Rishta Vishwas Ka —{' '}
                <span className="text-[#0356c5] underline decoration-blue-200">
                  Bharosa Bachat Ka
                </span>
              </h1>

              <div className="space-y-2.5 text-slate-600 text-xs sm:text-[13px] leading-relaxed font-medium">
                <p>
                  Welcome to <strong className="text-slate-900 font-bold">HealthBuddy AYUSHMAN MEDICALS</strong> — your trusted neighborhood pharmacy and healthcare partner since <strong className="text-[#0356c5] font-bold">Feb 2020</strong>, established by <strong className="text-slate-900 font-bold">Wamiq Meraj</strong> and <strong className="text-slate-900 font-bold">Hena Bano</strong> under the motto of{' '}
                  <strong className="text-amber-600 font-black">RISHTA VISHWAS KA.... BHAROSA BACHAT KA....</strong>
                </p>

                <p>
                  We are dedicated to keeping you and your family healthy without straining your budget, offering maximum discounts and unmatched savings on every single order.
                </p>

                <p>
                  Whether you are picking up a daily prescription, managing a long-term health condition, or stocking up on wellness essentials, our team of well-qualified and licensed pharmacists is always here to guide you. We combine genuine and real medicines, expert advice, free home delivery, and affordable pricing to make quality healthcare accessible to everyone.
                </p>

                <p className="text-slate-700 font-semibold">
                  So come and experience better care and bigger savings through each and every single day. Because we believe in{' '}
                  <span className="text-[#0356c5] font-black">RISHTA VISHWAS KA.... BHAROSA BACHAT KA.</span>
                </p>
              </div>

              {/* Company Highlights Quick Stats */}
              <div className="pt-1 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                <div className="bg-white p-2.5 rounded-xl border border-blue-100 shadow-2xs">
                  <div className="text-base sm:text-lg font-black text-[#0356c5]">50,000+</div>
                  <div className="text-[10px] text-slate-500 font-bold mt-0.5">Genuine Medicines</div>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100 shadow-2xs">
                  <div className="text-sm sm:text-base font-black text-amber-500">Bachat Up to 80%</div>
                  <div className="text-[10px] text-slate-500 font-bold mt-0.5">Har Order Par</div>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-2xs">
                  <div className="text-base sm:text-lg font-black text-emerald-600">100%</div>
                  <div className="text-[10px] text-slate-500 font-bold mt-0.5">Batch Certified</div>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-purple-100 shadow-2xs">
                  <div className="text-base sm:text-lg font-black text-purple-600">24x7</div>
                  <div className="text-[10px] text-slate-500 font-bold mt-0.5">Support & Care</div>
                </div>
              </div>

              {/* Verified Store Registration & Address */}
              <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 text-[11px] sm:text-xs text-slate-700 space-y-1">
                <div>
                  <strong className="text-slate-900">Store Address:</strong> Near Hanumangadhi, Jalkal Compound, Gandhi Nagar, Basti (UP)
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-slate-900">DL No.:</strong>{' '}
                    <span className="font-mono">RLF20UP2025006043, RLF21UP2025005997</span>
                  </span>
                  <span>
                    <strong className="text-slate-900">GSTIN:</strong>{' '}
                    <span className="font-mono">09DEFPB6606R4ZY</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= COMPANY VALUES / PILLARS ================= */}
      <section className="max-w-[1020px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="text-center max-w-xl mx-auto mb-5 sm:mb-6">
          <span className="text-[10px] font-black text-[#0356c5] uppercase tracking-wider">
            Our Core Commitments
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Hum Par Log Kyon Bharosa Karte Hain
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1">
            Ayushman Medicals aapki sehat ke har pehlu ko dhyan me rakhkar best pharmacy services deta hai.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {values.map((val, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl p-3.5 border border-slate-200/90 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center border mb-2.5 ${val.color}`}>
                  {val.icon}
                </div>
                <h3 className="text-xs sm:text-[13px] font-black text-slate-900 tracking-tight leading-snug">
                  {val.title}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-1 leading-relaxed">
                  {val.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= DIRECTOR OF COMPANY SECTION ================= */}
      {/* dr3 (1).jpeg - Featured Original Director Card */}
      <section className="bg-gradient-to-b from-blue-50/60 via-white to-blue-50/40 border-y border-blue-100/80 py-7 sm:py-9 px-4 sm:px-6">
        <div className="max-w-[1020px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-5 sm:mb-6">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0356c5] text-[10px] font-black uppercase tracking-wider mb-1">
              Leadership & Vision
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Company Leadership
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">
              Healthbuddy Ayushman Medicals ke prerna-srot aur netritva
            </p>
          </div>

          {/* Featured Director Card with the original prominent photo size */}
          <div className="max-w-[640px] mx-auto bg-white rounded-2xl border-2 border-blue-200/90 shadow-md overflow-hidden group hover:shadow-lg transition-all">
            <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
              {/* Doctor / Director Photo (dr3 (1).jpeg) */}
              <div className="sm:col-span-5 bg-gradient-to-b from-blue-100 to-slate-100 flex flex-col">
                <div className="aspect-[3/4] sm:aspect-auto sm:flex-1 sm:min-h-[240px] relative overflow-hidden flex items-center justify-center">
                  <img
                    src={directorImg}
                    alt="Wamiq Meraj - Director & Pharmacist"
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="bg-gradient-to-r from-[#0356c5] to-[#02449e] text-white px-3.5 py-2.5 text-center border-t border-blue-300/30">
                  <div className="text-[11px] sm:text-xs font-black uppercase tracking-wider">
                    Pharmacist
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-blue-100 mt-0.5 font-mono">
                    Registration No: 108140
                  </div>
                </div>
              </div>

              {/* Director Details */}
              <div className="sm:col-span-7 p-5 sm:p-6 space-y-2.5 flex flex-col justify-center">
                <div className="inline-flex items-center gap-1.5 bg-[#0356c5] text-white text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-2xs w-fit">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Director of Company</span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                    Wamiq Meraj
                  </h3>
                  <div className="text-xs sm:text-[13px] font-bold text-[#0356c5] mt-0.5">
                    Director &amp; Pharmacist · Healthbuddy Ayushman Medicals
                  </div>
                </div>

                <p className="text-slate-600 text-xs sm:text-[13px] font-medium leading-relaxed">
                  "Hamara uddeshya har aam vyakti tak high quality aur genuine healthcare medicines pahunchana hai, taaki koi bhi parivar ilaj aur zaroori dawaiyon se vanchit na rahe."
                </p>

                <div className="pt-1.5 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                  <span className="text-[11px] font-bold text-slate-700">Dedicated to Quality Patient Care</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STAFF & MEMBERS SECTION ================= */}
      {/* All Staff & Members Photos with natural, compact portrait sizing */}
      <section className="max-w-[920px] mx-auto px-4 sm:px-6 py-7 sm:py-9">
        <div className="text-center max-w-xl mx-auto mb-5 sm:mb-7">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider mb-1">
            Our Healthcare Team
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Our Dedicated Staff & Members
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">
            Aapki seva aur dawaiyon ki suraksha ke liye pratibadh hamari anubhavi team
          </p>
        </div>

        {/* All 7 Staff Cards Grid (Clean 3:4 portrait view without cropping, compact sizing) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {staffMembers.map((member) => (
            <div
              key={member.id}
              className="bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden group flex flex-col justify-between hover:-translate-y-0.5"
            >
              {/* Photo Container: Natural 3:4 portrait aspect ratio ensures full face & body are clearly visible */}
              <div className="relative aspect-[3/4] w-full bg-slate-100 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>

              {/* Information below photo */}
              <div className="p-2.5 sm:p-3 text-center">
                <h3 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight leading-snug">
                  {member.name}
                </h3>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#0356c5] mt-0.5 leading-snug">
                  {member.role}
                </p>
                <div className="mt-1.5 inline-block bg-slate-100 text-slate-600 text-[9px] font-bold px-2 py-0.5 rounded-full border border-slate-200/80">
                  {member.department}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}