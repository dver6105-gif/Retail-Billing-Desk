// src/app/page.tsx
'use client';
import { useState, useEffect, useRef } from 'react';
import { useBilling } from '@/context/BillingContext';
import { ShoppingCart, Barcode, Trash2, ShieldCheck, Zap, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BillingDesk() {
  const { products, cart, addToCart, updateQuantity, removeFromCart, clearCart, checkout } = useBilling();
  const [search, setSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search input on load & listen for global keyboard shortcuts
  useEffect(() => {
    searchInputRef.current?.focus();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F8') {
        e.preventDefault();
        handlePayment();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    addToCart(search);
    setSearch('');
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handlePayment = async () => {
    if (cart.length === 0 || isProcessing) return;
    setIsProcessing(true);

    // Simulate a secure Razorpay API order creation and response turnaround
    setTimeout(async () => {
      const success = await checkout();
      setIsProcessing(false);
      if (success) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        alert(`Invoice Settled Successfully!\nTotal Amount Processed via Simulated Razorpay Gateway: ₹${totalAmount.toFixed(2)}`);
        clearCart();
        searchInputRef.current?.focus();
      } else {
        alert('Checkout failed: Out of stock or inventory mismatch.');
      }
    }, 1200);
  };

  return (
    <main className="min-h-screen p-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left 2 Columns: Product Finder & Active Stock list */}
      <div className="lg:col-span-2 space-y-6">
        <header className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
              <Zap className="text-amber-500 fill-amber-500" size={24} /> Retail Billing Desk
            </h1>
            <p className="text-sm text-gray-500 mt-1">Press <kbd className="px-1.5 py-0.5 bg-gray-100 border rounded text-xs font-mono font-bold shadow-sm">F8</kbd> instantly anywhere to complete checkout.</p>
          </div>
          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <ShieldCheck size={14} /> Dev Mock DB Active
          </span>
        </header>

        {/* High-speed Input */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <form onSubmit={handleSearchSubmit} className="flex gap-3">
            <div className="relative flex-1">
              <Barcode className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Scan Barcode / Enter SKU (e.g., 1001) or Item Name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
              />
            </div>
            <button type="submit" className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow transition-colors">
              Add Item
            </button>
          </form>
        </div>

        {/* Inventory Overview Status */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">Live Warehouse Stock Monitor</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {products.map((p) => (
              <div key={p.id} onClick={() => addToCart(p.sku)} className="p-3 border rounded-lg hover:border-blue-300 cursor-pointer transition-all flex justify-between items-center bg-gray-50/50 hover:bg-white">
                <div>
                  <p className="font-semibold text-sm text-gray-800">{p.name}</p>
                  <p className="text-xs text-gray-400 font-mono">SKU: {p.sku} • ₹{p.price.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded font-bold ${p.stock <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'}`}>
                    {p.stock} left
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Invoice / Checkout Cart */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-md flex flex-col max-h-[85vh]">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-xl">
          <h2 className="font-bold flex items-center gap-2 text-gray-700">
            <ShoppingCart size={18} /> Active Invoice Cart
          </h2>
          <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
            {cart.reduce((s, i) => s + i.quantity, 0)} Items
          </span>
        </div>

        {/* Cart Item Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 p-6 space-y-2">
              <Barcode size={48} className="stroke-1 animate-pulse" />
              <p className="text-sm font-medium">No items scanned yet.</p>
              <p className="text-xs max-w-[200px]">Type 1001 or click a product panel to begin your sales run.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="flex justify-between items-start border-b pb-3 border-gray-100">
                <div className="flex-1 min-w-0 pr-2">
                  <h4 className="text-sm font-medium text-gray-900 truncate">{item.product.name}</h4>
                  <span className="text-xs text-gray-500 font-mono">₹{item.product.price.toFixed(2)} each</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.product.id, parseInt(e.target.value) || 1)}
                    className="w-12 text-center border rounded py-0.5 text-sm font-semibold"
                    min="1"
                    max={item.product.stock}
                  />
                  <button onClick={() => removeFromCart(item.product.id)} className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pricing Summary Block */}
        <div className="p-4 border-t bg-gray-50/70 space-y-4 rounded-b-xl">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Subtotal</span>
              <span>₹{(totalAmount * 0.82).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>CGST + SGST (18%)</span>
              <span>₹{(totalAmount * 0.18).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-900 pt-1.5 border-t border-dashed">
              <span>Total Billable</span>
              <span className="text-xl font-black text-blue-600">₹{totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={cart.length === 0 || isProcessing}
            className={`w-full py-3 rounded-xl font-bold tracking-wide transition-all shadow-md flex items-center justify-center gap-2 text-white ${
              cart.length === 0 
                ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99]'
            }`}
          >
            {isProcessing ? (
              <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>Verify & Complete Bill (F8)</>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}