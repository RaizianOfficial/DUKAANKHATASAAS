import React from 'react';
import {
  X,
  Printer,
  Share2,
  Download,
  CheckCircle2,
  Store,
  CreditCard,
} from 'lucide-react';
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
      <div className="w-full max-w-md bg-[#121215] border border-white/[0.12] rounded-3xl p-5 shadow-2xl space-y-4 my-auto">
        {/* Modal Top Header (Hidden in Print) */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] no-print">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Digital Cash Memo Generated</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable 80mm Cash Memo Card */}
        <div className="print-memo bg-white text-black p-5 rounded-2xl shadow-inner text-xs font-mono space-y-3 border border-zinc-300">
          {/* Shop Header */}
          <div className="text-center pb-2 border-b border-dashed border-zinc-400 space-y-0.5">
            <h2 className="text-sm font-black uppercase tracking-tight">
              {shop.name}
            </h2>
            {shop.address && <p className="text-[10px] text-zinc-600">{shop.address}</p>}
            <p className="text-[11px] font-bold">Ph: {shop.phone}</p>
          </div>

          {/* Memo Metadata */}
          <div className="flex justify-between items-start text-[11px] pb-2 border-b border-zinc-200">
            <div>
              <p className="font-bold">Bill #: {bill.billNumber}</p>
              <p className="text-zinc-600">Cust: {bill.customerName}</p>
              {bill.customerPhone && (
                <p className="text-zinc-600">Mobile: {bill.customerPhone}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-zinc-600">{formatDate(bill.billDate)}</p>
              <span
                className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded mt-1 border ${
                  bill.paymentStatus === 'PAID'
                    ? 'bg-zinc-100 text-black border-zinc-400'
                    : 'bg-zinc-800 text-white border-zinc-800'
                }`}
              >
                {bill.paymentStatus} ({bill.paymentMode})
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="space-y-1.5 pb-2 border-b border-dashed border-zinc-400 text-[11px]">
            <div className="flex justify-between font-bold text-zinc-600 pb-1 border-b border-zinc-200">
              <span className="w-1/2">Item</span>
              <span className="w-1/4 text-center">Qty x Rate</span>
              <span className="w-1/4 text-right">Amount</span>
            </div>
            {bill.items.map((item, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="w-1/2 truncate font-medium">{item.itemName}</span>
                <span className="w-1/4 text-center text-zinc-600">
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

          {/* Footer Note */}
          <div className="text-center pt-2 border-t border-dashed border-zinc-300 text-[9px] text-zinc-600 leading-tight">
            <p>{shop.memoNotes || 'Thank you for your visit!'}</p>
            <p className="mt-0.5 text-[8px] text-zinc-400">Powered by DukaanKhata</p>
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
            <Share2 className="w-4 h-4 text-emerald-400" />
            <span>Share WhatsApp</span>
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs text-zinc-400 hover:text-white transition-all no-print"
        >
          Done / Close Memo
        </button>
      </div>
    </div>
  );
};
