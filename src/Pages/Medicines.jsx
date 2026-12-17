import React, { useState, useEffect } from 'react';
import { getMedicines } from '../utils/medicineStorage';
import { IconMapPin, IconPill, IconSearch } from '../components/Icons';

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadMedicinesList = () => {
    setMedicines(getMedicines());
  };

  useEffect(() => {
    loadMedicinesList();

    const handleUpdate = () => loadMedicinesList();
    window.addEventListener('medicines_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('medicines_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  // Filter medicines based on search query
  const filteredMedicines = medicines.filter((med) =>
    med.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* ================= HEADER BANNER ================= */}
      <section className="bg-gradient-to-r from-[#0a2558] via-[#0f3880] to-[#041a42] text-white py-10 sm:py-12 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/10 text-amber-300 text-xs font-bold border border-white/20">
              <span className="inline-flex items-center gap-1">
                <IconMapPin className="w-3.5 h-3.5" />
                <span>Basti Medicals</span>
              </span>
              <span>•</span>
              <span>Bachat Up to 80% Applicable</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Medicines <span className="text-amber-400">(दवाइयां)</span>
            </h1>
            <p className="text-slate-200 text-xs sm:text-sm max-w-xl font-medium">
              Healthbuddy Ayushman Medicals par sabhi certified aur genuine dawaiyan uplabdh hain.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full md:w-auto">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                placeholder="Dawa ka naam search karein..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-full bg-white text-slate-900 text-xs sm:text-sm font-medium border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-sm"
              />
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3 top-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MEDICINES GRID ================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Count & Status Bar */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 text-xs sm:text-sm text-slate-500 font-semibold">
          <div>
            Kul <span className="font-extrabold text-[#0356c5]">{filteredMedicines.length}</span> dawaiyan uplabdh hain
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-[#0356c5] hover:underline cursor-pointer"
            >
              Search Clear Karein
            </button>
          )}
        </div>

        {/* The Grid: Exact structure requested by user:
            "ismain dava uska photo uske niche dava ka name rhe bus itna rhe" */}
        {filteredMedicines.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
            {filteredMedicines.map((med) => (
              <div
                key={med.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-200 p-3 flex flex-col group"
              >
                {/* 1. Dawa ka Photo */}
                <div className="aspect-square w-full rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center border border-slate-100 mb-3">
                  {med.image ? (
                    <img
                      src={med.image}
                      alt={med.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <IconPill className="w-8 h-8 text-slate-400" />
                  )}
                </div>

                {/* 2. Uske Niche Dawa ka Name */}
                <h3 className="font-bold text-slate-900 text-xs sm:text-sm text-center leading-snug line-clamp-2 px-1">
                  {med.name}
                </h3>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              {searchQuery ? <IconSearch className="w-5 h-5" /> : <IconPill className="w-5 h-5" />}
            </div>
            <h3 className="text-base font-bold text-slate-800">
              {searchQuery
                ? `"${searchQuery}" naam se koi dawa nahi mili`
                : 'Abhi koi dawa database me uplabdh nahi hai'}
            </h3>
            <p className="text-xs text-slate-500">
              {searchQuery
                ? 'Kripya spelling check karein ya dusra naam search karein.'
                : 'Admin Panel se dawaiyan add karne ke baad yahan live dikhengi.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

