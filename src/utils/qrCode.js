import QRCode from 'qrcode';

/**
 * Generates a standard ISO-18004 QR Code matrix using the `qrcode` library.
 */
export function generateQrMatrix(text) {
  if (!text) return null;
  const qr = QRCode.create(String(text), { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const matrix = [];

  for (let r = 0; r < size; r += 1) {
    const row = [];
    for (let c = 0; c < size; c += 1) {
      row.push(data[r * size + c] ? 1 : 0);
    }
    matrix.push(row);
  }
  return matrix;
}

/**
 * Checks whether a UPI ID looks valid (e.g. name@bank or phone@ybl).
 */
export function isValidUpiId(upiId) {
  const cleaned = String(upiId || '').trim().replace(/\s+/g, '');
  return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(cleaned);
}

/**
 * Builds an NPCI-compliant UPI payment URI keeping raw `@` in `pa=`.
 * Returns '' if no valid UPI ID is provided so invalid QRs are never generated.
 */
export function buildUpiPayload({ upiId, storeName, amount, orderId }) {
  const cleanUpi = String(upiId || '').trim().replace(/\s+/g, '');
  if (!isValidUpiId(cleanUpi)) return '';

  const pn = encodeURIComponent((storeName || 'HealthBuddy Ayushman Medicals').trim());
  const am = Number(amount) > 0 ? Number(amount).toFixed(2) : '';
  const tn = encodeURIComponent(`Order ${orderId || ''}`.trim());
  return `upi://pay?pa=${cleanUpi}&pn=${pn}${am ? `&am=${am}` : ''}&cu=INR&tn=${tn}`;
}
