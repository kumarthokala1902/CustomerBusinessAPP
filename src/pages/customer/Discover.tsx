import { useState, useMemo } from 'react';
import { Search, MapPin, Star, SlidersHorizontal, ChevronRight, X, DollarSign, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBusinesses } from '../../hooks/useBusinesses';
import BottomNav from '../../components/layout/BottomNav';
import { motion, AnimatePresence } from 'motion/react';

interface FilterState {
  minRating: number | null;
  priceRange: number[] | null;
  services: string[];
}

export default function Discover() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    minRating: null,
    priceRange: null,
    services: [],
  });

  const { data: businesses, isLoading } = useBusinesses();

  const categories = ['All', 'Salon', 'Gym', 'Clinic', 'Studio', 'Food', 'Retail'];
  
  // Example common services that could be filtered
  const commonServices = ['Massage', 'Haircut', 'Yoga', 'Personal Training', 'Consultation'];

  const filteredBusinesses = useMemo(() => {
    if (!businesses) return [];
    
    return businesses.filter(b => {
      const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           b.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeCategory === 'All' || b.category.toLowerCase() === activeCategory.toLowerCase();
      
      const matchesRating = filters.minRating === null || (b.rating || 0) >= filters.minRating;
      
      const matchesPrice = filters.priceRange === null || filters.priceRange.includes(b.price_range || 1);
      
      // For specific services, in a real app we'd need to fetch services or have a 'service_tags' field on Business.
      // For now, let's assume we matches if the service name is in business description or category if it's broad.
      // Better: we just filter if any of the selected services match the business metadata.
      const matchesServices = filters.services.length === 0 || 
                             filters.services.some(s => 
                               b.description.toLowerCase().includes(s.toLowerCase()) || 
                               b.name.toLowerCase().includes(s.toLowerCase())
                             );
      
      return matchesSearch && matchesCategory && matchesRating && matchesPrice && matchesServices;
    });
  }, [businesses, searchQuery, activeCategory, filters]);

  const togglePriceRange = (range: number) => {
    setFilters(prev => {
      const newRange = prev.priceRange ? [...prev.priceRange] : [];
      if (newRange.includes(range)) {
        const filtered = newRange.filter(r => r !== range);
        return { ...prev, priceRange: filtered.length ? filtered : null };
      }
      return { ...prev, priceRange: [...newRange, range] };
    });
  };

  const toggleService = (service: string) => {
    setFilters(prev => {
      if (prev.services.includes(service)) {
        return { ...prev, services: prev.services.filter(s => s !== service) };
      }
      return { ...prev, services: [...prev.services, service] };
    });
  };

  const clearFilters = () => {
    setFilters({
      minRating: null,
      priceRange: null,
      services: [],
    });
    setSearchQuery('');
    setActiveCategory('All');
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header & Search */}
      <div className="bg-white px-6 pt-12 pb-8 rounded-b-[40px] shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <h1 className="text-2xl font-black text-dark mb-6">Explore Local</h1>
        
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search business or service..."
              className="w-full pl-12 pr-10 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 transition-all font-medium text-dark"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button 
            onClick={() => setIsFilterOpen(true)}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all ${
              isFilterOpen || filters.minRating || filters.priceRange || filters.services.length 
              ? 'bg-primary text-white' 
              : 'bg-dark text-white'
            }`}
          >
            <SlidersHorizontal className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Filter Modal Overlay */}
      <AnimatePresence>
        {isFilterOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 bg-white rounded-t-[40px] z-50 p-8 max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-dark">Filters</h2>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-dark"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Rating Filter */}
              <div className="mb-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Minimum Rating</h3>
                <div className="flex gap-2">
                  {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setFilters(prev => ({ ...prev, minRating: prev.minRating === rating ? null : rating }))}
                      className={`flex-1 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-1 transition-all ${
                        filters.minRating === rating 
                          ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' 
                          : 'bg-gray-50 text-gray-400 border border-transparent'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${filters.minRating === rating ? 'fill-white' : ''}`} />
                      {rating}+
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="mb-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Price Range</h3>
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((range) => (
                    <button
                      key={range}
                      onClick={() => togglePriceRange(range)}
                      className={`flex-1 py-3 rounded-2xl font-bold flex items-center justify-center transition-all ${
                        filters.priceRange?.includes(range)
                          ? 'bg-dark text-white shadow-lg shadow-dark/20' 
                          : 'bg-gray-50 text-gray-400 border border-transparent'
                      }`}
                    >
                      {Array(range).fill(0).map((_, i) => (
                        <DollarSign key={i} className="w-3 h-3 -mx-[1px]" />
                      ))}
                    </button>
                  ))}
                </div>
              </div>

              {/* Services Filter */}
              <div className="mb-10">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Specific Services</h3>
                <div className="flex flex-wrap gap-2">
                  {commonServices.map((service) => (
                    <button
                      key={service}
                      onClick={() => toggleService(service)}
                      className={`px-5 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all ${
                        filters.services.includes(service)
                          ? 'bg-primary/10 text-primary border-2 border-primary' 
                          : 'bg-gray-50 text-gray-500 border-2 border-transparent'
                      }`}
                    >
                      {filters.services.includes(service) && <Check className="w-4 h-4" />}
                      {service}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={clearFilters}
                  className="flex-1 py-4 font-black text-gray-400 uppercase tracking-widest text-sm hover:text-dark transition-colors"
                >
                  Clear All
                </button>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="flex-[2] bg-primary text-white py-5 rounded-[24px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-transform"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="p-6">
        {/* Categories Horizontal Scroll */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                activeCategory === cat 
                  ? 'bg-primary text-white shadow-md shadow-primary/20 translate-y-[-2px]' 
                  : 'bg-white text-gray-400 border border-gray-100 hover:border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results Info */}
        <div className="mt-8 mb-6 flex items-center justify-between">
           <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">
             {filteredBusinesses.length} Businesses Found
           </p>
           <button className="text-primary text-xs font-bold uppercase tracking-widest flex items-center gap-1">
             Show Map <ChevronRight className="w-3 h-3" />
           </button>
        </div>

        {/* Business List */}
        <div className="space-y-4">
          {isLoading ? (
            Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-32 bg-gray-100 rounded-[24px] animate-pulse" />
            ))
          ) : filteredBusinesses.length > 0 ? (
            <AnimatePresence mode="popLayout">
              {filteredBusinesses.map((business) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={business.id}
                >
                  <Link 
                    to={`/business/${business.id}`}
                    className="flex gap-4 p-3 bg-white rounded-[24px] border border-gray-50 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow active:scale-[0.98] transition-transform"
                  >
                    <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-50">
                      <img 
                        src={business.logo_url || business.cover_url} 
                        className="w-full h-full object-cover" 
                        alt={business.name} 
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-dark text-base leading-tight">{business.name}</h3>
                          <div className="flex items-center gap-1 text-amber-500">
                             <Star className="w-3 h-3 fill-amber-500" />
                             <span className="text-[10px] font-black italic">4.9</span>
                          </div>
                        </div>
                        <p className="text-gray-400 text-xs font-medium mt-1 uppercase tracking-wider">{business.category}</p>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1 text-gray-400 text-[10px] font-bold">
                          <MapPin className="w-3 h-3 text-primary" />
                          <span>0.8 KM AWAY</span>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                           <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Search className="w-10 h-10 text-gray-200" />
              </div>
              <h3 className="text-xl font-bold text-dark">No businesses found</h3>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
              <button 
                onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
                className="mt-6 text-primary font-bold text-sm underline underline-offset-4"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
