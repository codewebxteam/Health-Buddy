import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PaymentQrCard from '../../components/PaymentQrCard';
import LogoutConfirmModal from '../../components/LogoutConfirmModal';
import {
  IconCash,
  IconCheckCircle,
  IconDocument,
  IconMapPin,
  IconPackage,
  IconPhone,
  IconPill,
  IconQrCode,
  IconTruck,
} from '../../components/Icons';
import {
  clearStaffSession,
  getPrescriptions,
  savePrescriptions,
  getStaffSession,
  getStoreSettings,
} from '../../utils/orderStaffStorage';

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [staff] = useState(() => getStaffSession());
  const [orders, setOrders] = useState(() => getPrescriptions());
  const [settings, setSettings] = useState(() => getStoreSettings());
  const [activeTab, setActiveTab] = useState('assigned'); // 'assigned' | 'completed'
  const [qrOrder, setQrOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(null); // 'Cash' | 'QR' | null
  const [paymentChecked, setPaymentChecked] = useState(false);
  const [previewRx, setPreviewRx] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    if (!staff?.staffId) {
      navigate('/staff/login');
    }
  }, [staff, navigate]);

  useEffect(() => {
    const syncData = () => {
      setOrders(getPrescriptions());
      setSettings(getStoreSettings());
    };
    window.addEventListener('storage', syncData);
    window.addEventListener('prescriptions_updated', syncData);
    window.addEventListener('prescription_submitted', syncData);
    window.addEventListener('settings_updated', syncData);
    return () => {
      window.removeEventListener('storage', syncData);
      window.removeEventListener('prescriptions_updated', syncData);
      window.removeEventListener('prescription_submitted', syncData);
      window.removeEventListener('settings_updated', syncData);
    };
  }, []);

  if (!staff?.staffId) return null;

  const myOrders = orders.filter(
    (o) => o.assignedStaffId && o.assignedStaffId.trim().toLowerCase() === staff.staffId.trim().toLowerCase()
  );

  const assignedOrders = myOrders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Delivered'
  );
  const completedOrders = myOrders.filter(
    (o) => o.status === 'Completed' || o.status === 'Delivered'
  );

  const displayedOrders = activeTab === 'assigned' ? assignedOrders : completedOrders;

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    clearStaffSession();
    setShowLogoutConfirm(false);
    navigate('/staff/login');
  };

  // Staff reaches customer and hands over medicine -> opens QR code modal & marks awaiting_payment
  const handleMedicineDeliveredOpenQr = (order) => {
    const updated = orders.map((o) =>
      o.id === order.id
        ? {
            ...o,
            deliveryStep: 'awaiting_payment',
          }
        : o
    );
    savePrescriptions(updated);
    setOrders(updated);
    setPaymentMethod(null);
    setPaymentChecked(false);
    setQrOrder({ ...order, deliveryStep: 'awaiting_payment' });
  };

  // Staff picks payment method & ticks payment received -> updates Admin Panel immediately
  const handleCompleteOrder = () => {
    if (!qrOrder || !paymentMethod || !paymentChecked) return;
    const completedAt = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const updated = orders.map((o) =>
      o.id === qrOrder.id
        ? {
            ...o,
            status: 'Completed',
            paymentStatus: 'Paid',
            paymentMethod,
            deliveryStep: 'completed',
            completedAt,
            completedBy: `${staff.name} (${staff.staffId})`,
          }
        : o
    );
    savePrescriptions(updated);
    setOrders(updated);
    setQrOrder(null);
    setPaymentMethod(null);
    setPaymentChecked(false);
  };

  const totalCollected = completedOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);

  return (
    <div className="min-h-screen bg-slate-100 font-sans pb-10">
      {/* ── Top Header ── */}
      <header className="bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#0f766e] text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center font-black text-lg">
              {staff.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black leading-none">{staff.name}</h1>
                <span className="text-[10px] font-mono font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                  {staff.staffId}
                </span>
              </div>
              <p className="text-[11px] text-emerald-100 font-medium mt-0.5">
                {staff.role || 'Delivery Staff'} · HealthBuddy Panel
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-red-500/80 border border-white/20 text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* ── Summary Stats ── */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="text-2xl font-black text-amber-600">{assignedOrders.length}</div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">Active Delivery</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="text-2xl font-black text-emerald-600">{completedOrders.length}</div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">Completed Orders</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="text-xl sm:text-2xl font-black text-[#0356c5]">₹{totalCollected.toLocaleString('en-IN')}</div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">Total Collected</div>
          </div>
        </div>

        {/* ── Filter Tabs ── */}
        <div className="bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs flex gap-2">
          <button
            onClick={() => setActiveTab('assigned')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'assigned'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <IconPackage className="w-4 h-4" />
              <span>Assigned Orders</span>
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'assigned' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'}`}>
              {assignedOrders.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'completed'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <IconCheckCircle className="w-4 h-4" />
              <span>Completed</span>
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'completed' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
              {completedOrders.length}
            </span>
          </button>
        </div>

        {/* ── Orders List ── */}
        {displayedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200/80 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              {activeTab === 'assigned' ? <IconTruck className="w-6 h-6" /> : <IconCheckCircle className="w-6 h-6" />}
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-800">
              {activeTab === 'assigned' ? 'कोई पेंडिंग ऑर्डर नहीं है' : 'अभी तक कोई ऑर्डर कंप्लीट नहीं हुआ है'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {activeTab === 'assigned'
                ? 'जब Admin आपको कोई नया ऑर्डर सेट करके भेजेंगे, वह यहाँ तुरंत दिखेगा।'
                : 'पेमेंट कन्फर्म होने के बाद कंप्लीट ऑर्डर यहाँ दिखेंगे।'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedOrders.map((order) => {
              const isCompleted = order.status === 'Completed' || order.status === 'Delivered';
              const isAwaitingPayment = order.deliveryStep === 'awaiting_payment';

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between"
                >
                  {/* Card Top Bar */}
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black text-[#0356c5] bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-lg">
                        {order.id}
                      </span>
                      <span className="text-[11px] text-slate-400 font-semibold">{order.date}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                        isCompleted
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                          : isAwaitingPayment
                          ? 'bg-purple-100 text-purple-700 border-purple-200'
                          : 'bg-amber-100 text-amber-700 border-amber-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isCompleted ? 'bg-emerald-500' : isAwaitingPayment ? 'bg-purple-500 animate-pulse' : 'bg-amber-500'
                        }`}
                      />
                      {isCompleted ? 'Completed & Paid' : isAwaitingPayment ? 'QR Open / Payment Due' : 'Assigned'}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-black text-slate-900">{order.patient}</h3>
                        <p className="text-xs text-slate-500 font-medium mt-0.5 inline-flex items-center gap-1">
                          <IconMapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          <span>{order.address}</span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] font-bold text-slate-400 uppercase">Payment</div>
                        <div className="text-lg font-black text-emerald-700">₹{Number(order.amount || 0).toLocaleString('en-IN')}</div>
                      </div>
                    </div>

                    {/* Medicines Note */}
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
                      <span className="font-bold text-slate-500">Medicines / Details: </span>
                      <span className="font-semibold">{order.medicines}</span>
                    </div>

                    {/* Quick Action Links: Call & View Rx */}
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`tel:${order.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0356c5] border border-blue-200 text-xs font-bold transition"
                      >
                        <IconPhone className="w-3.5 h-3.5" />
                        <span>Call: {order.phone}</span>
                      </a>
                      {(order.fileUrl || (Array.isArray(order.files) && order.files.length > 0)) && (
                        <button
                          type="button"
                          onClick={() => setPreviewRx(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                        >
                          <IconDocument className="w-3.5 h-3.5" />
                          <span>
                            View Parcha
                            {Array.isArray(order.files) && order.files.length > 1
                              ? ` (${order.files.length})`
                              : ''}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-100">
                    {!isCompleted ? (
                      <button
                        type="button"
                        onClick={() => handleMedicineDeliveredOpenQr(order)}
                        className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.99] text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <IconPill className="w-4 h-4" />
                        <span>
                          {isAwaitingPayment
                            ? `पेमेंट मेथड चुनें & कन्फर्म करें (₹${order.amount})`
                            : `मैंने दवाई दे दी → पेमेंट लें (₹${order.amount})`}
                        </span>
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-700 font-bold">
                        <span className="inline-flex items-center gap-1.5">
                          <span>✓ पेमेंट प्राप्त (Paid ₹{order.amount})</span>
                          {order.paymentMethod && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black border inline-flex items-center gap-1 ${
                                order.paymentMethod === 'Cash'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                  : 'bg-indigo-100 text-indigo-800 border-indigo-200'
                              }`}
                            >
                              {order.paymentMethod === 'Cash' ? (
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
                        </span>
                        {order.completedAt && <span className="text-[10px] text-slate-400">{order.completedAt}</span>}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ══════════ PAYMENT METHOD & QR CONFIRMATION MODAL ══════════ */}
      {qrOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">ग्राहक से पेमेंट लें</h3>
                <p className="text-xs text-slate-500">
                  {qrOrder.patient} · <span className="font-mono font-bold text-[#0356c5]">{qrOrder.id}</span>
                </p>
              </div>
              <button
                onClick={() => setQrOrder(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Step 1: Choose Payment Method */}
            <div>
              <p className="text-xs font-black text-slate-700 mb-2">
                पेमेंट किस माध्यम से करना है? (Choose Payment Method)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('Cash');
                    setPaymentChecked(false);
                  }}
                  className={`p-3 rounded-2xl border-2 text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                    paymentMethod === 'Cash'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm'
                      : 'border-slate-200 bg-slate-50/70 hover:border-emerald-300 text-slate-700'
                  }`}
                >
                  <IconCash className="w-6 h-6 text-emerald-600" />
                  <span className="text-xs sm:text-sm font-black">Cash Payment</span>
                  <span className="text-[10px] font-semibold opacity-75">नकद पेमेंट</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('QR');
                    setPaymentChecked(false);
                  }}
                  className={`p-3 rounded-2xl border-2 text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                    paymentMethod === 'QR'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                      : 'border-slate-200 bg-slate-50/70 hover:border-indigo-300 text-slate-700'
                  }`}
                >
                  <IconQrCode className="w-6 h-6 text-indigo-600" />
                  <span className="text-xs sm:text-sm font-black">QR Code (UPI)</span>
                  <span className="text-[10px] font-semibold opacity-75">स्कैन करके पेमेंट</span>
                </button>
              </div>
            </div>

            {/* Step 2A: If Cash Chosen -> Amount Box + Receive Checkbox */}
            {paymentMethod === 'Cash' && (
              <div className="space-y-3 animate-in fade-in zoom-in-95 duration-150">
                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 text-center">
                  <div className="text-xs font-bold text-emerald-700">
                    ग्राहक से नकद (Cash) प्राप्त करें
                  </div>
                  <div className="text-3xl font-black text-emerald-800 mt-1">
                    ₹{(Number(qrOrder.amount) || 0).toLocaleString('en-IN')}
                  </div>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={paymentChecked}
                    onChange={(e) => setPaymentChecked(e.target.checked)}
                    className="mt-0.5 w-5 h-5 accent-emerald-600 rounded cursor-pointer shrink-0"
                  />
                  <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                    हाँ, मुझे ग्राहक से{' '}
                    <span className="text-emerald-700 font-black">₹{qrOrder.amount} Cash</span>{' '}
                    प्राप्त हो गया है (Cash Received)
                  </span>
                </label>
              </div>
            )}

            {/* Step 2B: If QR Chosen -> Open QR Card + Confirmation Checkbox */}
            {paymentMethod === 'QR' && (
              <div className="space-y-3 animate-in fade-in zoom-in-95 duration-150">
                <PaymentQrCard
                  amount={qrOrder.amount}
                  orderId={qrOrder.id}
                  upiId={qrOrder.upiId || settings.upiId}
                  storeName={settings.storeName}
                  customQrImage={settings.customQrImage}
                />

                <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={paymentChecked}
                    onChange={(e) => setPaymentChecked(e.target.checked)}
                    className="mt-0.5 w-5 h-5 accent-emerald-600 rounded cursor-pointer shrink-0"
                  />
                  <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                    हाँ, ग्राहक ने QR पर{' '}
                    <span className="text-emerald-700 font-black">₹{qrOrder.amount}</span> का पूरा पेमेंट कर दिया है (Payment Confirmed)
                  </span>
                </label>
              </div>
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setQrOrder(null)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-xs sm:text-sm font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                बाद में (Close)
              </button>
              <button
                type="button"
                disabled={!paymentMethod || !paymentChecked}
                onClick={handleCompleteOrder}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-black rounded-xl shadow-md transition cursor-pointer"
              >
                ✓ Payment Confirmed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════ PRESCRIPTION PREVIEW MODAL ══════════ */}
      {previewRx && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="text-sm font-black text-slate-900">
                {previewRx.patient} — {previewRx.id}
              </div>
              <button
                onClick={() => setPreviewRx(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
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
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 text-[#0356c5] font-bold text-xs border border-blue-200"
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
        title="Staff Logout Confirm Karein"
        message="Kya aap sach me Staff Panel se logout karna chahte hain?"
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
      />
    </div>
  );
}
