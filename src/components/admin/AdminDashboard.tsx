import React, { useState, useEffect } from 'react';
import {
  Store,
  Plus,
  Search,
  Filter,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  Users,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Phone,
  Mail,
  Calendar,
  Layers,
  User,
} from 'lucide-react';
import { ShopService } from '@/services/firebase/shop.service';
import { AddShopModal } from './AddShopModal';
import { ShopDetailModal } from './ShopDetailModal';
import { AdminProfileModal } from './AdminProfileModal';
import { useAuth } from '@/context/AuthContext';
import type { Shop, ShopStatus } from '@/types';

export const AdminDashboard: React.FC = () => {
  const { userProfile, logout } = useAuth();
  const [shops, setShops] = useState<Shop[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'DISABLED'>('ALL');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = ShopService.subscribeShops((allShops) => {
      setShops(allShops);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Metrics
  const totalShops = shops.length;
  const activeShops = shops.filter((s) => s.status === 'ACTIVE').length;
  const disabledShops = shops.filter((s) => s.status === 'DISABLED').length;

  // Filtered Shops
  const filteredShops = shops.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.phone.includes(searchQuery) ||
      (s.ownerEmail && s.ownerEmail.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'ALL' || s.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChanged = (updated: Shop) => {
    setShops((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (selectedShop?.id === updated.id) {
      setSelectedShop(updated);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col selection:bg-white/20">
      {/* Top Platform Bar */}
      <header className="sticky top-0 z-30 w-full glass-nav border-b border-white/[0.08] px-4 py-3 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white shrink-0 shadow-lg shadow-white/5">
              <Layers className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  DukaanKhata Admin
                </h1>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-zinc-300 font-bold">
                  RAIZIAN Platform
                </span>
              </div>
              <p className="text-xs text-zinc-400">Tenant Management & Shop Provisioning • Powered by RAIZIAN</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Interactive Admin Profile Pill */}
            <button
              onClick={() => setIsProfileModalOpen(true)}
              title="Click to view & edit Admin Profile"
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 hover:border-white/20 text-left transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-500/20 to-blue-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-xs uppercase shadow-inner group-hover:scale-105 transition-transform">
                {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="hidden sm:block text-left max-w-[170px] lg:max-w-[220px]">
                <p className="text-xs font-semibold text-white group-hover:text-purple-300 transition-colors truncate">
                  {userProfile?.name || userProfile?.email}
                </p>
                <p className="text-[10px] text-zinc-400 font-mono truncate">
                  {userProfile?.bio || 'Platform Admin • Edit Bio'}
                </p>
              </div>
            </button>

            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Metric Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card p-5 rounded-2xl border border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between text-zinc-400 text-xs">
              <span>Total Registered Shops</span>
              <Store className="w-4 h-4 text-zinc-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{totalShops}</p>
            <p className="text-[11px] text-zinc-500">Platform tenants created</p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between text-emerald-400/80 text-xs">
              <span>Active & Verified</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-emerald-400 tracking-tight">{activeShops}</p>
            <p className="text-[11px] text-zinc-500">Operating shops</p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between text-red-400/80 text-xs">
              <span>Deactivated / Suspended</span>
              <ShieldAlert className="w-4 h-4 text-red-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-red-400 tracking-tight">{disabledShops}</p>
            <p className="text-[11px] text-zinc-500">Locked tenants</p>
          </div>
        </div>

        {/* Action & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shops, owners, or mobile numbers..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-500 text-xs focus:outline-none focus:border-white/30"
            />
          </div>

          {/* Filter Pills & Add Button */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === 'ALL'
                    ? 'bg-white text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                All ({totalShops})
              </button>
              <button
                onClick={() => setStatusFilter('ACTIVE')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === 'ACTIVE'
                    ? 'bg-white text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Active ({activeShops})
              </button>
              <button
                onClick={() => setStatusFilter('DISABLED')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === 'DISABLED'
                    ? 'bg-white text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Disabled ({disabledShops})
              </button>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="py-2.5 px-4 rounded-xl bg-white text-black hover:bg-zinc-200 font-semibold text-xs tracking-tight transition-all flex items-center gap-1.5 shadow-lg shadow-white/10 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Shop</span>
            </button>
          </div>
        </div>

        {/* Shops List */}
        {isLoading ? (
          <div className="p-12 text-center text-zinc-500 text-xs">Loading registered shops...</div>
        ) : filteredShops.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center space-y-3 border border-white/[0.08]">
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-500 mx-auto">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-white">No Shops Found</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              {searchQuery
                ? 'No shops match your search criteria.'
                : 'No verified shops registered yet. Click "+ Add Shop" to provision your first client.'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add First Shop</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Desktop Table View */}
            <div className="hidden md:block glass-card rounded-2xl border border-white/[0.08] overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.02] text-zinc-400 uppercase tracking-wider text-[10px]">
                    <th className="p-4">Shop & Details</th>
                    <th className="p-4">Owner & Contact</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Registered Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {filteredShops.map((s) => (
                    <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-white shrink-0">
                            <Store className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-white">{s.name}</p>
                            <p className="text-[11px] text-zinc-400 truncate max-w-xs">{s.address || 'No address'}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div>
                          <p className="text-white font-medium">{s.ownerName}</p>
                          <p className="text-zinc-400 font-mono text-[11px]">{s.phone}</p>
                          <p className="text-zinc-500 text-[10px] truncate max-w-xs">{s.ownerEmail}</p>
                        </div>
                      </td>

                      <td className="p-4">
                        {s.status === 'ACTIVE' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium">
                            <ShieldCheck className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-300 text-[11px] font-medium">
                            <ShieldAlert className="w-3.5 h-3.5" /> Disabled
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-zinc-400 font-mono text-[11px]">
                        {new Date(s.createdAt).toLocaleDateString('en-IN')}
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedShop(s)}
                          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold transition-all text-xs"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {filteredShops.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedShop(s)}
                  className="glass-card p-4 rounded-2xl border border-white/[0.08] space-y-3 active:scale-[0.99] transition-transform"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-white shrink-0">
                        <Store className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white text-sm">{s.name}</h4>
                        <p className="text-[11px] text-zinc-400">{s.ownerName}</p>
                      </div>
                    </div>
                    {s.status === 'ACTIVE' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[10px] font-medium">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-300 text-[10px] font-medium">
                        Disabled
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-zinc-400 space-y-1 pt-1 border-t border-white/[0.04]">
                    <p className="flex items-center gap-2">
                      <Phone className="w-3 h-3 text-zinc-500" />
                      <span className="font-mono">{s.phone}</span>
                    </p>
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="w-3 h-3 text-zinc-500 shrink-0" />
                      <span className="truncate">{s.ownerEmail}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-500">
                    <span>Registered {new Date(s.createdAt).toLocaleDateString('en-IN')}</span>
                    <span className="text-white font-semibold flex items-center gap-1">
                      Manage →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Platform Footer */}
        <div className="mt-12 py-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} <strong className="text-zinc-400 font-semibold">RAIZIAN Technologies</strong> • Multi-Tenant SaaS Engine</p>
          <p className="font-mono text-[11px] text-zinc-600">DukaanKhata v2.4.0 • Zero-Trust Cloud Architecture</p>
        </div>
      </main>

      {/* Add Shop Modal */}
      <AddShopModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onShopCreated={(newShop) => {
          setShops((prev) => [newShop, ...prev]);
        }}
      />

      {/* Shop Detail Modal */}
      <ShopDetailModal
        shop={selectedShop}
        isOpen={Boolean(selectedShop)}
        onClose={() => setSelectedShop(null)}
        onStatusChanged={handleStatusChanged}
      />

      {/* Admin Profile & Password Modal */}
      <AdminProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
};
