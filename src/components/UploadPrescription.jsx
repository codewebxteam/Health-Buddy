import React, { useState, useRef } from 'react';
import hbLogo from '../assets/hb logo.png';
import { addPrescription, getStoreSettings } from '../utils/orderStaffStorage';
import { uploadImageToImageKit } from '../utils/imagekitUpload';
import { IconChatBubble, IconDocument, IconPhone } from './Icons';

const DEFAULT_QUERY_WHATSAPP = '919455309600';

function normalizeWhatsappNumber(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return DEFAULT_QUERY_WHATSAPP;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function buildPrescriptionWhatsappUrl(order) {
  const helpline = getStoreSettings()?.helpline;
  const waNumber = normalizeWhatsappNumber(helpline);

  const text = [
    `Name: ${order.patient}`,
    `Address: ${order.address}`,
    `Mobile Number: ${order.phone}`,
    'Wait some time, Admin connect you shortly.',
  ].join('\n');

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
}

export default function UploadPrescription({ embedded = false }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [patientDetails, setPatientDetails] = useState({
    name: '',
    phone: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const normalizeTenDigitPhone = (raw) => {
    const digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return digits;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPatientDetails(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    const cleanPhone = normalizeTenDigitPhone(patientDetails.phone);
    if (!patientDetails.name.trim()) errs.name = 'कृपया अपना नाम दर्ज करें';
    if (!cleanPhone) {
      errs.phone = 'कृपया मोबाइल नंबर दर्ज करें';
    } else if (!/^[0-9]{10}$/.test(cleanPhone)) {
      errs.phone = 'मान्य 10 अंकों का मोबाइल नंबर दर्ज करें';
    }
    if (!patientDetails.address.trim()) errs.address = 'कृपया अपना पूरा पता दर्ज करें';
    if (selectedFiles.length === 0) errs.file = 'कृपया पर्चे की फोटो या PDF अपलोड करें';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const processUploadedFiles = async (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    setIsUploadingFile(true);
    const uploadedBatch = [];
    let firstError = '';

    for (const file of incoming) {
      const sizeStr =
        file.size < 1024 * 1024
          ? `${(file.size / 1024).toFixed(0)} KB`
          : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

      try {
        const { url } = await uploadImageToImageKit(file, '/healthbuddy/prescriptions', {
          allowPdf: true,
        });
        uploadedBatch.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: sizeStr,
          previewUrl: url,
          isPdf: file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'),
        });
      } catch (err) {
        console.error('Prescription upload error:', err);
        if (!firstError) {
          firstError = err?.message || 'Kripya valid JPG, PNG, WEBP image ya PDF upload karein.';
        }
      }
    }

    if (uploadedBatch.length > 0) {
      setSelectedFiles((prev) => [...prev, ...uploadedBatch]);
      setIsSubmitted(false);
    }

    setErrors((prev) => ({
      ...prev,
      file: firstError || '',
    }));

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsUploadingFile(false);
  };

  const handleFileChange = (e) => processUploadedFiles(e.target.files);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processUploadedFiles(e.dataTransfer.files);
  };

  const handleRemoveFile = (idToRemove) => {
    setSelectedFiles((prev) => prev.filter((item) => item.id !== idToRemove));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || isUploadingFile || !validate()) {
      return;
    }

    setIsSubmitting(true);

    // Generate random Reference ID
    const refId = `HB-RX-${Math.floor(10000 + Math.random() * 90000)}`;
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const cleanPhone = normalizeTenDigitPhone(patientDetails.phone);

    const newPrescription = {
      id: refId,
      patient: patientDetails.name.trim(),
      phone: cleanPhone,
      address: patientDetails.address.trim(),
      date: today,
      status: 'Pending',
      medicines: 'Rx Prescription Uploaded (Review Pending)',
      file: selectedFiles.map((f) => f.name).join(', '),
      fileUrl: selectedFiles[0]?.previewUrl || '',
      files: selectedFiles.map((f) => ({
        name: f.name,
        size: f.size,
        url: f.previewUrl || '',
      })),
      amount: 0,
      assignedStaffId: '',
      assignedStaffName: '',
      paymentStatus: 'Unpaid',
      deliveryStep: 'pending',
    };

    const whatsappUrl = buildPrescriptionWhatsappUrl(newPrescription);

    try {
      // Save to Firebase Firestore FIRST so mobile app-switch never aborts the Admin Panel save
      await addPrescription(newPrescription);
    } catch (err) {
      console.error('Error saving prescription to Firebase:', err);
    }

    setSubmittedOrder({ ...newPrescription, whatsappUrl });
    setIsSubmitted(true);
    setIsSubmitting(false);

    // Automatically open WhatsApp after Firestore confirms save (zero extra clicks needed)
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = whatsappUrl;
    } else {
      const waWin = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!waWin) {
        window.location.assign(whatsappUrl);
      }
    }
  };

  return (
    <>
        <div
      className={
        embedded
          ? 'w-full py-2 sm:py-4 font-sans select-none'
          : 'min-h-[calc(100vh-80px)] bg-gradient-to-b from-[#f2f7ff] via-slate-50 to-[#edf4fe] py-6 sm:py-10 px-4 sm:px-6 font-sans select-none'
      }
    >
      {/* Upload Card */}
      <div className="max-w-[890px] w-full mx-auto bg-white rounded-2xl border border-slate-200/90 shadow-md overflow-hidden">
        {/* Main 2-Column Responsive Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* ================= LEFT COLUMN: Doctor Visual & Trust Badges ================= */}
          <div className="md:col-span-5 bg-gradient-to-b from-[#eaf2ff] via-[#f1f6ff] to-[#e4efff] p-5 sm:p-6 lg:p-7 border-b md:border-b-0 md:border-r border-blue-200/70 flex flex-col justify-between">
            <div>
              {/* Store Logo in Circular Frame */}
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 mx-auto">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-white shadow-md bg-white ring-4 ring-blue-300/60 flex items-center justify-center p-3.5">
                  <img
                    src={hbLogo}
                    alt="Healthbuddy Ayushman Medicals Logo"
                    className="w-full h-full object-contain pointer-events-none"
                  />
                </div>
                {/* Verified Healthcare Badge */}
                <div
                  className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white text-[10px] font-bold shadow-xs"
                  title="Verified Healthcare Pharmacist"
                >
                  ✓
                </div>
              </div>

              {/* Title: Upload Prescription */}
              <h1 className="text-2xl sm:text-[25px] font-black text-[#0f2b5c] tracking-tight leading-tight mt-3.5">
                Upload
                <br />
                Prescription
              </h1>

              {/* Subheading in Hindi */}
              <p className="text-slate-700 text-xs sm:text-[13px] font-semibold mt-1.5 leading-snug">
                अपने डॉक्टर के लिखे हुए पर्चे या मेडिकल रिसीप्ट को यहाँ अपलोड करें।
              </p>
            </div>

            {/* 3 Trust Bullet Badges */}
            <div className="mt-5 pt-4 border-t border-blue-200/70 space-y-2.5">
              {/* 1. Safe & Secure */}
              <div className="flex items-center gap-2.5">
                <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM13.707 8.707a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <span className="text-xs sm:text-[13px] font-bold text-slate-800">
                  सुरक्षित और सुरक्षित प्रक्रिया
                </span>
              </div>

              {/* 2. Fast Processing */}
              <div className="flex items-center gap-2.5">
                <div className="w-5.5 h-5.5 rounded-full bg-blue-500/15 text-[#0356c5] flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <span className="text-xs sm:text-[13px] font-bold text-slate-800">
                  तेज़ प्रोसेसिंग
                </span>
              </div>

              {/* 3. Store Timing */}
              <div className="flex items-center gap-2.5">
                <div className="w-5.5 h-5.5 rounded-full bg-blue-500/15 text-[#0356c5] flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-xs sm:text-[13px] font-bold text-slate-800 leading-snug">
                  Timing - 10:30 morning to 9:30 evening<br />
                  <span className="text-red-600 text-[11px] font-extrabold">Sunday closed</span>
                </span>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: Upload Form & Preview Container ================= */}
          <div className="md:col-span-7 bg-white p-5 sm:p-6 lg:p-7 flex flex-col justify-between space-y-4">
            <div>
              {/* Header Row: Document Icon & Title */}
              <div className="flex items-start gap-3 mb-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#0356c5] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2l5 5h-5V4zM8 12h4v-2h2v2h4v2h-4v2h-2v-2H8v-2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-tight">
                    Upload Prescription <span className="text-slate-700 text-sm sm:text-base font-bold">(पर्चा अपलोड करें)</span>
                  </h2>
                  <p className="text-slate-500 text-xs sm:text-[13px] font-medium mt-0.5">
                    अपनी जानकारी भरें और डॉक्टर का पर्चा अपलोड करें।
                  </p>
                </div>
              </div>

              {/* Patient Details Form Fields */}
              <div className="space-y-3 mb-4 bg-slate-50/80 p-3.5 sm:p-4 rounded-xl border border-slate-200/80">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Name Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      मरीज / ग्राहक का नाम (Name) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={patientDetails.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Ramesh Kumar"
                      className={`w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#0356c5] transition ${
                        errors.name ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                      }`}
                    />
                    {errors.name && <p className="text-[11px] text-red-500 font-bold mt-0.5">{errors.name}</p>}
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      मोबाइल नंबर (Mobile No) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      maxLength="10"
                      value={patientDetails.phone}
                      onChange={handleInputChange}
                      placeholder="10 अंकों का मोबाइल नंबर"
                      className={`w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#0356c5] transition ${
                        errors.phone ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                      }`}
                    />
                    {errors.phone && <p className="text-[11px] text-red-500 font-bold mt-0.5">{errors.phone}</p>}
                  </div>
                </div>

                {/* Address Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    पूरा पता (Delivery Address) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={patientDetails.address}
                    onChange={handleInputChange}
                    placeholder="घर का नंबर, गली/मोहल्ला, बस्ती (UP)"
                    className={`w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#0356c5] transition ${
                      errors.address ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                    }`}
                  />
                  {errors.address && <p className="text-[11px] text-red-500 font-bold mt-0.5">{errors.address}</p>}
                </div>
              </div>

              {/* Drag & Drop Upload Container */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 sm:p-5 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-[#0356c5] bg-blue-50 scale-[1.01]'
                    : 'border-blue-300 hover:border-[#0356c5] bg-blue-50/20 hover:bg-blue-50/40'
                }`}
              >
                {/* Blue Cloud Icon */}
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#0356c5] text-white flex items-center justify-center mx-auto mb-2 shadow-2xs transition-transform hover:scale-105">
                  <svg className="w-4.5 h-4.5 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>

                <div className="text-sm sm:text-base font-black text-slate-800">
                  Drag & Drop Your File Here
                </div>
                <div className="text-[11px] sm:text-xs text-slate-400 font-bold my-0.5">या</div>

                {/* Choose Photo Button */}
                <button
                  type="button"
                  className="mt-1 bg-[#0356c5] hover:bg-[#0249ab] active:scale-95 text-white font-extrabold text-xs sm:text-[13px] px-5 py-2 rounded-full inline-flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Choose Photo</span>
                </button>

                <p className="text-slate-500 text-[11px] sm:text-xs font-medium mt-2">
                  Ek ya ek se zyada JPG, PNG ya PDF files select karein (har file max 5MB).
                </p>

                {/* Hidden Real Multiple File Input */}
                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  className="hidden"
                />
              </div>

              {errors.file && (
                <p className="text-[11px] text-red-500 font-bold mt-1.5">{errors.file}</p>
              )}

              {/* ================= UPLOADED PREVIEW SECTION (MULTI-FILE) ================= */}
              {selectedFiles.length > 0 && (
                <div className="mt-3 animate-in fade-in zoom-in-95 duration-150">
                  {/* Preview Header Bar */}
                  <div className="bg-[#e7f0fd] text-[#0356c5] font-black text-xs px-3.5 py-2 rounded-t-lg flex flex-wrap items-center justify-between gap-2 border border-blue-100">
                    <div className="flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                      <span>
                        {selectedFiles.length}{' '}
                        {selectedFiles.length === 1 ? 'File Uploaded ✓' : 'Files Uploaded ✓'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-full bg-[#0356c5] hover:bg-[#0249ab] text-white text-[11px] font-black inline-flex items-center gap-1 shadow-2xs cursor-pointer transition active:scale-95"
                    >
                      <span>+ Add More</span>
                    </button>
                  </div>

                  {/* Preview Content Body (All Selected Files) */}
                  <div className="border border-t-0 border-blue-100 bg-white p-2.5 sm:p-3 rounded-b-lg space-y-2.5 shadow-2xs">
                    {selectedFiles.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-2 rounded-lg bg-slate-50/70 border border-slate-100"
                      >
                        {/* Thumbnail */}
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 sm:w-18 h-12 rounded border border-slate-200 shrink-0 bg-white flex items-center justify-center overflow-hidden">
                            {!item.isPdf && item.previewUrl ? (
                              <img
                                src={item.previewUrl}
                                alt={`Prescription ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center p-0.5 text-[#0356c5]">
                                <IconDocument className="w-5 h-5" />
                                <div className="text-[9px] text-slate-500 font-bold uppercase">PDF</div>
                              </div>
                            )}
                          </div>

                          {/* File Details */}
                          <div className="min-w-0">
                            <div className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
                              {idx + 1}. {item.name}
                            </div>
                            <div className="text-[11px] text-slate-500 font-semibold">
                              ({item.size})
                            </div>
                            <div className="mt-0.5 inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black px-2 py-0.5 rounded-full">
                              <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <span>Uploaded</span>
                            </div>
                          </div>
                        </div>

                        {/* Trash / Delete Action */}
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(item.id)}
                          title="Remove file"
                          className="p-1.5 sm:p-2 rounded-full text-red-500 hover:text-red-700 bg-red-50/70 hover:bg-red-100 transition-colors cursor-pointer shrink-0"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2 rounded-lg border border-dashed border-blue-300 bg-blue-50/50 hover:bg-blue-50 text-[#0356c5] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
                    >
                      <span>+ Aur Parcha / File Add Karein (Add More)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ================= SUBMIT BUTTON ================= */}
            <div className="pt-1.5">
              <button
                onClick={handleSubmit}
                disabled={isUploadingFile || isSubmitting}
                className="w-full py-2.5 sm:py-3 bg-[#0356c5] hover:bg-[#0249ab] active:scale-[0.99] text-white font-black text-sm sm:text-base rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 transform rotate-45 -mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
                <span>
                  {isUploadingFile
                    ? 'Uploading Prescription...'
                    : isSubmitting
                    ? 'Saving & Opening WhatsApp...'
                    : 'Submit Prescription'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Success Modal on Submit */}
        {isSubmitted && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 sm:p-6 text-center shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                आपका पर्चा (Prescription) सबमिट हो गया है!
              </h3>
              
              <div className="mt-2.5 p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs font-semibold leading-relaxed flex items-start gap-2 text-left">
                <IconPhone className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  कुछ ही देर में हमारे <strong>Admin / Pharmacist आपसे बात करेंगे</strong> और आपके पर्चे का वेरिफिकेशन पूरा करके ऑर्डर कन्फर्म करेंगे।
                </span>
              </div>

              <div className="my-3.5 p-3 bg-blue-50/80 rounded-xl border border-blue-200/60 text-xs text-slate-700 space-y-1.5 text-left">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-500">Order Reference:</span>
                  <span className="font-mono font-bold text-blue-900">{submittedOrder?.id || 'HB-RX-84920'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-500">नाम (Patient):</span>
                  <span className="font-bold text-slate-900">{submittedOrder?.patient || patientDetails.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-500">मोबाइल (Phone):</span>
                  <span className="font-bold text-slate-900">{submittedOrder?.phone || patientDetails.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-500">ऑफर (Offer):</span>
                  <span className="font-bold text-emerald-700">Bachat Up to 80% Applied</span>
                </div>
              </div>

              <div className="space-y-2">
                {submittedOrder?.whatsappUrl && (
                  <a
                    href={submittedOrder.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold rounded-xl shadow-md transition-all cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-2"
                  >
                    <IconChatBubble className="w-4 h-4" />
                    <span>WhatsApp par Query Bhejein</span>
                  </a>
                )}

                <button
                  onClick={() => {
                    setIsSubmitted(false);
                    setPatientDetails({ name: '', phone: '', address: '' });
                    setSelectedFiles([]);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="w-full py-2.5 bg-[#0356c5] hover:bg-[#0249ab] text-white font-extrabold rounded-xl shadow-md transition-all cursor-pointer text-xs sm:text-sm"
                >
                  ठीक है (Done)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>

      {/* ================= 8-STEP GUIDE BELOW UPLOAD CARD ================= */}
      <div className="w-full max-w-[890px] mx-auto mt-8 px-4 sm:px-0">
        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-200/90 shadow-2xs space-y-3">
          <h3 className="text-lg sm:text-xl font-black text-[#0f2b5c] tracking-tight pb-3 border-b border-slate-200">
            घर बैठे दवाइयाँ मँगाना अब हुआ आसान!
          </h3>
          <div className="pt-1 space-y-3 text-slate-800 text-xs sm:text-sm leading-relaxed">
            <p><strong className="font-bold">1. डॉक्टर का पर्चा अपलोड करें:</strong> <span className="text-slate-700">अपने डॉक्टर द्वारा लिखे गए पर्चे की फोटो वेबसाइट पर अपलोड करें।</span></p>
            <p><strong className="font-bold">2. अपनी जानकारी भरें:</strong> <span className="text-slate-700">अपना नाम, मोबाइल नंबर और पूरा पता दर्ज करें।</span></p>
            <p><strong className="font-bold">3. पर्चे की जाँच:</strong> <span className="text-slate-700">आपका पर्चा हमारी टीम के पास पहुँच जाएगा।</span></p>
            <p><strong className="font-bold">4. प्रशासन द्वारा स्वीकृति:</strong> <span className="text-slate-700">हमारी टीम आपके पर्चे की जाँच करके उसे स्वीकृति देगी।</span></p>
            <p><strong className="font-bold">5. दवाइयों की जानकारी:</strong> <span className="text-slate-700">स्वीकृति मिलने के बाद आपको दवाइयों की उपलब्धता और कीमत की जानकारी दी जाएगी।</span></p>
            <p><strong className="font-bold">6. ऑर्डर तैयार होगा:</strong> <span className="text-slate-700">आपकी दवाइयाँ ऑर्डर के अनुसार तैयार की जाएँगी।</span></p>
            <p><strong className="font-bold">7. घर तक डिलीवरी:</strong> <span className="text-slate-700">आपकी दवाइयाँ आपके दिए गए पते पर पहुँचा दी जाएँगी।</span></p>
            <p><strong className="font-bold">8. आसान और सुविधाजनक सेवा:</strong> <span className="text-slate-700">अब दवाइयाँ मँगाने के लिए मेडिकल स्टोर जाने की जरूरत नहीं, घर बैठे सेवा का लाभ उठाएँ!</span></p>
          </div>
        </div>
      </div>
    </>
  );
}
