import { useState } from 'react';
import { Search, ShoppingCart, Filter, ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import BottomNav from '../../components/layout/BottomNav';
import { useCartStore } from '../../stores/cartStore';
import { Link } from 'react-router-dom';

const MOCK_PRODUCTS = [
  { id: 'p1', name: 'Premium Face Oil', price: 24.99, category: 'Skincare', image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=300', brand: 'NaturePure' },
  { id: 'p2', name: 'Organic Shampoo', price: 18.50, category: 'Haircare', image: 'https://images.unsplash.com/photo-1585232351009-aa87416fca90?auto=format&fit=crop&q=80&w=300', brand: 'NaturePure' },
  { id: 'p3', name: 'Face Mask Set', price: 32.00, category: 'Skincare', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=300', brand: 'NaturePure' },
  { id: 'p4', name: 'Beard Grooming Kit', price: 45.00, category: 'Men', image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&q=80&w=300', brand: 'NaturePure' },
];

export default function Shop() {
  const { items } = useCartStore();
  const [activeCategory, setActiveCategory] = useState('All');

  return (
    <div className="min-h-screen bg-background pb-32">
      <header className="px-6 pt-10 pb-6 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-30">
        <div>
          <h1 className="text-2xl font-bold">Shop NearBiz</h1>
          <p className="text-gray-400 text-sm">Products from local businesses</p>
        </div>
        <Link to="/cart" className="relative w-12 h-12 bg-white rounded-2xl border border-gray-100 flex items-center justify-center shadow-sm">
          <ShoppingCart className="w-6 h-6 text-dark" />
          {items.length > 0 && (
            <span className="absolute -top-1 -right-1 w-6 h-6 bg-primary text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
              {items.length}
            </span>
          )}
        </Link>
      </header>

      <div className="p-6 space-y-8">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search products, brands..."
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl shadow-sm border-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
          {['All', 'Skincare', 'Haircare', 'Men', 'Wellness'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                activeCategory === cat ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-4">
          {MOCK_PRODUCTS.map((product) => (
            <Link 
              key={product.id}
              to={`/product/${product.id}`}
              className="bg-white rounded-[32px] p-4 border border-transparent hover:border-gray-100 transition-all group"
            >
              <div className="h-40 bg-gray-50 rounded-2xl overflow-hidden mb-4 relative">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <button className="absolute bottom-2 right-2 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center text-dark shadow-sm">
                   <Plus className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">{product.brand}</p>
              <h4 className="font-bold text-dark text-sm leading-tight mb-2 line-clamp-1">{product.name}</h4>
              <div className="flex items-center justify-between">
                <span className="font-black text-primary">${product.price}</span>
                <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold">-20%</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Promo Section */}
        <div className="bg-dark rounded-[40px] p-8 text-white relative overflow-hidden mt-8">
           <div className="max-w-[140px] relative z-10">
              <h3 className="text-xl font-bold mb-2">Free Delivery</h3>
              <p className="text-white/60 text-xs mb-6">On orders over $50 from local shops.</p>
              <Button size="sm" className="bg-white text-dark rounded-xl h-10 px-4 font-bold flex items-center gap-2">
                Order Now
                <ArrowRight className="w-4 h-4" />
              </Button>
           </div>
           {/* Decorative elements */}
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
           <div className="absolute bottom-0 right-8 w-24 h-24 bg-secondary/20 rounded-full blur-3xl translate-y-1/2"></div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function Plus(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}
