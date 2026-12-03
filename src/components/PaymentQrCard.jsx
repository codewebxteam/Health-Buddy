import React, { useMemo } from 'react';
import { generateQrMatrix, buildUpiPayload } from '../utils/qrCode';

export default function PaymentQrCard({
  amount,
  orderId,
  upiId = '9455309600@ybl',
  storeName = 'HealthBuddy Ayushman Medicals',
  customQrImage = '',
  compact = false,
}) {
  const numAmount = Number(amount) || 0;
  const upiUri = useMemo(
    () => buildUpiPayload({ upiId, storeName, amount: numAmount, orderId }),
    [upiId, storeName, numAmount, orderId]
  );

  const matrix = useMemo(() => {
    if (customQrImage) return null;
    try {
      return generateQrMatrix(upiUri);
    } catch {
      return null;
    }
  }, [upiUri, customQrImage]);

  const size = matrix ? matrix.length : 0;
  const qrSize = compact ? 148 : 200;

  return (
    <div className="bg-gradient-to-b from-blue-50/70 to-white rounded-2xl border-2 border-blue-200/80 p-4 text-center shadow-xs">
      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0356c5] text-[10px] font-black uppercase tracking-wider mb-2.5">
        <span>📱</span>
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
            viewBox={`-2 -2 ${size + 4} ${size + 4}`}
            shapeRendering="crispEdges"
            aria-label={`UPI Payment QR Code for ₹${numAmount}`}
          >
            <rect x="-2" y="-2" width={size + 4} height={size + 4} fill="#ffffff" />
            {matrix.map((row, r) =>
              row.map((cell, c) =>
                cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null
              )
            )}
          </svg>
        ) : (
          <div style={{ width: qrSize, height: qrSize }} className="flex items-center justify-center text-xs text-slate-400">
            QR Unavailable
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
          UPI ID: <span className="font-mono font-bold text-slate-800 select-all">{upiId}</span>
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
