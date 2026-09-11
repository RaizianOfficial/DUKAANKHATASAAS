import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Share2,
  CheckCircle2,
  Store,
  CreditCard,
  QrCode,
} from 'lucide-react';
import QRCode from 'qrcode';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Bill, Shop } from '@/types';

interface CashMemoModalProps {
  bill: Bill | null;
  shop: Shop;
  onClose: () => void;
}

export const CashMemoModal: React.FC<CashMemoModalProps> = ({
  bill,
  shop,
  onClose,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!bill) return;
    const payload = `LEKHA:BILL:${shop.id}:${bill.id}:${bill.billNumber}:${bill.grandTotal}`;
    QRCode.toDataURL(payload, {
      width: 160,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
      .then(setQrDataUrl)
      .catch((err) => console.error('QR code error:', err));
  }, [bill, shop.id]);

  if (!bill) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    let msg = `*CASH MEMO - ${shop.name}*\n`;
    msg += `Bill No: ${bill.billNumber}\n`;
    msg += `Date: ${formatDate(bill.billDate)}\n`;
    msg += `Customer: ${bill.customerName}\n`;
    msg += `-----------------------------\n`;
    bill.items.forEach((item, idx) => {
      msg += `${idx + 1}. ${item.itemName} (${item.quantity} x ₹${item.unitPrice}) = ₹${item.totalPrice}\n`;
    });
    msg += `-----------------------------\n`;
    if (bill.discount > 0) msg += `Discount: ₹${bill.discount}\n`;
    msg += `*Total Amount: ₹${bill.grandTotal}*\n`;
    msg += `Status: ${bill.paymentStatus} (${bill.paymentMode})\n`;
    if (bill.creditAmount > 0) {
      msg += `*Udhaar Added to Khata: ₹${bill.creditAmount}*\n`;
    }
    if (shop.phone) msg += `Contact: ${shop.phone}\n`;

    const encoded = encodeURIComponent(msg);
    const url = bill.customerPhone
      ? `https://wa.me/91${bill.customerPhone.replace(/\D/g, '')}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="w-full max-w-md bg-bg-surface border border-border-subtle rounded-3xl p-5 shadow-2xl space-y-4 my-auto">
        {/* Modal Top Header (Hidden in Print) */}
        <div className="flex items-center justify-between pb-3 border-b border-border-subtle no-print">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500">
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Digital Cash Memo</h3>
              <p className="text-[11px] text-text-secondary font-mono">
                {bill.billNumber} • {bill.paymentStatus}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close cash memo modal"
            className="w-8 h-8 rounded-full bg-bg-elevated hover:bg-border-subtle flex items-center justify-center text-text-muted hover:text-text-primary transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Physical Receipt Sheet */}
        <div
          id="print-receipt-container"
          className="bg-white text-black p-4 sm:p-5 rounded-2xl border border-zinc-200 shadow-sm print-memo font-sans space-y-3"
        >
          {/* Shop Header */}
          <div className="text-center pb-2 border-b border-dashed border-zinc-300">
            <h2 className="font-extrabold text-base tracking-tight uppercase text-zinc-900">
              {shop.name}
            </h2>
            {shop.address && (
              <p className="text-[10px] text-zinc-600 leading-tight">{shop.address}</p>
            )}
            <p className="text-[10px] text-zinc-600 font-mono mt-0.5">
              Ph: {shop.phone} {shop.ownerName && `• ${shop.ownerName}`}
            </p>
          </div>

          {/* Bill Meta */}
          <div className="flex justify-between items-center text-[10px] text-zinc-700 py-1 border-b border-zinc-200">
            <div>
              <p className="font-mono font-bold text-zinc-900">{bill.billNumber}</p>
              <p>{formatDate(bill.billDate)}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-zinc-900">{bill.customerName}</p>
              <p className="font-mono">{bill.customerPhone || 'Counter Sale'}</p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-1 py-1 text-xs">
            <div className="flex justify-between font-bold text-[10px] border-b border-zinc-300 pb-1 text-zinc-500 uppercase">
              <span className="w-1/2">Item</span>
              <span className="w-1/4 text-center">Qty x Rate</span>
              <span className="w-1/4 text-right">Amt</span>
            </div>

            {bill.items.map((item, index) => (
              <div
                key={index}
                className="flex justify-between text-[11px] py-0.5 border-b border-zinc-100"
              >
                <span className="w-1/2 font-medium truncate text-zinc-800">
                  {item.itemName}
                </span>
                <span className="w-1/4 text-center text-zinc-600 font-mono">
                  {item.quantity} x {item.unitPrice}
                </span>
                <span className="w-1/4 text-right font-bold">
                  ₹{item.totalPrice}
                </span>
              </div>
            ))}
          </div>

          {/* Financial Totals */}
          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between text-zinc-700">
              <span>Subtotal:</span>
              <span>₹{bill.subtotal}</span>
            </div>
            {bill.discount > 0 && (
              <div className="flex justify-between text-zinc-700">
                <span>Discount:</span>
                <span>-₹{bill.discount}</span>
              </div>
            )}
            <div className="flex justify-between font-black text-sm pt-1 border-t border-zinc-800">
              <span>GRAND TOTAL:</span>
              <span>₹{bill.grandTotal}</span>
            </div>

            {bill.creditAmount > 0 && (
              <div className="flex justify-between text-[11px] font-bold text-zinc-900 pt-1">
                <span>Udhaar (Credit Added):</span>
                <span>₹{bill.creditAmount}</span>
              </div>
            )}
          </div>

          {/* Embedded Bill QR Code */}
          {qrDataUrl && (
            <div className="flex flex-col items-center justify-center pt-2.5 pb-1 border-t border-dashed border-zinc-300">
              <div className="p-1.5 bg-white rounded-xl border border-zinc-200 shadow-sm inline-block">
                <img
                  src={qrDataUrl}
                  alt={`QR Code for ${bill.billNumber}`}
                  className="w-20 h-20 object-contain"
                />
              </div>
              <p className="text-[8px] text-zinc-500 font-mono mt-1 tracking-wider uppercase">
                Scan with LEKHA App
              </p>
            </div>
          )}

          {/* Footer Note */}
          <div className="text-center pt-2 border-t border-dashed border-zinc-300 text-[9px] text-zinc-600 leading-tight">
            <p>{shop.memoNotes || 'Thank you for your visit!'}</p>
            <p className="mt-0.5 text-[8px] text-zinc-400">Powered by LEKHA</p>
          </div>
        </div>

        {/* Action Controls (Hidden in Print) */}
        <div className="grid grid-cols-2 gap-2 pt-2 no-print">
          <button
            onClick={handlePrint}
            className="glass-button-primary py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>

          <button
            onClick={handleShareWhatsApp}
            className="glass-button-secondary py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold"
          >
            <Share2 className="w-4 h-4 text-emerald-500" />
            <span>Share WhatsApp</span>
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2 rounded-xl bg-bg-elevated hover:bg-border-subtle text-xs text-text-secondary hover:text-text-primary transition-all no-print"
        >
          Done / Close Memo
        </button>
      </div>
    </div>
  );
};
