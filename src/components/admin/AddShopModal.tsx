import React, { useState } from 'react';
import { X, Store, User, Phone, Mail, Lock, MapPin, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ShopService, type CreateShopInput } from '@/services/firebase/shop.service';
import type { Shop } from '@/types';

interface AddShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShopCreated: (shop: Shop) => void;
}

export const AddShopModal: React.FC<AddShopModalProps> = ({ isOpen, onClose, onShopCreated }) => {
  const [name, setName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('Dukaan@123');
  const [address, setAddress] = useState('');
  const [memoNotes, setMemoNotes] = useState('Thank you for visiting! Goods once sold can be exchanged within 7 days.');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || !ownerName.trim() || !ownerPhone.trim() || !ownerEmail.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const input: CreateShopInput = {
        name: name.trim(),
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPassword: ownerPassword.trim() || 'Dukaan@123',
        address: address.trim() || undefined,
        memoNotes: memoNotes.trim() || undefined,
      };

      const createdShop = await ShopService.createShop(input);
      onShopCreated(createdShop);
      onClose();
    } catch (err: any) {
      console.error('[AddShopModal] Error:', err);
      setErrorMessage(err.message || 'Failed to create shop.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg bg-[#121215] border border-white/[0.12] rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Register New Verified Shop</h3>
              <p className="text-[11px] text-zinc-400">Creates shop workspace & owner credentials</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Shop Name */}
          <div className="space-y-1">
            <label className="text-zinc-300 font-medium block">Shop / Business Name *</label>
            <div className="relative">
              <Store className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sharma Medical & General Store"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Owner Full Name */}
          <div className="space-y-1">
            <label className="text-zinc-300 font-medium block">Shop Owner Full Name *</label>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Ramesh Sharma"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Owner Mobile */}
            <div className="space-y-1">
              <label className="text-zinc-300 font-medium block">Owner Mobile Number *</label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 font-mono"
                />
              </div>
            </div>

            {/* Owner Email */}
            <div className="space-y-1">
              <label className="text-zinc-300 font-medium block">Owner Login Email *</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="sharma@medical.com"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                />
              </div>
            </div>
          </div>

          {/* Initial Password */}
          <div className="space-y-1">
            <label className="text-zinc-300 font-medium block">Initial Owner Password *</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={ownerPassword}
                onChange={(e) => setOwnerPassword(e.target.value)}
                placeholder="Dukaan@123"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 font-mono"
              />
            </div>
            <p className="text-[10px] text-zinc-500">
              Provide this initial password to the shop owner for their first sign in.
            </p>
          </div>

          {/* Shop Address */}
          <div className="space-y-1">
            <label className="text-zinc-300 font-medium block">Shop Address (Optional)</label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop 14, Main Market, Sector 4"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Memo Notes */}
          <div className="space-y-1">
            <label className="text-zinc-300 font-medium block">Cash Memo Footer Note (Optional)</label>
            <div className="relative">
              <FileText className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={memoNotes}
                onChange={(e) => setMemoNotes(e.target.value)}
                placeholder="Thank you for visiting!"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-medium transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-white text-black hover:bg-zinc-200 font-semibold transition-all disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmitting ? 'Creating Shop...' : 'Create & Verify Shop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
