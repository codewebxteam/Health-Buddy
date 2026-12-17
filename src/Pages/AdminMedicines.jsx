import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getMedicines,
  addMedicine,
  deleteMedicine,
} from '../utils/medicineStorage';
import { uploadImageToImageKit } from '../utils/imagekitUpload';
import { IconPill } from '../components/Icons';

export default function AdminMedicines() {
  const [medicines, setMedicines] = useState([]);
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const refreshList = () => {
    setMedicines(getMedicines());
  };

  useEffect(() => {
    refreshList();
    const handleUpdate = () => refreshList();
    window.addEventListener('medicines_updated', handleUpdate);
    return () => window.removeEventListener('medicines_updated', handleUpdate);
  }, []);

  // Handle local file upload -> ImageKit (with fallback)
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const { url } = await uploadImageToImageKit(file, '/healthbuddy/medicines');
      setImagePreview(url);
      setImageUrl(url);
    } catch (err) {
      console.error('Medicine image upload error:', err);
      alert(err?.message || 'Kripya valid JPG, PNG ya WEBP image upload karein.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Kripya dawa ka naam darj karein.');
      return;
    }

    addMedicine({
      name: name.trim(),
      image: imageUrl || imagePreview,
    });

    setName('');
    setImageUrl('');
    setImagePreview('');
    setSuccessMsg('Dawa safaltapoorvak add ho gayi!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDelete = (id, medName) => {
    if (window.confirm(`Kya aap "${medName}" ko delete karna chahte hain?`)) {
      deleteMedicine(id);
      setSuccessMsg(`"${medName}" delete ho gayi.`);
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Top Header */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-blue-50 text-[#0356c5] text-xs font-black uppercase">
              <span>Admin Control</span>
              <span>•</span>
              <span>Basti Store</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Admin Panel — Medicines Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Yahan se aap naye medicines add kar sakte hain aur purani list ko manage kar sakte hain.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/medicines"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow transition flex items-center gap-1.5"
            >
              <span>Medicines Page Dekhein →</span>
            </Link>
          </div>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold rounded-xl animate-in fade-in duration-200 flex items-center justify-between">
            <span>✓ {successMsg}</span>
            <button
              onClick={() => setSuccessMsg('')}
              className="text-emerald-600 hover:text-emerald-900"
            >
              ✕
            </button>
          </div>
        )}

        {/* Grid: Add Form (Left) & Current Medicines (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Medicine Form Card (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-lg font-black text-slate-900">
                + Nayi Dawa Add Karein
              </h2>
              <p className="text-xs text-slate-500">
                Photo aur dawa ka naam bhar kar add karein
              </p>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              {/* Dawa ka Name */}
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  1. Dawa Ka Naam (Medicine Name) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Paracetamol 650mg"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0356c5]"
                />
              </div>

              {/* Dawa ka Photo: File Upload */}
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  2. Dawa Ka Photo (Computer/Phone se chunein)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-[#0356c5] hover:file:bg-blue-100 cursor-pointer"
                />
              </div>

              {/* Or Direct Image URL */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Ya Image URL Paste Karein (Optional)
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setImagePreview(e.target.value);
                  }}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#0356c5]"
                />
              </div>

              {/* Photo Preview Container */}
              {imagePreview && (
                <div className="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                  <div className="text-[11px] font-bold text-slate-500">Live Preview:</div>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-slate-900">{name || 'Medicine Name Here'}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview('');
                          setImageUrl('');
                        }}
                        className="text-[11px] text-red-600 hover:underline mt-1 cursor-pointer"
                      >
                        Photo Hatayein
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isUploading}
                className="w-full py-3 rounded-xl bg-[#0356c5] hover:bg-[#0249ab] text-white font-extrabold text-sm shadow transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span>{isUploading ? 'Uploading Photo...' : '+ Dawa Add Karein (Save)'}</span>
              </button>
            </form>
          </div>

          {/* Current Medicines List (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Uplabdh Dawaiyan ({medicines.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Yahan se kisi bhi dawa ko delete kar sakte hain
                </p>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {medicines.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 font-semibold">
                  Abhi database me koi dawa add nahi hai. Upar form se add karein.
                </div>
              ) : (
                medicines.map((med) => (
                  <div
                    key={med.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/60 transition gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center">
                        {med.image ? (
                          <img
                            src={med.image}
                            alt={med.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <IconPill className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {med.name}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono">ID: {med.id}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(med.id, med.name)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold border border-red-200 shrink-0 transition cursor-pointer"
                    >
                      Delete (हटाएं)
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

