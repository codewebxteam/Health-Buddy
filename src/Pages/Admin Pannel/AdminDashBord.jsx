import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import PaymentQrCard from '../../components/PaymentQrCard';
import LogoutConfirmModal from '../../components/LogoutConfirmModal';
import {
  IconAlertTriangle,
  IconBolt,
  IconCash,
  IconCopy,
  IconDocument,
  IconIdCard,
  IconLock,
  IconMapPin,
  IconPhone,
  IconPill,
  IconQrCode,
  IconSettings,
} from '../../components/Icons';
import { getMedicines, saveMedicines, addMedicine, deleteMedicine } from '../../utils/medicineStorage';
import { getFirebaseSyncStatus, syncListToCollection, syncDocToFirestore } from '../../utils/firebaseBackend';
import { uploadImageToImageKit } from '../../utils/imagekitUpload';
import { hashPassword, isPasswordHashed } from '../../utils/passwordHash';
import {
  clearAdminSession,
  getAdminSession,
  getPrescriptions,
  savePrescriptions,
  getStaffList,
  saveStaffList,
  getStoreSettings,
  saveStoreSettings,
} from '../../utils/orderStaffStorage';

/* ─────────────────────────── DATA ─────────────────────────── */
const EMPTY_MED = { name: '', image: '' };

const STATUS_STYLES = {
  Pending:   { badge: 'bg-amber-100 text-amber-700 border-amber-200',       dot: 'bg-amber-500' },
  Assigned:  { badge: 'bg-purple-100 text-purple-700 border-purple-200',    dot: 'bg-purple-500' },
  Approved:  { badge: 'bg-blue-100 text-blue-700 border-blue-200',          dot: 'bg-blue-500'  },
  Delivered: { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  Completed: { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
};

const NAV = [
  { key: 'dashboard',     label: 'Dashboard',     icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { key: 'prescriptions', label: 'Prescriptions', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { key: 'staff',         label: 'Staff Panel',   icon: 'M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0' },
  { key: 'customers',     label: 'Customers',     icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
  { key: 'medicines',     label: 'Medicines',     icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
  { key: 'settings',      label: 'Settings',      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
];

/* ─── Simple Medicine Modal (Only Photo & Name) ─── */
function MedicineModal({ mode, data, onSave, onClose }) {
  const [name, setName] = useState(data?.name || '');
  const [image, setImage] = useState(data?.image || '');
  const [imagePreview, setImagePreview] = useState(data?.image || '');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const { url } = await uploadImageToImageKit(file, '/healthbuddy/medicines');
      setImage(url);
      setImagePreview(url);
    } catch (err) {
      console.error('Medicine upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('कृपया दवा का नाम दर्ज करें');
      return;
    }
    onSave({
      name: name.trim(),
      image: image.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-100 animate-in zoom-in-95 duration-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${mode === 'add' ? 'bg-indigo-600' : 'bg-amber-500'}`}>
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d={mode === 'add' ? 'M12 4v16m8-8H4' : 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'} />
              </svg>
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">{mode === 'add' ? 'दवा जोड़ें (Add Medicine)' : 'दवा अपडेट करें (Edit Medicine)'}</h3>
              <p className="text-xs text-slate-400 mt-0.5">सिर्फ नाम और फोटो अपलोड करें</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Medicine Name */}
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1.5">
              दवा का नाम (Medicine Name) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              placeholder="e.g. Azithromycin 500mg Tablet"
              className={`w-full px-3.5 py-2.5 text-sm border rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 font-medium transition ${error ? 'border-red-300 bg-red-50' : 'border-slate-200'}`}
            />
            {error && <p className="text-[11px] text-red-500 font-bold mt-1">{error}</p>}
          </div>

          {/* Medicine Photo Upload */}
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1.5">
              दवा की फोटो (Upload Medicine Photo)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer"
            />
          </div>

          {/* Or Image URL */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">
              या Photo URL डालें (Optional)
            </label>
            <input
              type="url"
              value={image}
              onChange={e => { setImage(e.target.value); setImagePreview(e.target.value); }}
              placeholder="https://example.com/medicine.jpg"
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-400 focus:bg-white transition"
            />
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="p-3 border border-slate-200 rounded-xl bg-slate-50 flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0 shadow-xs">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              </div>
              <div className="text-xs text-slate-600">
                <p className="font-bold text-emerald-700">Photo Preview</p>
                <p className="text-[11px] text-slate-400 font-medium truncate max-w-[200px]">{name || 'Medicine Image'}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-xs sm:text-sm font-bold rounded-xl hover:bg-slate-50 cursor-pointer transition"
            >
              रद्द करें (Cancel)
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className={`flex-1 py-2.5 text-white text-xs sm:text-sm font-black rounded-xl cursor-pointer shadow-md transition hover:opacity-90 disabled:opacity-60 ${mode === 'add' ? 'bg-indigo-600' : 'bg-amber-500'}`}
            >
              {isUploading ? 'Uploading Photo...' : mode === 'add' ? '+ Add Medicine' : '✓ Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Delete Confirm ─── */
function DeleteConfirm({ medicine, onConfirm, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-slate-100 animate-in zoom-in-95 duration-200 p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <h3 className="font-black text-slate-900 text-base">Delete Medicine?</h3>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          Are you sure you want to delete <strong className="text-slate-800">"{medicine.name}"</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-2.5 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-50 cursor-pointer transition">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-black rounded-xl cursor-pointer transition shadow-md">Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Assign Order & Payment QR Modal ─── */
function AssignOrderModal({ order, staffList, settings, onSave, onClose }) {
  const [staffId, setStaffId] = useState(order?.assignedStaffId || '');
  const [staffName, setStaffName] = useState(order?.assignedStaffName || '');
  const [amount, setAmount] = useState(order?.amount ? String(order.amount) : '');
  const [medicines, setMedicines] = useState(order?.medicines || '');
  const [error, setError] = useState('');

  const handleStaffSelect = (selectedId) => {
    setStaffId(selectedId);
    const match = staffList.find((s) => s.staffId.toLowerCase() === selectedId.trim().toLowerCase());
    if (match) setStaffName(match.name);
    setError('');
  };

  const handleStaffIdTyping = (val) => {
    const upper = val.toUpperCase();
    setStaffId(upper);
    const match = staffList.find((s) => s.staffId.toLowerCase() === upper.trim().toLowerCase());
    if (match) setStaffName(match.name);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!staffId.trim()) {
      setError('कृपया Staff ID डालें या नीचे सूची से चुनें');
      return;
    }
    if (!staffName.trim()) {
      setError('कृपया Staff का नाम दर्ज करें');
      return;
    }
    if (!numAmount || numAmount <= 0) {
      setError('कृपया सही पेमेंट राशि (Amount ₹) डालें');
      return;
    }
    onSave({
      assignedStaffId: staffId.trim(),
      assignedStaffName: staffName.trim(),
      amount: numAmount,
      medicines: medicines.trim() || order.medicines,
      upiId: settings.upiId,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-100 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/70 sticky top-0 z-10">
          <div>
            <h3 className="font-black text-slate-900 text-base inline-flex items-center gap-2">
              <IconSettings className="w-4.5 h-4.5 text-indigo-600" />
              <span>ऑर्डर सेट करें & Staff को भेजें</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Order: <span className="font-mono font-bold text-indigo-600">{order.id}</span> · {order.patient} ({order.phone})
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Form Fields */}
          <div className="md:col-span-7 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {error}
              </div>
            )}

            {/* Quick Pick from Created Staff */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5">
                स्टाफ चुनें (Select Staff)
              </label>
              <select
                value={staffList.some((s) => s.staffId === staffId) ? staffId : ''}
                onChange={(e) => handleStaffSelect(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 font-semibold"
              >
                <option value="">-- स्टाफ चुनें या नीचे ID लिखें --</option>
                {staffList.filter((s) => s.active).map((s) => (
                  <option key={s.id} value={s.staffId}>
                    {s.staffId} — {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Staff ID & Staff Name */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  Staff ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={staffId}
                  onChange={(e) => handleStaffIdTyping(e.target.value)}
                  placeholder="e.g. STF-101"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-mono font-bold uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  Staff Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={staffName}
                  onChange={(e) => { setStaffName(e.target.value); setError(''); }}
                  placeholder="Staff Name"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-semibold"
                />
              </div>
            </div>

            {/* Payment Amount */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                पेमेंट राशि सेट करें (Amount ₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setError(''); }}
                placeholder="e.g. 599, 1000, 2000"
                className="w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-emerald-500 focus:bg-white font-black text-emerald-700"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[299, 599, 1000, 1500, 2000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => { setAmount(String(preset)); setError(''); }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-700 text-[11px] font-bold cursor-pointer transition"
                  >
                    ₹{preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Medicines / Bill Details */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                दवाइयों का विवरण / बिल नोट (Medicines Note)
              </label>
              <textarea
                rows={2}
                value={medicines}
                onChange={(e) => setMedicines(e.target.value)}
                placeholder="e.g. Dolo 650 (2 strips), Azithromycin..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-medium"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-xs sm:text-sm font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs sm:text-sm font-black rounded-xl shadow-md cursor-pointer transition"
              >
                ✓ Staff को भेजें (QR के साथ)
              </button>
            </div>
          </div>

          {/* Right Live QR Preview */}
          <div className="md:col-span-5 flex flex-col justify-center">
            <PaymentQrCard
              amount={amount}
              orderId={order.id}
              upiId={settings.upiId}
              storeName={settings.storeName}
              customQrImage={settings.customQrImage}
              compact
            />
            <p className="text-[11px] text-slate-500 text-center mt-2 leading-snug">
              यही QR कोड और <strong className="text-emerald-700">₹{Number(amount) || 0}</strong> स्टाफ पैनल में दिखेगा।
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Create / Edit Staff Login Modal ─── */
function StaffAccountModal({ mode, data, onSave, onClose }) {
  const existingHashed = mode === 'edit' && isPasswordHashed(data?.password);
  const [name, setName] = useState(data?.name || '');
  const [staffId, setStaffId] = useState(data?.staffId || '');
  const [phone, setPhone] = useState(data?.phone || '');
  const [role, setRole] = useState(data?.role || 'Delivery Staff');
  const [password, setPassword] = useState(existingHashed ? '' : data?.password || '');
  const [active, setActive] = useState(data?.active ?? true);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !staffId.trim() || (!existingHashed && !password.trim())) {
      setError('कृपया Name, Staff ID और Password तीनों भरें।');
      return;
    }
    onSave({
      name: name.trim(),
      staffId: staffId.trim().toUpperCase(),
      phone: phone.trim(),
      role: role.trim() || 'Delivery Staff',
      password: password.trim(),
      active,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-100 animate-in zoom-in-95 duration-200 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/60">
          <div>
            <h3 className="font-black text-slate-900 text-sm">
              {mode === 'add' ? 'नया Staff ID & Password बनाएं' : 'Staff Account अपडेट करें'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Staff Login (/staff/login) के लिए उपयोग होगा</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-200 cursor-pointer">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{error}</div>}

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Staff Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="e.g. Himanshu"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-black text-slate-700">Staff ID *</label>
                {mode === 'add' && (
                    <button
                      type="button"
                      onClick={() => setStaffId(`STF-${Math.floor(100 + Math.random() * 900)}`)}
                      className="text-[10px] font-black text-indigo-600 hover:underline cursor-pointer inline-flex items-center gap-0.5"
                    >
                      <IconBolt className="w-3 h-3" />
                      <span>Auto</span>
                    </button>
                )}
              </div>
              <input
                type="text"
                value={staffId}
                onChange={(e) => { setStaffId(e.target.value.toUpperCase()); setError(''); }}
                placeholder="STF-103"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-mono font-bold uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Mobile No</label>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9455309600"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Role / Designation</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Supply / Delivery"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-medium"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-black text-slate-700">Password *</label>
                <button
                  type="button"
                  onClick={() => setPassword(`hb@${Math.floor(1000 + Math.random() * 9000)}`)}
                  className="text-[10px] font-black text-indigo-600 hover:underline cursor-pointer inline-flex items-center gap-0.5"
                >
                  <IconBolt className="w-3 h-3" />
                  <span>Generate</span>
                </button>
              </div>
              <input
                type="text"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder={existingHashed ? 'Blank chhodein ya naya password likhein' : 'Min 6 characters'}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-mono font-semibold"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <p className="text-xs font-black text-slate-700">Account Active</p>
              <p className="text-[10px] text-slate-400">Staff लॉगिन कर सकेगा</p>
            </div>
            <button
              type="button"
              onClick={() => setActive(!active)}
              className={`relative w-11 h-6 rounded-full transition cursor-pointer ${active ? 'bg-emerald-500' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${active ? 'left-5.5' : 'left-0.5'}`} />
            </button>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md cursor-pointer">
              {mode === 'add' ? '+ Create Staff Account' : '✓ Save Staff'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ──────────────────── CHART ANALYTICS HELPERS ────────────────── */
function parseOrderDate(rx) {
  if (rx?.createdAtMs) {
    const d = new Date(rx.createdAtMs);
    if (!Number.isNaN(d.getTime())) return d;
  }
  if (rx?.date) {
    const d = new Date(rx.date);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

function buildMonthlyRxCounts(orders) {
  const counts = new Array(12).fill(0);
  (orders || []).forEach((rx) => {
    const d = parseOrderDate(rx);
    if (d) counts[d.getMonth()] += 1;
  });
  return counts;
}

function buildWeekdayRxCounts(orders) {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const colors = ['#818cf8', '#6366f1', '#818cf8', '#4f46e5', '#6366f1', '#10b981', '#818cf8'];
  const counts = new Array(7).fill(0);
  (orders || []).forEach((rx) => {
    const d = parseOrderDate(rx);
    if (d) {
      const idx = (d.getDay() + 6) % 7;
      counts[idx] += 1;
    }
  });
  return labels.map((label, i) => ({ label, v: counts[i], color: colors[i] }));
}

/* ─────────────────────────── SVG LINE CHART ─────────────────── */
function LineChart({ data, color = '#6366f1', label }) {
  const W = 400, H = 100;
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / (max - min || 1)) * (H - 16) - 8;
    return [x, y];
  });
  const polyline = pts.map(p => p.join(',')).join(' ');
  const area = `0,${H} ${polyline} ${W},${H}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`g-${label}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#g-${label})`} />
      <polyline points={polyline} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => i === pts.length - 1 && (
        <circle key={i} cx={x} cy={y} r="4" fill={color} stroke="white" strokeWidth="2" />
      ))}
    </svg>
  );
}

/* ─────────────────────────── DONUT CHART ────────────────────── */
function DonutChart({ segs }) {
  const total = segs.reduce((s, d) => s + d.v, 0);
  const safeTotal = total || 1;
  const r = 42, cx = 56, cy = 56, sw = 14, circ = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="flex items-center gap-5">
      <svg width="112" height="112" viewBox="0 0 112 112" className="shrink-0">
        {segs.map((s, i) => {
          const pct = s.v / safeTotal;
          const dash = pct * circ, gap = circ - dash;
          const el = (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={sw}
              strokeDasharray={`${dash} ${gap}`} strokeDashoffset={-off * circ}
              transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="butt" />
          );
          off += pct; return el;
        })}
        <text x={cx} y={cy - 5} textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="800">{total}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="700" letterSpacing="1">TOTAL</text>
      </svg>
      <div className="space-y-2.5 flex-1">
        {segs.map((s, i) => (
          <div key={i} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: s.color }} />
              <span className="text-xs text-slate-500 font-semibold">{s.label}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-slate-800">{s.v}</span>
              <span className="text-[10px] text-slate-400 font-medium">{total ? Math.round((s.v / total) * 100) : 0}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── BAR CHART ─────────────────────── */
function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.v), 1);
  return (
    <div className="flex items-end gap-1.5 h-28">
      {data.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-1 flex-1 group">
          <div className="w-full relative flex flex-col justify-end" style={{ height: '96px' }}>
            <div
              className="w-full rounded-t-md transition-all duration-500 group-hover:opacity-80"
              style={{ height: `${(d.v / max) * 92}px`, background: d.color || 'linear-gradient(180deg,#6366f1,#818cf8)' }}
            />
          </div>
          <span className="text-[9px] text-slate-400 font-bold">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────── STAT CARD ─────────────────────── */
function StatCard({ label, value, change, positive, gradient, icon, sparkData, sparkColor }) {
  return (
    <div className={`relative rounded-2xl p-5 overflow-hidden ${gradient} shadow-lg`}>
      {/* glow blob */}
      <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-sm">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
            </svg>
          </div>
          <span className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-full ${positive ? 'bg-white/20 text-white' : 'bg-white/20 text-white'}`}>
            {positive ? '↑' : '↓'} {change}
          </span>
        </div>
        <div className="text-3xl font-black text-white tracking-tight">{value}</div>
        <div className="text-white/70 text-xs font-semibold mt-1">{label}</div>
        {sparkData && (
          <div className="mt-3 h-10 opacity-70">
            <LineChart data={sparkData} color="white" label={label} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── ACTIVITY ITEM ─────────────────── */
function ActivityItem({ name, action, time, color }) {
  return (
    <div className="flex items-start gap-3 group">
      <div className={`w-8 h-8 rounded-full ${color} flex items-center justify-center text-white text-xs font-black shrink-0 shadow-sm`}>
        {name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-800 font-semibold leading-snug">
          <span className="font-black">{name}</span> {action}
        </p>
        <p className="text-[10px] text-slate-400 mt-0.5">{time}</p>
      </div>
    </div>
  );
}

/* ═══════════════════════ MAIN DASHBOARD ═══════════════════════ */
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('dashboard');
  const [rxList, setRxList] = useState(() => getPrescriptions());
  const [staffList, setStaffList] = useState(() => getStaffList());
  const [settings, setSettings] = useState(() => getStoreSettings());
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');

  // Order assignment & prescription preview modals
  const [assignTarget, setAssignTarget] = useState(null);
  const [previewRx, setPreviewRx] = useState(null);

  // Staff management modals/state
  const [staffModalMode, setStaffModalMode] = useState(null); // 'add' | 'edit' | null
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [copiedStaffId, setCopiedStaffId] = useState('');
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);
  const [fbStatus, setFbStatus] = useState(() => getFirebaseSyncStatus());
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Listen for real-time updates from User upload or Staff Panel
  useEffect(() => {
    const syncAll = () => {
      setRxList(getPrescriptions());
      setStaffList(getStaffList());
      setSettings(getStoreSettings());
    };
    const onFbStatus = (e) => setFbStatus(e.detail || getFirebaseSyncStatus());
    window.addEventListener('storage', syncAll);
    window.addEventListener('prescription_submitted', syncAll);
    window.addEventListener('prescriptions_updated', syncAll);
    window.addEventListener('staff_updated', syncAll);
    window.addEventListener('settings_updated', syncAll);
    window.addEventListener('firebase_status_changed', onFbStatus);
    return () => {
      window.removeEventListener('storage', syncAll);
      window.removeEventListener('prescription_submitted', syncAll);
      window.removeEventListener('prescriptions_updated', syncAll);
      window.removeEventListener('staff_updated', syncAll);
      window.removeEventListener('settings_updated', syncAll);
      window.removeEventListener('firebase_status_changed', onFbStatus);
    };
  }, []);

  const handleForceSyncFirebase = async () => {
    await Promise.all([
      syncListToCollection('prescriptions', rxList),
      syncListToCollection('staff_accounts', staffList),
      syncListToCollection('medicines', medicines),
      syncDocToFirestore('settings', 'store', settings),
    ]);
  };

  // ── Medicines State (Synced with customer website) ──
  const [medicines, setMedicines] = useState(() => getMedicines());
  const [medSearch, setMedSearch] = useState('');
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [selectedMed, setSelectedMed] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Listen for updates from website / storage
  useEffect(() => {
    const syncMeds = () => setMedicines(getMedicines());
    window.addEventListener('medicines_updated', syncMeds);
    window.addEventListener('storage', syncMeds);
    return () => {
      window.removeEventListener('medicines_updated', syncMeds);
      window.removeEventListener('storage', syncMeds);
    };
  }, []);

  useEffect(() => {
    if (!getAdminSession()) navigate('/admin/login');
  }, [navigate]);

  const logout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmAdminLogout = async () => {
    setLogoutLoading(true);
    await clearAdminSession();
    setLogoutLoading(false);
    setShowLogoutConfirm(false);
    navigate('/admin/login');
  };

  const updateStatus = (id, status) => {
    const updated = rxList.map((r) => (r.id === id ? { ...r, status } : r));
    savePrescriptions(updated);
    setRxList(updated);
  };

  // ── Order Assignment Handler (Set Staff + Amount + QR) ──
  const handleSaveAssignment = (data) => {
    if (!assignTarget) return;
    const assignedAt = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const updated = rxList.map((r) =>
      r.id === assignTarget.id
        ? {
            ...r,
            ...data,
            status: 'Assigned',
            paymentStatus: 'Pending',
            deliveryStep: 'assigned',
            assignedAt,
          }
        : r
    );
    savePrescriptions(updated);
    setRxList(updated);
    setAssignTarget(null);
  };

  // ── Staff CRUD Handlers ──
  const handleSaveStaff = async (formData) => {
    const hashedPassword = formData.password
      ? await hashPassword(formData.password)
      : selectedStaff?.password || '';

    if (staffModalMode === 'add') {
      const exists = staffList.some(
        (s) => s.staffId.toLowerCase() === formData.staffId.toLowerCase()
      );
      if (exists) {
        alert(`Staff ID "${formData.staffId}" पहले से मौजूद है। कृपया दूसरा ID दें।`);
        return;
      }
      const newStaff = {
        ...formData,
        password: hashedPassword,
        id: 'staff-' + Date.now(),
        createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      };
      const updated = [newStaff, ...staffList];
      saveStaffList(updated);
      setStaffList(updated);
    } else if (staffModalMode === 'edit' && selectedStaff) {
      const updated = staffList.map((s) =>
        s.id === selectedStaff.id ? { ...s, ...formData, password: hashedPassword } : s
      );
      saveStaffList(updated);
      setStaffList(updated);
    }
    setStaffModalMode(null);
    setSelectedStaff(null);
  };

  const handleToggleStaffActive = (id) => {
    const updated = staffList.map((s) => (s.id === id ? { ...s, active: !s.active } : s));
    saveStaffList(updated);
    setStaffList(updated);
  };

  const handleDeleteStaff = (id) => {
    if (!window.confirm('क्या आप वाकई इस Staff Account को हटाना चाहते हैं?')) return;
    const updated = staffList.filter((s) => s.id !== id);
    saveStaffList(updated);
    setStaffList(updated);
  };

  // ── Medicine CRUD Handlers ──
  const handleOpenAddMed = () => {
    setSelectedMed({ ...EMPTY_MED });
    setModalMode('add');
  };

  const handleOpenEditMed = (med) => {
    setSelectedMed({ ...med });
    setModalMode('edit');
  };

  const handleSaveMed = (formData) => {
    if (modalMode === 'add') {
      addMedicine(formData);
      setMedicines(getMedicines());
    } else if (modalMode === 'edit') {
      const updated = medicines.map(m => m.id === selectedMed.id ? { ...m, ...formData } : m);
      saveMedicines(updated);
      setMedicines(updated);
    }
    setModalMode(null);
    setSelectedMed(null);
  };

  const handleDeleteMed = () => {
    if (deleteTarget) {
      const updated = deleteMedicine(deleteTarget.id);
      setMedicines(updated);
      setDeleteTarget(null);
    }
  };

  const stats = {
    total:     rxList.length,
    pending:   rxList.filter(r => r.status === 'Pending').length,
    assigned:  rxList.filter(r => r.status === 'Assigned' || r.status === 'Approved').length,
    delivered: rxList.filter(r => r.status === 'Delivered' || r.status === 'Completed').length,
  };

  const filtered = rxList.filter(r =>
    r.patient.toLowerCase().includes(search.toLowerCase()) ||
    r.id.toLowerCase().includes(search.toLowerCase()) ||
    r.phone.includes(search) ||
    (r.assignedStaffId && r.assignedStaffId.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredMedicines = medicines.filter(m =>
    m.name.toLowerCase().includes(medSearch.toLowerCase())
  );

  const uniqueCustomers = Object.values(
    rxList.reduce((acc, rx) => {
      const key = rx.phone || rx.patient;
      if (!acc[key]) {
        acc[key] = { name: rx.patient, phone: rx.phone, address: rx.address, orders: 0, spent: 0 };
      }
      acc[key].orders += 1;
      if (rx.paymentStatus === 'Paid') acc[key].spent += Number(rx.amount || 0);
      return acc;
    }, {})
  );

  const now = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="flex h-screen bg-[#f1f5f9] font-sans overflow-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* ══════════ SIDEBAR ══════════ */}
      <aside className={`${collapsed ? 'w-[68px]' : 'w-[220px]'} transition-all duration-300 bg-[#0f172a] flex flex-col shrink-0 shadow-2xl`}>

        {/* Brand */}
        <div className={`flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-5'} py-5 border-b border-white/5`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-lg">
            <svg className="w-4.5 h-4.5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a1 1 0 011 1v3h3a1 1 0 010 2h-3v3a1 1 0 01-2 0v-3H8a1 1 0 010-2h3V7a1 1 0 011-1z" />
            </svg>
          </div>
          {!collapsed && (
            <div>
              <div className="text-white font-black text-sm leading-none">HealthBuddy</div>
              <div className="text-white/40 text-[10px] font-semibold mt-0.5 uppercase tracking-widest">Admin</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-5 px-2.5 space-y-0.5 overflow-y-auto">
          {!collapsed && <p className="text-white/25 text-[9px] font-black uppercase tracking-widest px-2 pb-2 pt-1">Main Menu</p>}
          {NAV.map(item => {
            const badgeCount =
              item.key === 'prescriptions' ? stats.pending :
              item.key === 'staff' ? staffList.length : null;
            return (
              <button key={item.key} onClick={() => setActiveNav(item.key)}
                className={`w-full flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-2.5 py-2.5 rounded-xl text-sm transition-all duration-150 cursor-pointer group relative
                  ${activeNav === item.key
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/40'
                    : 'text-white/50 hover:bg-white/5 hover:text-white/80'}`}
                title={collapsed ? item.label : ''}
              >
                <svg className="w-4.5 h-4.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
                {!collapsed && (
                  <>
                    <span className="font-semibold flex-1 text-left text-xs">{item.label}</span>
                    {badgeCount > 0 && (
                      <span className={`text-[9px] font-black text-white rounded-full min-w-4 h-4 px-1 flex items-center justify-center shadow ${item.key === 'prescriptions' ? 'bg-red-500' : 'bg-emerald-500'}`}>
                        {badgeCount}
                      </span>
                    )}
                  </>
                )}
                {collapsed && badgeCount > 0 && (
                  <span className={`absolute top-1 right-1 w-2 h-2 rounded-full ${item.key === 'prescriptions' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Admin profile + collapse */}
        <div className="p-3 border-t border-white/5 space-y-2">
          {!collapsed && (
            <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-white/5">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black shrink-0">A</div>
              <div className="flex-1 min-w-0">
                <div className="text-white text-xs font-bold truncate">Admin Portal</div>
                <div className="text-white/35 text-[9px] font-semibold truncate">Super Admin</div>
              </div>
            </div>
          )}
          <div className="flex gap-1.5">
            <button onClick={logout}
              className={`flex-1 flex items-center ${collapsed ? 'justify-center' : 'gap-2'} px-2.5 py-2 rounded-xl text-red-400 hover:bg-red-900/30 transition-all cursor-pointer text-xs font-semibold`}
              title="Logout"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {!collapsed && 'Logout'}
            </button>
            <button onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-xl text-white/30 hover:bg-white/5 hover:text-white/60 transition-all cursor-pointer"
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d={collapsed ? 'M13 5l7 7-7 7M5 5l7 7-7 7' : 'M11 19l-7-7 7-7m8 14l-7-7 7-7'} />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ══════════ MAIN AREA ══════════ */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* ── TOP HEADER ── */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-6 py-3 flex items-center justify-between shrink-0 z-10">
          <div>
            <h1 className="text-base font-black text-slate-900 leading-none">
              {NAV.find(n => n.key === activeNav)?.label || 'Dashboard'}
            </h1>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              {activeNav === 'dashboard' ? 'Real-time overview of your pharmacy operations' :
               activeNav === 'prescriptions' ? 'Manage and verify incoming prescription orders' :
               'Manage your platform'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Search */}
            {activeNav === 'prescriptions' && (
              <div className="relative hidden sm:block">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search prescriptions..."
                  className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 w-52 font-medium transition-all"
                />
              </div>
            )}
            {/* Firebase Live Status Pill */}
            <button
              type="button"
              onClick={handleForceSyncFirebase}
              title={fbStatus.message}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                fbStatus.state === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : fbStatus.state === 'error'
                  ? 'bg-red-50 text-red-700 border-red-200 animate-pulse'
                  : fbStatus.state === 'connecting'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-slate-50 text-slate-500 border-slate-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  fbStatus.state === 'connected'
                    ? 'bg-emerald-500'
                    : fbStatus.state === 'error'
                    ? 'bg-red-500'
                    : fbStatus.state === 'connecting'
                    ? 'bg-amber-500 animate-ping'
                    : 'bg-slate-400'
                }`}
              />
              <span>
                {fbStatus.state === 'connected'
                  ? 'Firebase Connected'
                  : fbStatus.state === 'error'
                  ? 'Firebase Rules Error'
                  : fbStatus.state === 'connecting'
                  ? 'Connecting...'
                  : 'Offline'}
              </span>
            </button>
            {/* Date */}
            <div className="hidden md:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500">
              <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {now}
            </div>
            {/* Notification bell */}
            <button className="relative w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer transition">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
            </button>
            {/* Avatar */}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md cursor-pointer">A</div>
          </div>
        </header>

        {/* ── SCROLLABLE CONTENT ── */}
        <main className="flex-1 overflow-y-auto p-6">

          {fbStatus.state === 'error' && (
            <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-red-800">
                <div className="font-black text-sm inline-flex items-center gap-1.5">
                  <IconAlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Firebase Firestore Error</span>
                </div>
                <div className="font-semibold mt-0.5">{fbStatus.message}</div>
              </div>
              <button
                type="button"
                onClick={handleForceSyncFirebase}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shrink-0 cursor-pointer"
              >
                ↻ Retry Sync
              </button>
            </div>
          )}

          {/* ════════ DASHBOARD VIEW ════════ */}
          {activeNav === 'dashboard' && (
            <div className="space-y-6">

              {/* ── STAT CARDS ── */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                  label="Total Prescriptions" value={stats.total} change={`${stats.total} in database`} positive
                  gradient="bg-gradient-to-br from-blue-600 to-blue-700"
                  icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  sparkData={buildMonthlyRxCounts(rxList)}
                />
                <StatCard
                  label="Pending Review" value={stats.pending} change="Needs action" positive={false}
                  gradient="bg-gradient-to-br from-amber-500 to-orange-500"
                  icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  sparkData={buildMonthlyRxCounts(rxList.filter((r) => r.status === 'Pending'))}
                />
                <StatCard
                  label="Assigned to Staff" value={stats.assigned} change="Out for delivery" positive
                  gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
                  icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  sparkData={buildMonthlyRxCounts(rxList.filter((r) => r.status === 'Assigned'))}
                />
                <StatCard
                  label="Completed & Paid" value={stats.delivered} change="All settled" positive
                  gradient="bg-gradient-to-br from-violet-600 to-purple-700"
                  icon="M5 13l4 4L19 7"
                  sparkData={buildMonthlyRxCounts(rxList.filter((r) => r.status === 'Completed' || r.status === 'Delivered'))}
                />
              </div>

              {/* ── CHARTS ROW ── */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* Growth chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-black text-slate-900 text-sm">Prescription Growth Trends</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Monthly order volume overview</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 bg-green-50 text-emerald-600 text-[10px] font-black px-2.5 py-1 rounded-full border border-emerald-100">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> LIVE
                      </span>
                    </div>
                  </div>
                  <div className="h-36">
                    <LineChart data={buildMonthlyRxCounts(rxList)} color="#6366f1" label="growth" />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400 font-bold mt-2 px-0.5">
                    {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => <span key={m}>{m}</span>)}
                  </div>
                </div>

                {/* Donut */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <h3 className="font-black text-slate-900 text-sm mb-1">Order Status</h3>
                  <p className="text-xs text-slate-400 mb-5">Distribution of all prescriptions</p>
                  <DonutChart segs={[
                    { label: 'Pending',   v: stats.pending,   color: '#f59e0b' },
                    { label: 'Assigned',  v: stats.assigned,  color: '#6366f1' },
                    { label: 'Completed', v: stats.delivered, color: '#10b981' },
                  ]} />
                </div>
              </div>

              {/* ── BOTTOM ROW ── */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* Bar chart */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <h3 className="font-black text-slate-900 text-sm mb-0.5">Weekly Orders</h3>
                  <p className="text-xs text-slate-400 mb-4">Orders per day this week</p>
                  <BarChart data={buildWeekdayRxCounts(rxList)} />
                </div>

                {/* Activity Feed */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-black text-slate-900 text-sm">Recent Activity</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Latest prescription updates</p>
                    </div>
                    <button onClick={() => setActiveNav('prescriptions')}
                      className="text-xs font-black text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition cursor-pointer">
                      View All →
                    </button>
                  </div>
                  <div className="space-y-3.5">
                    {rxList.length === 0 ? (
                      <div className="text-center py-8 text-xs text-slate-400 font-semibold">
                        No prescriptions in Firebase yet.
                      </div>
                    ) : (
                      rxList.slice(0, 5).map((rx, idx) => (
                        <ActivityItem
                          key={rx.id}
                          name={rx.patient}
                          action={
                            rx.status === 'Completed' || rx.status === 'Delivered'
                              ? `completed & paid ₹${rx.amount || 0}${rx.paymentMethod ? ` (${rx.paymentMethod})` : ''} (${rx.assignedStaffName || 'Store'}) · ${rx.id}`
                              : rx.status === 'Assigned'
                              ? `assigned to ${rx.assignedStaffName} (${rx.assignedStaffId}) · ₹${rx.amount || 0}`
                              : `submitted prescription · ${rx.id}`
                          }
                          time={rx.completedAt || rx.assignedAt || rx.date}
                          color={['bg-blue-500','bg-purple-500','bg-emerald-500','bg-rose-500','bg-amber-500'][idx % 5]}
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* ── QUICK ACTION CARDS ── */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Review Pending',  sub: `${stats.pending} awaiting`,     color: 'from-amber-50 to-orange-50 border-amber-100 text-amber-700',  tab: 'prescriptions', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
                  { label: 'Staff Panel',     sub: `${staffList.length} staff IDs`, color: 'from-emerald-50 to-teal-50 border-emerald-100 text-emerald-700', tab: 'staff',       icon: 'M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0' },
                  { label: 'Customers',       sub: `${uniqueCustomers.length} unique`, color: 'from-purple-50 to-violet-50 border-purple-100 text-purple-700', tab: 'customers',  icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
                  { label: 'UPI & QR Settings', sub: settings.upiId,                color: 'from-slate-50 to-gray-50 border-slate-200 text-slate-700',     tab: 'settings',      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
                ].map((c, i) => (
                  <button key={i} onClick={() => setActiveNav(c.tab)}
                    className={`bg-gradient-to-br ${c.color} border rounded-2xl p-4 text-left hover:shadow-md transition-all cursor-pointer group`}>
                    <svg className="w-5 h-5 mb-2 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d={c.icon} />
                    </svg>
                    <div className="text-xs font-black">{c.label}</div>
                    <div className="text-[10px] font-medium opacity-60 mt-0.5">{c.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ════════ PRESCRIPTIONS VIEW ════════ */}
          {activeNav === 'prescriptions' && (
            <div className="space-y-4">
              {/* Summary row */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Pending Review',    value: stats.pending,   color: 'bg-amber-500',   bg: 'bg-amber-50 border-amber-100' },
                  { label: 'Assigned to Staff', value: stats.assigned,  color: 'bg-indigo-500',  bg: 'bg-indigo-50 border-indigo-100' },
                  { label: 'Completed & Paid',  value: stats.delivered, color: 'bg-emerald-500', bg: 'bg-emerald-50 border-emerald-100' },
                ].map((s, i) => (
                  <div key={i} className={`${s.bg} border rounded-2xl p-4 flex items-center gap-3`}>
                    <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center text-white text-lg font-black shadow-sm`}>{s.value}</div>
                    <div className="text-xs sm:text-sm font-black text-slate-700">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Mobile search */}
              <div className="sm:hidden relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order, name, phone, staff..." className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>

              {/* Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">All Prescriptions & Orders</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{filtered.length} prescription{filtered.length !== 1 ? 's' : ''} found · हर ऑर्डर के सामने <strong>Set</strong> बटन से Staff व QR पेमेंट सेट करें</p>
                  </div>
                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full shrink-0">
                    {stats.pending} Pending
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        {['Order ID', 'Patient & Address', 'Medicines / Parcha', 'Assigned Staff', 'Amount / Payment', 'Status', 'Set / Action'].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filtered.map((rx, i) => {
                        const style = STATUS_STYLES[rx.status] || STATUS_STYLES.Pending;
                        return (
                          <tr key={rx.id} className="hover:bg-slate-50/70 transition-colors group">
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="font-mono text-xs font-black text-indigo-600">{rx.id}</div>
                              <div className="text-[10px] text-slate-400 font-medium">{rx.date}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0 ${['bg-blue-500','bg-purple-500','bg-emerald-500','bg-rose-500','bg-amber-500'][i%5]}`}>
                                  {rx.patient.charAt(0)}
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-slate-900 whitespace-nowrap">{rx.patient}</div>
                                  <div className="text-[11px] text-slate-500 whitespace-nowrap inline-flex items-center gap-1">
                                    <IconPhone className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span>{rx.phone}</span>
                                  </div>
                                  <div className="text-[10px] text-slate-400 max-w-[170px] truncate flex items-center gap-1">
                                    <IconMapPin className="w-3 h-3 text-red-400 shrink-0" />
                                    <span className="truncate">{rx.address}</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-600">
                              <div className="max-w-[160px] truncate font-medium" title={rx.medicines}>{rx.medicines}</div>
                              {(rx.fileUrl || (Array.isArray(rx.files) && rx.files.length > 0)) && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewRx(rx)}
                                  className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                                >
                                  <IconDocument className="w-3.5 h-3.5" />
                                  <span>
                                    View Parcha
                                    {Array.isArray(rx.files) && rx.files.length > 1 ? ` (${rx.files.length})` : ''}
                                  </span>
                                </button>
                              )}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              {rx.assignedStaffId ? (
                                <div>
                                  <span className="font-mono text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-md">
                                    {rx.assignedStaffId}
                                  </span>
                                  <div className="text-xs font-bold text-slate-800 mt-0.5">{rx.assignedStaffName}</div>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 font-semibold italic">Not Assigned</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              {Number(rx.amount) > 0 ? (
                                <div>
                                  <div className="text-sm font-black text-slate-900">₹{Number(rx.amount).toLocaleString('en-IN')}</div>
                                  <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                                    <span className={`inline-block text-[9px] font-black px-1.5 py-0.5 rounded ${
                                      rx.paymentStatus === 'Paid'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-amber-100 text-amber-700'
                                    }`}>
                                      {rx.paymentStatus === 'Paid' ? '✓ PAID' : 'Pending'}
                                    </span>
                                    {rx.paymentStatus === 'Paid' && rx.paymentMethod && (
                                      <span className={`inline-flex items-center gap-1 text-[9px] font-black px-1.5 py-0.5 rounded border ${
                                        rx.paymentMethod === 'Cash'
                                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                          : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                      }`}>
                                        {rx.paymentMethod === 'Cash' ? (
                                          <>
                                            <IconCash className="w-3 h-3" />
                                            <span>Cash</span>
                                          </>
                                        ) : (
                                          <>
                                            <IconQrCode className="w-3 h-3" />
                                            <span>QR</span>
                                          </>
                                        )}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 font-semibold">Amount Not Set</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border ${style.badge}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                                {rx.status}
                              </span>
                              {rx.completedAt && (
                                <div className="text-[9px] text-emerald-600 font-semibold mt-0.5">{rx.completedAt}</div>
                              )}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setAssignTarget(rx)}
                                  className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-[11px] font-black shadow-xs cursor-pointer transition inline-flex items-center gap-1"
                                  title="Set Staff ID, Name, Amount & QR"
                                >
                                  <IconSettings className="w-3.5 h-3.5" />
                                  <span>{rx.assignedStaffId ? 'Edit Set' : 'Set Order'}</span>
                                </button>
                                <select
                                  value={rx.status}
                                  onChange={e => updateStatus(rx.id, e.target.value)}
                                  className="text-[10px] border border-slate-200 rounded-lg px-1.5 py-1.5 cursor-pointer bg-white font-semibold focus:outline-none focus:border-indigo-400 transition"
                                >
                                  <option>Pending</option>
                                  <option>Assigned</option>
                                  <option>Approved</option>
                                  <option>Completed</option>
                                  <option>Delivered</option>
                                </select>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filtered.length === 0 && (
                        <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm font-semibold">No prescriptions found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ════════ MEDICINES VIEW (ADD / EDIT / DELETE) ════════ */}
          {activeNav === 'medicines' && (
            <div className="space-y-4">
              {/* Header stats & Action button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                  <h2 className="text-base font-black text-slate-900">Medicines Inventory Management</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Add, update prices, stock, or remove medicines from store</p>
                </div>
                <button
                  onClick={handleOpenAddMed}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-black rounded-xl shadow-md shadow-blue-500/20 cursor-pointer transition transform active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>+ Add New Medicine</span>
                </button>
              </div>

              {/* Medicine Filter Bar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
                {/* Search */}
                <div className="relative w-full max-w-md">
                  <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    value={medSearch}
                    onChange={e => setMedSearch(e.target.value)}
                    placeholder="दवा का नाम सर्च करें..."
                    className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-50 font-medium transition"
                  />
                </div>
              </div>

              {/* Medicines Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">दवाइयों की सूची (Medicines Catalog)</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{filteredMedicines.length} दवाइयां उपलब्ध हैं</p>
                  </div>
                  <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg">
                    कुल दवाएं: {medicines.length}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        {['Photo (फोटो)', 'Medicine Name (दवा का नाम)', 'ID', 'Actions (बदलाव / डिलीट)'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-[11px] font-black text-slate-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredMedicines.map((med) => (
                        <tr key={med.id} className="hover:bg-slate-50/70 transition-colors group">
                          {/* Photo */}
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-xs flex items-center justify-center">
                              {med.image ? (
                                <img
                                  src={med.image}
                                  alt={med.name}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <IconPill className="w-6 h-6 text-slate-400" />
                              )}
                            </div>
                          </td>

                          {/* Name */}
                          <td className="px-5 py-3.5">
                            <div className="font-black text-sm text-slate-900 leading-snug">
                              {med.name}
                            </div>
                          </td>

                          {/* ID */}
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-400 whitespace-nowrap">
                            #{med.id}
                          </td>

                          {/* Actions: Edit & Delete */}
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {/* Edit */}
                              <button
                                onClick={() => handleOpenEditMed(med)}
                                className="px-3 py-1.5 rounded-lg text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                title="Edit medicine"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <span>Edit</span>
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => setDeleteTarget(med)}
                                className="px-3 py-1.5 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                title="Delete medicine"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredMedicines.length === 0 && (
                        <tr>
                          <td colSpan={4} className="text-center py-12 text-slate-400 text-sm font-semibold">
                            कोई दवा नहीं मिली
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ════════ STAFF MANAGEMENT VIEW ════════ */}
          {activeNav === 'staff' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                  <h2 className="text-base font-black text-slate-900">Staff Accounts & Login Management</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    यहाँ से Staff के लिए ID और Password बनाएं। Staff लॉगिन पेज: <span className="font-mono font-bold text-emerald-700">/staff/login</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="/staff/login"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-black rounded-xl transition whitespace-nowrap inline-flex items-center gap-1.5"
                  >
                    <IconIdCard className="w-4 h-4" />
                    <span>Open Staff Login ↗</span>
                  </a>
                  <button
                    onClick={() => {
                      setSelectedStaff(null);
                      setStaffModalMode('add');
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-black rounded-xl shadow-md cursor-pointer transition"
                  >
                    + Create Staff ID & Password
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        {['Staff ID', 'Name & Role', 'Mobile', 'Password', 'Orders (Assigned / Done)', 'Status', 'Actions'].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {staffList.map((st) => {
                        const assignedCount = rxList.filter(r => r.assignedStaffId?.toLowerCase() === st.staffId.toLowerCase() && r.status !== 'Completed' && r.status !== 'Delivered').length;
                        const completedCount = rxList.filter(r => r.assignedStaffId?.toLowerCase() === st.staffId.toLowerCase() && (r.status === 'Completed' || r.status === 'Delivered')).length;
                        const isPassVisible = visiblePasswords[st.id];

                        return (
                          <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-4 py-3.5 font-mono text-xs font-black text-indigo-700 whitespace-nowrap">
                              {st.staffId}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="text-xs font-black text-slate-900">{st.name}</div>
                              <div className="text-[11px] text-slate-500 font-medium">{st.role}</div>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                              {st.phone || '—'}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              {isPasswordHashed(st.password) ? (
                                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                                  <IconLock className="w-3.5 h-3.5" />
                                  <span>Encrypted (PBKDF2)</span>
                                </span>
                              ) : (
                                <div className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg font-mono text-xs font-bold text-slate-800">
                                  <span>{isPassVisible ? st.password : '••••••'}</span>
                                  <button
                                    type="button"
                                    onClick={() => setVisiblePasswords(p => ({ ...p, [st.id]: !p[st.id] }))}
                                    className="text-[10px] text-indigo-600 hover:underline cursor-pointer ml-1"
                                  >
                                    {isPassVisible ? 'Hide' : 'Show'}
                                  </button>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap text-xs">
                              <span className="font-bold text-amber-600">{assignedCount} Active</span>
                              <span className="text-slate-300 mx-1.5">/</span>
                              <span className="font-bold text-emerald-600">{completedCount} Done</span>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleToggleStaffActive(st.id)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-black border cursor-pointer transition ${
                                  st.active
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-red-50 text-red-600 border-red-200'
                                }`}
                              >
                                {st.active ? '● Active' : '○ Inactive'}
                              </button>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const passLine = isPasswordHashed(st.password)
                                      ? '(Encrypted - reset via Edit if forgotten)'
                                      : st.password;
                                    navigator.clipboard?.writeText(`HealthBuddy Staff Login\nURL: ${window.location.origin}/staff/login\nStaff ID: ${st.staffId}\nPassword: ${passLine}`);
                                    setCopiedStaffId(st.id);
                                    setTimeout(() => setCopiedStaffId(''), 2000);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  title="Copy Staff Login Info"
                                >
                                  {copiedStaffId === st.id ? (
                                    '✓ Copied'
                                  ) : (
                                    <>
                                      <IconCopy className="w-3.5 h-3.5" />
                                      <span>Copy ID</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedStaff(st);
                                    setStaffModalMode('edit');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteStaff(st.id)}
                                  className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-[11px] font-bold cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ════════ CUSTOMERS VIEW ════════ */}
          {activeNav === 'customers' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Registered / Order Customers</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{uniqueCustomers.length} unique customers</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      {['Customer Name', 'Phone', 'Address', 'Total Orders', 'Total Paid'].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {uniqueCustomers.map((c, i) => (
                      <tr key={i} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-xs font-bold text-slate-900">{c.name}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{c.phone}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">{c.address}</td>
                        <td className="px-4 py-3 text-xs font-black text-indigo-600">{c.orders}</td>
                        <td className="px-4 py-3 text-xs font-black text-emerald-700">₹{c.spent.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ════════ SETTINGS VIEW (UPI & QR CONFIG) ════════ */}
          {activeNav === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
                <div>
                  <h3 className="text-base font-black text-slate-900">Store Payment & QR Code Settings</h3>
                  <p className="text-xs text-slate-400 mt-0.5">यहाँ दिया गया UPI ID या QR कोड हर Staff Order पेमेंट में दिखेगा</p>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1">Store Name</label>
                    <input
                      type="text"
                      value={settings.storeName}
                      onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1">Store UPI ID (Dynamic QR के लिए)</label>
                    <input
                      type="text"
                      value={settings.upiId}
                      onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                      placeholder="e.g. 9455309600@ybl"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1">Helpline Number</label>
                    <input
                      type="text"
                      value={settings.helpline}
                      onChange={(e) => setSettings({ ...settings, helpline: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1">Optional Custom Bank QR Image (वैकल्पिक)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const { url } = await uploadImageToImageKit(file, '/healthbuddy/qr');
                          setSettings((s) => ({ ...s, customQrImage: url }));
                        } catch (err) {
                          console.error('QR upload error:', err);
                        }
                      }}
                      className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-600 cursor-pointer"
                    />
                    {settings.customQrImage && (
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, customQrImage: '' })}
                        className="mt-1.5 text-xs font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Remove Custom QR (Use Auto Dynamic UPI QR)
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      saveStoreSettings(settings);
                      setSettingsSavedMsg(true);
                      setTimeout(() => setSettingsSavedMsg(false), 2500);
                    }}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow cursor-pointer transition"
                  >
                    ✓ Save Settings
                  </button>
                  {settingsSavedMsg && (
                    <span className="text-xs font-bold text-emerald-600">✓ Settings saved successfully!</span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <PaymentQrCard
                  amount={599}
                  orderId="PREVIEW-QR"
                  upiId={settings.upiId}
                  storeName={settings.storeName}
                  customQrImage={settings.customQrImage}
                />
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ── MODALS ── */}
      {modalMode && (
        <MedicineModal
          mode={modalMode}
          data={selectedMed}
          onSave={handleSaveMed}
          onClose={() => { setModalMode(null); setSelectedMed(null); }}
        />
      )}

      {deleteTarget && (
        <DeleteConfirm
          medicine={deleteTarget}
          onConfirm={handleDeleteMed}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {assignTarget && (
        <AssignOrderModal
          order={assignTarget}
          staffList={staffList}
          settings={settings}
          onSave={handleSaveAssignment}
          onClose={() => setAssignTarget(null)}
        />
      )}

      {staffModalMode && (
        <StaffAccountModal
          mode={staffModalMode}
          data={selectedStaff}
          onSave={handleSaveStaff}
          onClose={() => { setStaffModalMode(null); setSelectedStaff(null); }}
        />
      )}

      {previewRx && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="text-sm font-black text-slate-900">
                {previewRx.patient} — {previewRx.id}
              </div>
              <button onClick={() => setPreviewRx(null)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer">✕</button>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-3">
              {(Array.isArray(previewRx.files) && previewRx.files.length > 0
                ? previewRx.files
                : [{ name: previewRx.file || 'Prescription', url: previewRx.fileUrl }]
              )
                .filter((f) => f?.url)
                .map((f, idx) => {
                  const isPdf =
                    String(f.url).startsWith('data:application/pdf') ||
                    String(f.name || '').toLowerCase().endsWith('.pdf');
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">
                        Parcha {idx + 1}: {f.name}
                      </div>
                      {isPdf ? (
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs border border-indigo-200"
                        >
                          <IconDocument className="w-4 h-4" />
                          <span>Open PDF Prescription</span>
                        </a>
                      ) : (
                        <img src={f.url} alt={f.name || 'Prescription'} className="max-w-full h-auto rounded-lg mx-auto" />
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      <LogoutConfirmModal
        open={showLogoutConfirm}
        title="Admin Logout Confirm Karein"
        message="Kya aap sach me Admin Dashboard se logout karna chahte hain?"
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={confirmAdminLogout}
        loading={logoutLoading}
      />
    </div>
  );
}
