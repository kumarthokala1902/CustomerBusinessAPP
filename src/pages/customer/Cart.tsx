import { useCartStore } from '../../stores/cartStore';
import { Button } from '../../components/ui/Button';
import { ChevronLeft, Trash2, Plus, Minus, Package, ShoppingBag } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function Cart() {
  const { items, removeItem, updateQuantity, total } = useCartStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pb-32">
       <header className="px-6 pt-10 pb-6 flex items-center justify-between bg-white border-b border-gray-100 sticky top-0 z-30">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-dark">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold">Your Cart</h1>
        <div className="w-10"></div>
      </header>

      <main className="p-6">
        {items.length > 0 ? (
          <div className="space-y-6">
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-[28px] border border-gray-100 flex gap-4">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0">
                     <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div className="flex items-start justify-between">
                       <h4 className="font-bold text-dark text-sm">{item.name}</h4>
                       <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="font-black text-primary">${item.price}</span>
                       <div className="flex items-center gap-3 bg-background rounded-xl p-1 border border-gray-100 font-sans">
                          <button 
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 disabled:opacity-30"
                          >
                             <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-black w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-primary"
                          >
                             <Plus className="w-4 h-4" />
                          </button>
                       </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-[32px] border border-gray-100 space-y-4">
               <div className="flex items-center justify-between text-gray-400 font-bold text-xs uppercase tracking-widest">
                  <span>Subtotal</span>
                  <span>${total().toFixed(2)}</span>
               </div>
               <div className="flex items-center justify-between text-gray-400 font-bold text-xs uppercase tracking-widest">
                  <span>Shipping</span>
                  <span className="text-emerald-500">FREE</span>
               </div>
               <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                  <span className="font-bold text-dark">Total</span>
                  <span className="text-2xl font-black text-primary">${total().toFixed(2)}</span>
               </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <ShoppingBag className="w-10 h-10 text-gray-300" />
             </div>
             <h3 className="text-xl font-bold text-dark">Your cart is empty</h3>
             <p className="text-gray-400 text-sm mt-1 mb-8">Looks like you haven't added anything yet.</p>
             <Link to="/shop">
                <Button className="rounded-2xl h-14 px-8">Start Shopping</Button>
             </Link>
          </div>
        )}
      </main>

      {items.length > 0 && (
         <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 z-50 shadow-2xl">
            <Button 
               onClick={() => alert('Order Placed! (Mock Checkout)')}
               className="w-full h-16 rounded-[24px] bg-dark text-white font-black text-lg transition-all active:scale-95"
            >
               Checkout • ${total().toFixed(2)}
            </Button>
         </div>
      )}
    </div>
  );
}
