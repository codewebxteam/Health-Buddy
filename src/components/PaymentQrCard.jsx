import React, { useMemo } from 'react';
import { generateQrMatrix, buildUpiPayload } from '../utils/qrCode';
import { IconAlertTriangle, IconQrCode } from './Icons';

export default function PaymentQrCard({
  amount,
  orderId,
  upiId = '',
  storeName = 'HealthBuddy Ayushman Medicals',
  customQrImage = '',
  compact = false,
}) {
  const numAmount = Number(amount) || 0;
  const cleanUpiId = String(upiId || '').trim();
  const upiUri = useMemo(
    () => buildUpiPayload({ upiId: cleanUpiId, storeName, amount: numAmount, orderId }),
    [cleanUpiId, storeName, numAmount, orderId]
  );

  const matrix = useMemo(() => {
    if (customQrImage || !upiUri) return null;
    try {
      return generateQrMatrix(upiUri);
    } catch {
      return null;
    }
  }, [upiUri, customQrImage]);

  const size = matrix ? matrix.length : 0;
  const qrSize = compact ? 156 : 210;

  return (
    <div className="bg-gradient-to-b from-blue-50/70 to-white rounded-2xl border-2 border-blue-200/80 p-4 text-center shadow-xs">
      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0356c5] text-[10px] font-black uppercase tracking-wider mb-2.5">
        <IconQrCode className="w-3.5 h-3.5" />
        <span>Scan & Pay UPI QR</span>
      </div>

      {/* QR Code Frame */}
      <div className="mx-auto bg-white p-3 rounded-2xl border border-slate-200 shadow-sm inline-flex items-center justify-center">
        {customQrImage ? (
          <img
            src={customQrImage}
            alt="Payment QR Code"
            style={{ width: qrSize, height: qrSize }}
            className="object-contain rounded-lg"
          />
        ) : matrix ? (
          <svg
            width={qrSize}
            height={qrSize}
            viewBox={`-4 -4 ${size + 8} ${size + 8}`}
            shapeRendering="crispEdges"
            role="img"
            aria-label={`UPI Payment QR Code for ₹${numAmount}`}
          >
            <rect x="-4" y="-4" width={size + 8} height={size + 8} fill="#ffffff" />
            {matrix.map((row, r) =>
              row.map((cell, c) =>
                cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#000000" /> : null
              )
            )}
          </svg>
        ) : (
          <div
            style={{ width: qrSize, height: qrSize }}
            className="flex flex-col items-center justify-center gap-1.5 px-3 text-center"
          >
            <IconAlertTriangle className="w-6 h-6 text-amber-500" />
            <p className="text-[11px] font-bold text-red-600 leading-snug">
              Valid UPI ID Set Nahi Hai
            </p>
            <p className="text-[10px] text-slate-500 leading-snug">
              Admin Panel → Settings me apna real UPI ID (e.g. name@ybl) ya QR photo save karein.
            </p>
          </div>
        )}
      </div>

      {/* Amount Banner Directly Below QR Code */}
      <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
        <div className="text-[11px] font-bold text-emerald-700">
          यहाँ पर इतना ही पेमेंट करना है (Payable Amount)
        </div>
        <div className="text-2xl sm:text-3xl font-black text-emerald-800 tracking-tight mt-0.5">
          ₹{numAmount.toLocaleString('en-IN')}
        </div>
        <div className="text-[10px] text-slate-600 font-semibold mt-1">
          UPI ID:{' '}
          <span className="font-mono font-bold text-slate-800 select-all">
            {cleanUpiId || 'Not Set'}
          </span>
          {orderId && (
            <>
              {' '}· Order: <span className="font-mono font-bold text-indigo-700">{orderId}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
