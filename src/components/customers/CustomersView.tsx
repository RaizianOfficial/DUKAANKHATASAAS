import React, { useState } from 'react';
import {
  Users,
  Search,
  UserPlus,
  Phone,
  MapPin,
  FileText,
  Receipt,
  BookOpen,
  X,
  Edit2,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Customer } from '@/types';

interface CustomersViewProps {
  customers: Customer[];
  getCustomerOutstanding: (id: string) => number;
  onAddCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'shopId'>) => Promise<Customer> | Customer;
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => void;
  onOpenCustomerKhata: (customerId: string) => void;
  onOpenCustomerBilling: (customerId: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  getCustomerOutstanding,
  onAddCustomer,
  onUpdateCustomer,
  onOpenCustomerKhata,
  onOpenCustomerBilling,
}) => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const openAdd = () => {
    setName('');
    setPhone('');
    setAddress('');
    setNotes('');
    setEditingCustomer(null);
    setShowAddModal(true);
  };

  const openEdit = (c: Customer) => {
    setName(c.name);
    setPhone(c.phone);
    setAddress(c.address || '');
    setNotes(c.notes || '');
    setEditingCustomer(c);
    setShowAddModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, {
        name: name.trim(),
        phone: phone.trim() || '9999999999',
        address: address.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    } else {
      await onAddCustomer({
        name: name.trim(),
        phone: phone.trim() || '9999999999',
        address: address.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    }
    setShowAddModal(false);
  };

  const filtered = customers
    .map((c) => ({
      ...c,
      outstanding: getCustomerOutstanding(c.id),
    }))
    .filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search)
    );

  return (
    <div className="space-y-4 animate-fade-in pb-24 md:pb-6">
      {/* Header & Add Button */}
      <div className="flex items-center justify-between pb-1 border-b border-white/[0.08]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-zinc-300" />
            <span>Customers ({customers.length})</span>
          </h2>
          <p className="text-xs text-zinc-400">Customer directory and profiles</p>
        </div>
        <button
          onClick={openAdd}
          className="glass-button-primary px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Customer</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search customers by name or mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full glass-input rounded-xl pl-9 pr-4 py-2.5 text-xs text-white"
        />
      </div>

      {/* Customers List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="glass-card p-8 rounded-2xl text-center text-zinc-400 text-xs">
            No customers found matching "{search}".
          </div>
        ) : (
          filtered.map((c) => (
            <div
              key={c.id}
              className="glass-card p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">{c.name}</h3>
                  <button
                    onClick={() => openEdit(c)}
                    className="text-zinc-500 hover:text-white p-1"
                    title="Edit Customer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-zinc-400 font-mono flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-zinc-500" />
                  <span>{c.phone}</span>
                </p>
                {c.address && (
                  <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-zinc-500" />
                    <span>{c.address}</span>
                  </p>
                )}
                {c.notes && (
                  <p className="text-[11px] text-zinc-400 italic">
                    Note: {c.notes}
                  </p>
                )}
              </div>

              {/* Actions & Outstanding */}
              <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/[0.06]">
                <div className="sm:text-right">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold block">
                    Outstanding (Baaki)
                  </span>
                  <span
                    className={`text-base font-bold font-mono ${
                      c.outstanding > 0 ? 'text-amber-300' : 'text-zinc-400'
                    }`}
                  >
                    {formatCurrency(c.outstanding)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenCustomerKhata(c.id)}
                    className="glass-button-secondary px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 font-medium"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Khata</span>
                  </button>
                  <button
                    onClick={() => onOpenCustomerBilling(c.id)}
                    className="glass-button-primary px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 font-bold"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Bill</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-sm glass-card p-5 rounded-3xl space-y-4 animate-slide-up"
          >
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-white">
                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Kumar"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white font-medium"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Address / Landmark (Optional)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Shop 2, Near Old Temple"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Weekly settlement"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full glass-button-primary py-2.5 rounded-xl text-xs font-bold"
            >
              {editingCustomer ? 'Save Changes' : '+ Add Customer'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
