import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { addPrescription, getStoreSettings } from '../utils/orderStaffStorage';
import { IconMapPin, IconPill } from '../components/Icons';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Medicine Inquiry',
    message: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [copiedText, setCopiedText] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const rawDigits = String(formData.phone || '').replace(/\D/g, '');
    const cleanPhone =
      rawDigits.length === 12 && rawDigits.startsWith('91')
        ? rawDigits.slice(2)
        : rawDigits.length === 11 && rawDigits.startsWith('0')
        ? rawDigits.slice(1)
        : rawDigits;

    if (!formData.name.trim() || !/^[0-9]{10}$/.test(cleanPhone)) {
      alert('Kripya apna naam aur 10-digit mobile number darj karein.');
      return;
    }

    setIsSubmitting(true);
    const refId = `HB-QRY-${Math.floor(10000 + Math.random() * 90000)}`;
    const today = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const newQuery = {
      id: refId,
      patient: formData.name.trim(),
      phone: cleanPhone,
      address: formData.email.trim()
        ? `Contact Form (${formData.email.trim()})`
        : 'Contact Form Query',
      date: today,
      status: 'Pending',
      medicines: `[${formData.subject}] ${formData.message.trim() || 'General Inquiry'}`,
      amount: 0,
      assignedStaffId: '',
      assignedStaffName: '',
      paymentStatus: 'Unpaid',
      deliveryStep: 'pending',
    };

    try {
      await addPrescription(newQuery);
    } catch (err) {
      console.error('Error saving contact query to Firebase:', err);
    }

    setIsSubmitting(false);
    setIsSubmitted(true);

    const helplineDigits = String(getStoreSettings()?.helpline || '919455309600').replace(/\D/g, '');
    const waNumber = helplineDigits.length === 10 ? `91${helplineDigits}` : helplineDigits || '919455309600';
    const waText = [
      `Name: ${newQuery.patient}`,
      `Mobile Number: ${newQuery.phone}`,
      `Subject: ${formData.subject}`,
      `Message: ${formData.message.trim() || 'Inquiry'}`,
      'Wait some time, Admin connect you shortly.',
    ].join('\n');
    const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;

    if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) {
      window.location.href = whatsappUrl;
    } else {
      const waWin = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!waWin) window.location.assign(whatsappUrl);
    }
  };

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(''), 2000);
  };

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: 'Basti me medicine delivery kitne samay me hoti hai?',
      a: 'Basti shahar aur aas-paas ke ilaqon me delivery aamtaur par 1 se 2 ghante ke andar ho jati hai. Urgent jarurat ke liye aap hume call ya WhatsApp par turant bata sakte hain.',
    },
    {
      q: 'Prescription (parcha) kaise bhejein?',
      a: 'Aap hamari website ke "Upload Prescription" section se parcha upload kar sakte hain, ya seedhe hamare WhatsApp number par photo bhej sakte hain. Hamare pharmacist turant check karenge.',
    },
    {
      q: 'Bachat Up to 80% offer ka labh kaise lein?',
      a: 'Har medicine order par aapko Bachat Up to 80% ka benefit milta hai. Parche ki jaanch ke baad discounted bill provide kiya jata hai.',
    },
    {
      q: 'Kya yahan sabhi dawaiyan 100% genuine milti hain?',
      a: 'Haan, bilkul! Healthbuddy Ayushman Medicals par keval certified aur genuine medicines authorized pharmaceutical distributors se aati hain.',
    },
    {
      q: 'Emergency me dawa mangwane ke liye kya karein?',
      a: 'Emergency ke liye hamare 24x7 helpline number (+91 94553 09600) par direct call karein. Hamari team tatkal sahayata karegi.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* ================= HERO HEADER ================= */}
      <section className="relative bg-gradient-to-br from-[#0a2558] via-[#0f3880] to-[#041a42] text-white py-12 sm:py-16 px-4 sm:px-6 overflow-hidden">
        {/* Subtle background glow decorative elements */}
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-amber-400/15 blur-3xl pointer-events-none"></div>

        <div className="max-w-[1200px] mx-auto text-center relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-amber-300 font-extrabold text-xs tracking-wider uppercase">
            <span className="inline-flex items-center gap-1">
              <IconMapPin className="w-3.5 h-3.5" />
              <span>Basti, Uttar Pradesh</span>
            </span>
            <span>•</span>
            <span>24x7 Support</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white drop-shadow-sm">
            Humse Sampark Karein <span className="text-amber-400">(Contact Us)</span>
          </h1>

          <p className="text-slate-200 text-sm sm:text-base max-w-2xl mx-auto font-medium leading-relaxed">
            Healthbuddy Ayushman Medicals, Basti — Dawaiyon se judi kisi bhi jaankari, emergency order ya sahayata ke liye hamari team se judiye.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href="tel:+919455309600"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition-transform active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>Turant Call Karein</span>
            </a>

            <a
              href="https://wa.me/919455309600?text=Namaste%20Healthbuddy%2C%20mujhe%20medicine%20order%20karna%20hai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs sm:text-sm shadow-lg transition-transform active:scale-95"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
              </svg>
              <span>WhatsApp Chat</span>
            </a>

            <Link
              to="/upload-prescription"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>Upload Prescription</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= 4 ESSENTIAL CONTACT CARDS ================= */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 -mt-7 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Address */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-md hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-3">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-base font-black text-slate-900">Hamara Pata (Address)</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                <strong>M/s Healthbuddy Ayushman Medicals</strong><br />
                Near Hanumangadhi, Jalkal Compound,<br />
                Gandhi Nagar, Basti, Uttar Pradesh — 272001
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 mt-3">
              <a
                href="https://maps.app.goo.gl/vUvskKbaWEZyKX8bA?g_st=aw"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0356c5] hover:underline"
              >
                <span>Google Map par dekhein</span>
                <span>→</span>
              </a>
            </div>
          </div>

          {/* Card 2: Phone / Helpline */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-md hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#0356c5] flex items-center justify-center mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h3 className="text-base font-black text-slate-900">Helpline & Query Number</h3>
              <div className="mt-1 space-y-1">
                <a href="tel:+919455309600" className="block text-xs font-bold text-slate-800 hover:text-[#0356c5]">
                  +91 94553 09600 (Helpline & Query)
                </a>
                <span className="inline-block text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full mt-1">
                  24x7 Emergency Available
                </span>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between">
              <a href="tel:+919455309600" className="text-xs font-bold text-[#0356c5] hover:underline">
                Call Karein →
              </a>
              <button
                onClick={() => handleCopy('+919455309600', 'phone')}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {copiedText === 'phone' ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Card 3: WhatsApp Support */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-md hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                </svg>
              </div>
              <h3 className="text-base font-black text-slate-900">WhatsApp Order</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Apna pacha seedhe WhatsApp par bhejein aur discount ka labh uthayein.
              </p>
              <div className="mt-2 text-xs font-bold text-slate-800">
                +91 94553 09600
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 mt-3">
              <a
                href="https://wa.me/919455309600?text=Namaste%20Healthbuddy%2C%20mujhe%20medicine%20order%20karna%20hai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline"
              >
                <span>WhatsApp par bhejien</span>
                <span>→</span>
              </a>
            </div>
          </div>

          {/* Card 4: Store Timings */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-md hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-base font-black text-slate-900">Timing</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Timing - 10:30 morning to 9:30 evening<br />
                <span className="text-red-600 font-bold">Sunday closed</span>
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 mt-3">
              <span className="text-xs font-bold text-amber-600">
                Bachat Up to 80% Har Order Par
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MAIN CONTACT FORM & LOCATION GRID ================= */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Contact Form (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-lg">
            <div className="space-y-1">
              <span className="text-xs font-black text-[#0356c5] uppercase tracking-wider">
                Hamari Team Ko Message Bhejein
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Send Us a Message
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Kisi bhi sawal ya dawai ki inquiry ke liye neeche diya gaya form bharein. Hamari team turant aapse sampark karegi.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Aapka Naam (Full Name) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Ramesh Kumar"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0356c5] focus:border-transparent transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. +91 98765 43210"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0356c5] focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="e.g. ramesh@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0356c5] focus:border-transparent transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subject (Vishaay)
                  </label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0356c5] focus:border-transparent transition bg-white"
                  >
                    <option value="Medicine Inquiry">Medicine Inquiry (दवा की जानकारी)</option>
                    <option value="Prescription Order">Prescription Order (पर्चा आर्डर)</option>
                    <option value="Home Delivery Request">Home Delivery Request (होम डिलीवरी)</option>
                    <option value="Bachat Up to 80% Offer Query">Bachat Up to 80% Offer Query</option>
                    <option value="Other Feedback">Other Feedback / Other Inquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Aapka Sandesh (Message / Medicine List)
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Kripya apni dawa ka naam ya sawal yahan likhein..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0356c5] focus:border-transparent transition"
                ></textarea>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/60 flex items-start gap-2.5 text-xs text-amber-900">
                <IconPill className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Tip:</strong> Agar aapke paas doctor ka parcha hai, toh aap direct{' '}
                  <Link to="/upload-prescription" className="text-[#0356c5] font-bold underline">
                    Upload Prescription page
                  </Link>{' '}
                  par jakar photo upload kar sakte hain jahan aapko turant Bachat Up to 80% milega!
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0356c5] to-[#013f99] hover:from-[#0249ab] hover:to-[#01347d] text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Message Bhejein (Submit)</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </form>
          </div>

          {/* Right Column: Location Map & Highlights (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Map Preview Container */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Store Location</h3>
                  <p className="text-xs text-slate-500">Basti, Uttar Pradesh</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-600 text-[11px] font-bold inline-flex items-center gap-1">
                  <IconMapPin className="w-3.5 h-3.5" />
                  <span>Verified Store</span>
                </span>
              </div>

              {/* Styled Interactive/Embed Map Card */}
              <div className="relative w-full h-64 rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
                <iframe
                  title="Healthbuddy Basti Live Location"
                  src="https://maps.google.com/maps?q=QPVM%2BQP7+Health+Buddy+Ayushman+Medicals,+Hanuman+gadi,+Gandhi+Nagar,+Basti,+Uttar+Pradesh+272001&t=&z=17&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                ></iframe>
              </div>

              <a
                href="https://maps.app.goo.gl/vUvskKbaWEZyKX8bA?g_st=aw"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0356c5] border border-blue-200 text-xs font-black transition"
              >
                <IconMapPin className="w-4 h-4" />
                <span>Open Live Location in Google Maps</span>
                <span>↗</span>
              </a>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 shrink-0">Landmark:</span>
                  <span>Near Hanumangadhi, Jalkal Compound, Gandhi Nagar, Basti</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 shrink-0">DL No.:</span>
                  <span className="font-mono text-[11px]">RLF20UP2025006043, RLF21UP2025005997</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 shrink-0">GSTIN:</span>
                  <span className="font-mono text-[11px]">09DEFPB6606R4ZY</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 shrink-0">Delivery:</span>
                  <span>Fast doorstep delivery all across Basti city</span>
                </div>
              </div>
            </div>

            {/* Quick Consultation Banner */}
            <div className="bg-gradient-to-br from-blue-900 to-indigo-950 rounded-3xl p-6 text-white shadow-lg space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-400">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h4 className="text-lg font-black tracking-tight">Need Urgent Medicine in Basti?</h4>
              <p className="text-xs text-slate-200 leading-relaxed">
                Emergency dawaiyon ke liye der na karein. Seedhe hamare pharmacist se WhatsApp ya call par sampark karein aur ghar baithe dawaiyan payein.
              </p>
              <div className="pt-1 flex gap-2">
                <a
                  href="tel:+919455309600"
                  className="flex-1 text-center py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition"
                >
                  Call Store
                </a>
                <a
                  href="https://wa.me/919455309600"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}
      <section className="bg-white py-12 sm:py-16 border-t border-slate-200">
        <div className="max-w-[850px] mx-auto px-4 sm:px-6">
          <div className="text-center space-y-2 mb-8">
            <span className="text-xs font-black text-[#0356c5] uppercase tracking-wider">
              Aksar Puche Jaane Wale Sawal
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions (FAQ)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Healthbuddy Ayushman Medicals ke baare me jaruri jankariyan
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/90 overflow-hidden transition-all bg-slate-50/50 hover:bg-slate-50"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-bold text-sm text-slate-900 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="text-slate-400 text-lg transition-transform">
                    {activeFaq === idx ? '−' : '+'}
                  </span>
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in duration-200">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SUCCESS MODAL POPUP ================= */}
      {isSubmitted && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h3 className="text-xl font-black text-slate-900">
              Message Safaltapoorvak Bheja Gaya!
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Dhanyawad <strong>{formData.name}</strong> ji! Hamari Healthbuddy Basti team aapse jald hi diye gaye number{' '}
              <strong>{formData.phone}</strong> par sampark karegi.
            </p>

            <div className="pt-2">
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({
                    name: '',
                    phone: '',
                    email: '',
                    subject: 'Medicine Inquiry',
                    message: '',
                  });
                }}
                className="w-full py-2.5 bg-[#0356c5] hover:bg-[#0249ab] text-white font-extrabold rounded-xl shadow-md transition-all cursor-pointer text-xs sm:text-sm"
              >
                Theek Hai (Done)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

