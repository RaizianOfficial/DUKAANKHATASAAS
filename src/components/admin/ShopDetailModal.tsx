import React, { useState } from 'react';
import {
  X,
  Store,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  Power,
  FileText,
} from 'lucide-react';
import { ShopService } from '@/services/firebase/shop.service';
import type { Shop } from '@/types';

interface ShopDetailModalProps {
  shop: Shop | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChanged: (updatedShop: Shop) => void;
}

export const ShopDetailModal: React.FC<ShopDetailModalProps> = ({
  shop,
  isOpen,
  onClose,
  onStatusChanged,
}) => {
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen || !shop) return null;

  const handleToggleStatus = async () => {
    const nextStatus = shop.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    const confirmPrompt =
      nextStatus === 'DISABLED'
        ? `Are you sure you want to DEACTIVATE "${shop.name}"? The shop owner will be blocked from accessing business records.`
        : `Are you sure you want to REACTIVATE "${shop.name}"?`;

    if (!window.confirm(confirmPrompt)) return;

    setIsUpdating(true);
    try {
      await ShopService.setShopStatus(shop.id, nextStatus, shop.ownerUid);
      const updated: Shop = { ...shop, status: nextStatus, updatedAt: new Date().toISOString() };
      onStatusChanged(updated);
    } catch (err: any) {
      alert(`Failed to update status: ${err.message || 'Unknown error'}`);
    } finally {
      setIsUpdating(false);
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
              <h3 className="text-base font-bold text-white tracking-tight">{shop.name}</h3>
              <p className="text-[11px] text-zinc-400 font-mono">ID: {shop.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Badge */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
          <div className="flex items-center gap-2">
            {shop.status === 'ACTIVE' ? (
              <>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <span className="text-xs font-bold text-emerald-400">ACTIVE & VERIFIED</span>
                  <p className="text-[10px] text-zinc-400">Shopkeeper has full authorized access</p>
                </div>
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5 text-red-400" />
                <div>
                  <span className="text-xs font-bold text-red-400">DISABLED / SUSPENDED</span>
                  <p className="text-[10px] text-zinc-400">Access to shop records is blocked</p>
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleToggleStatus}
            disabled={isUpdating}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              shop.status === 'ACTIVE'
                ? 'bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30'
                : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{shop.status === 'ACTIVE' ? 'Disable Shop' : 'Activate Shop'}</span>
          </button>
        </div>

        {/* Shop Metadata Grid */}
        <div className="space-y-3 text-xs">
          {/* Owner details */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2.5">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Owner Credentials & Contact
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-zinc-300">
                <User className="w-3.5 h-3.5 text-zinc-500" />
                <span>{shop.ownerName}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300 font-mono">
                <Phone className="w-3.5 h-3.5 text-zinc-500" />
                <span>{shop.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300 sm:col-span-2 truncate">
                <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">{shop.ownerEmail || 'N/A'}</span>
              </div>
              <div className="text-[10px] text-zinc-500 sm:col-span-2 font-mono truncate">
                UID: {shop.ownerUid || 'N/A'}
              </div>
            </div>
          </div>

          {/* Shop information */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2.5">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Shop Details
            </h4>
            <div className="space-y-2 text-zinc-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                <span>{shop.address || 'No physical address provided'}</span>
              </div>
              <div className="flex items-start gap-2">
                <FileText className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                <span className="italic text-zinc-400">{shop.memoNotes || 'No memo notes'}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-400 text-[11px] pt-1">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                <span>Registered on {new Date(shop.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-white/[0.08]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
