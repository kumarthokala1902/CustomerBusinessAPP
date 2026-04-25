import React, { useState, useEffect } from 'react';
import { db, auth, storage } from '../../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { 
  Package, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Image as ImageIcon,
  CheckCircle2,
  X,
  ChevronLeft,
  AlertCircle
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';

export default function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    stock: '',
    category: '',
    image: null as File | null
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    // Fetch business status
    const bizRef = doc(db, 'businesses', auth.currentUser.uid);
    const unsubBiz = onSnapshot(bizRef, (doc) => {
      if (doc.exists()) setBusiness(doc.data());
    });

    const q = query(
      collection(db, `businesses/${auth.currentUser.uid}/products`)
    );

    const unsubProducts = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubBiz();
      unsubProducts();
    };
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || business?.status !== 'active') return;

    setIsUploading(true);
    try {
      let imageUrl = '';
      if (formData.image) {
        const imageRef = ref(storage, `products/${auth.currentUser.uid}/${Date.now()}`);
        await uploadBytes(imageRef, formData.image);
        imageUrl = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, `businesses/${auth.currentUser.uid}/products`), {
        name: formData.name,
        price: parseFloat(formData.price),
        description: formData.description,
        stock: parseInt(formData.stock),
        category: formData.category,
        image_url: imageUrl,
        status: 'active',
        created_at: Timestamp.now()
      });

      setIsModalOpen(false);
      setFormData({ name: '', price: '', description: '', stock: '', category: '', image: null });
    } catch (err) {
      console.error(err);
      alert('Failed to add product');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await deleteDoc(doc(db, `businesses/${auth.currentUser.uid}/products`, id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="w-8 h-8 border-4 border-dark border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-background pb-32">
       <header className="px-6 pt-10 pb-6 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-30">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-dark">
             <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold">Manage Products</h1>
          <div className="w-10"></div>
       </header>

       <main className="p-6">
          {business?.status !== 'active' && (
             <div className="mb-8 p-6 bg-amber-50 rounded-[32px] border border-amber-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-amber-500 shadow-sm">
                   <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                   <p className="font-bold text-amber-900">Account Pending Approval</p>
                   <p className="text-amber-700/70 text-sm">You can view but not add products until approved.</p>
                </div>
             </div>
          )}

          <div className="flex items-center justify-between mb-8">
             <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search items..." className="w-full bg-white border-none rounded-2xl py-3 pl-10 pr-4 shadow-sm text-sm" />
             </div>
             <Button 
               disabled={business?.status !== 'active'}
               onClick={() => setIsModalOpen(true)} 
               className="rounded-2xl h-12 px-6 flex items-center gap-2"
             >
                <Plus className="w-5 h-5" />
                Add New
             </Button>
          </div>

          <div className="grid grid-cols-1 gap-4">
             {products.map(product => (
               <div key={product.id} className="bg-white p-4 rounded-[28px] border border-gray-100 flex gap-4 group">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0">
                     <img src={product.image_url} className="w-full h-full object-cover" alt={product.name} />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-1">
                     <div className="flex items-start justify-between">
                        <div>
                           <h4 className="font-bold text-dark">{product.name}</h4>
                           <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{product.category}</p>
                        </div>
                        <div className="flex gap-2">
                           <button className="p-2 text-gray-300 hover:text-primary transition-colors"><Edit3 className="w-4 h-4"/></button>
                           <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4"/></button>
                        </div>
                     </div>
                     <div className="flex items-center justify-between">
                        <span className="font-black text-primary">${product.price}</span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold">In Stock: {product.stock}</span>
                     </div>
                  </div>
               </div>
             ))}
          </div>
       </main>

       {/* Add Modal */}
       {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center bg-dark/20 backdrop-blur-sm">
             <div className="w-full max-w-xl bg-white rounded-[40px] shadow-2xl p-8 animate-in slide-in-from-bottom-8 duration-300">
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-2xl font-black text-dark">New Product</h3>
                   <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 hover:text-dark transition-colors">
                      <X className="w-6 h-6" />
                   </button>
                </div>

                <form onSubmit={handleAddProduct} className="space-y-6">
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-xs font-black uppercase text-gray-400 ml-2">Name</label>
                         <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-xs font-black uppercase text-gray-400 ml-2">Price ($)</label>
                         <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-gray-400 ml-2">Description</label>
                      <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" rows={3} />
                   </div>

                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-xs font-black uppercase text-gray-400 ml-2">Category</label>
                         <input required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-xs font-black uppercase text-gray-400 ml-2">Stock Qty</label>
                         <input required type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-gray-400 ml-2">Product Image</label>
                      <label className="flex flex-col items-center justify-center h-32 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-white hover:border-primary/20 transition-all overflow-hidden group">
                         {formData.image ? (
                            <img src={URL.createObjectURL(formData.image)} className="w-full h-full object-cover" alt="Preview" />
                         ) : (
                            <>
                               <ImageIcon className="w-8 h-8 text-gray-300 mb-1 group-hover:text-primary transition-colors" />
                               <span className="text-xs text-gray-400 font-bold">Click to upload</span>
                            </>
                         )}
                         <input type="file" className="hidden" accept="image/*" onChange={e => setFormData({...formData, image: e.target.files?.[0] || null})} />
                      </label>
                   </div>

                   <Button isLoading={isUploading} type="submit" className="w-full h-16 rounded-[24px] font-black text-lg shadow-xl shadow-primary/20">
                      Save Product
                   </Button>
                </form>
             </div>
          </div>
       )}
    </div>
  );
}
