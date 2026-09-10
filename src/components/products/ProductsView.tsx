import React, { useState } from 'react';
import { Package, Search, Plus, X, Tag } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductsViewProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'shopId'>) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  onAddProduct,
}) => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [sku, setSku] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseFloat(price);
    if (!name.trim() || isNaN(p) || p <= 0) {
      alert('Please enter valid product name and price.');
      return;
    }

    onAddProduct({
      name: name.trim(),
      price: p,
      unit,
      sku: sku.trim() || undefined,
      purchasePrice: purchasePrice ? parseFloat(purchasePrice) : undefined,
    });

    setName('');
    setPrice('');
    setSku('');
    setPurchasePrice('');
    setShowAddModal(false);
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4 animate-fade-in pb-24 md:pb-6">
      <div className="flex items-center justify-between pb-1 border-b border-white/[0.08]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Package className="w-5 h-5 text-zinc-300" />
            <span>Products Catalog ({products.length})</span>
          </h2>
          <p className="text-xs text-zinc-400">Quick billing items & standard retail prices</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="glass-button-primary px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>+ Add Product</span>
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search products by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full glass-input rounded-xl pl-9 pr-4 py-2.5 text-xs text-white"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.length === 0 ? (
          <div className="col-span-full glass-card p-8 rounded-2xl text-center text-zinc-400 text-xs">
            No products found matching "{search}".
          </div>
        ) : (
          filtered.map((p) => (
            <div
              key={p.id}
              className="glass-card p-4 rounded-2xl flex items-center justify-between"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{p.name}</p>
                <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                  <span className="px-1.5 py-0.5 rounded bg-white/5 font-mono">
                    Per {p.unit}
                  </span>
                  {p.sku && <span className="font-mono text-zinc-500">#{p.sku}</span>}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-base font-bold font-mono text-white block">
                  {formatCurrency(p.price)}
                </span>
                {p.purchasePrice && (
                  <span className="text-[10px] text-zinc-500">
                    Cost: {formatCurrency(p.purchasePrice)}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-sm glass-card p-5 rounded-3xl space-y-4 animate-slide-up"
          >
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-white">Add Product to Catalog</h3>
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
                <label className="text-zinc-400 block mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Paracetamol 650mg"
                  className="w-full glass-input rounded-xl px-3 py-2 text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-zinc-400 block mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0.5"
                    step="0.5"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="30.00"
                    className="w-full glass-input rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Unit</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full glass-input rounded-xl px-3 py-2 text-white bg-[#18181B]"
                  >
                    <option value="pcs">pcs</option>
                    <option value="strip">strip</option>
                    <option value="box">box</option>
                    <option value="packet">packet</option>
                    <option value="kg">kg</option>
                    <option value="bottle">bottle</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-zinc-400 block mb-1">SKU / Code (Optional)</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. DOLO-650"
                    className="w-full glass-input rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Cost Price (Optional)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    placeholder="22.00"
                    className="w-full glass-input rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full glass-button-primary py-2.5 rounded-xl text-xs font-bold"
            >
              + Save Product
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
