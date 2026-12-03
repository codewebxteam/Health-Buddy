import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PaymentQrCard from '../../components/PaymentQrCard';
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
  const [paymentChecked, setPaymentChecked] = useState(false);
  const [previewRx, setPreviewRx] = useState(null);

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
    clearStaffSession();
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
    setPaymentChecked(false);
    setQrOrder({ ...order, deliveryStep: 'awaiting_payment' });
  };

  // Staff ticks payment received & completes order -> updates Admin Panel immediately
  const handleCompleteOrder = () => {
    if (!qrOrder || !paymentChecked) return;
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
            deliveryStep: 'completed',
            completedAt,
            completedBy: `${staff.name} (${staff.staffId})`,
          }
        : o
    );
    savePrescriptions(updated);
    setOrders(updated);
    setQrOrder(null);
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
            <span>📦 Assigned Orders</span>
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
            <span>✅ Completed</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'completed' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
              {completedOrders.length}
            </span>
          </button>
        </div>

        {/* ── Orders List ── */}
        {displayedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200/80 shadow-xs">
            <div className="text-3xl mb-2">{activeTab === 'assigned' ? '🛵' : '✅'}</div>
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
                        <p className="text-xs text-slate-500 font-medium mt-0.5">📍 {order.address}</p>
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
                        <span>📞 Call: {order.phone}</span>
                      </a>
                      {order.fileUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewRx(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                        >
                          <span>📄 View Parcha</span>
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
                        <span>💊</span>
                        <span>
                          {isAwaitingPayment
                            ? `QR Code खोलें & पेमेंट कन्फर्म करें (₹${order.amount})`
                            : `मैंने दवाई दे दी → पेमेंट QR खोलें (₹${order.amount})`}
                        </span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
                        <span>✓ पेमेंट प्राप्त व ऑर्डर पूर्ण (Paid ₹{order.amount})</span>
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

      {/* ══════════ QR CODE & PAYMENT CONFIRMATION MODAL ══════════ */}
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

            {/* Dynamic Payment QR with exact Amount below */}
            <PaymentQrCard
              amount={qrOrder.amount}
              orderId={qrOrder.id}
              upiId={qrOrder.upiId || settings.upiId}
              storeName={settings.storeName}
              customQrImage={settings.customQrImage}
            />

            {/* Payment Tick Checkbox */}
            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={paymentChecked}
                onChange={(e) => setPaymentChecked(e.target.checked)}
                className="mt-0.5 w-5 h-5 accent-emerald-600 rounded cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                हाँ, ग्राहक ने <span className="text-emerald-700 font-black">₹{qrOrder.amount}</span> का पूरा पेमेंट कर दिया है (Payment Received)
              </span>
            </label>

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
                disabled={!paymentChecked}
                onClick={handleCompleteOrder}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-black rounded-xl shadow-md transition cursor-pointer"
              >
                ✓ Order Complete Karein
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
            <div className="max-h-[70vh] overflow-auto rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2">
              <img src={previewRx.fileUrl} alt="Prescription" className="max-w-full h-auto rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
