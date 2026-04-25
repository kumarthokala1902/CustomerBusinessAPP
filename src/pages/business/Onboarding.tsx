import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../../lib/firebase';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { Store, Scissors, Package, Check, ChevronRight, ChevronLeft, Upload } from 'lucide-react';
import { cn } from '../../lib/utils';

const businessSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  description: z.string().min(10, 'Description is too short'),
  category: z.string().min(1, 'Please select a category'),
  address: z.string().min(5, 'Address is too short'),
  phone: z.string().min(8, 'Phone is too short'),
});

type BusinessFormData = z.infer<typeof businessSchema>;

export default function Onboarding() {
  const { profile, loading: authLoading } = useAuth();
  const [step, setStep] = useState(1);
  const [businessType, setBusinessType] = useState<'product' | 'service' | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F8F9FF]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (profile && profile.role === 'customer') {
    return <Navigate to="/" replace />;
  }

  const { register, handleSubmit, formState: { errors } } = useForm<BusinessFormData>({
    resolver: zodResolver(businessSchema),
  });

  const onSubmit = async (data: BusinessFormData) => {
    if (!businessType) return;
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      let logoUrl = '';
      let coverUrl = '';

      if (logo) {
        const logoRef = ref(storage, `businesses/${user.uid}/logo`);
        await uploadBytes(logoRef, logo);
        logoUrl = await getDownloadURL(logoRef);
      }

      if (cover) {
        const coverRef = ref(storage, `businesses/${user.uid}/cover`);
        await uploadBytes(coverRef, cover);
        coverUrl = await getDownloadURL(coverRef);
      }

      const businessId = user.uid; // One business per user for now
      await setDoc(doc(db, 'businesses', businessId), {
        owner_id: user.uid,
        name: data.name,
        description: data.description,
        category: data.category,
        type: businessType,
        address: data.address,
        phone: data.phone,
        logo_url: logoUrl,
        cover_url: coverUrl,
        lat: 0,
        lng: 0,
        status: 'pending',
        created_at: new Date().toISOString()
      });

      await setDoc(doc(db, 'profiles', user.uid), {
        onboarded: true
      }, { merge: true });

      navigate('/business/dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] p-6 lg:p-12">
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0"></div>
          <div className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-500" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center relative z-10 font-bold transition-all duration-500",
                step >= s ? "bg-primary text-white" : "bg-white text-gray-400 border-2 border-gray-100"
              )}
            >
              {step > s ? <Check className="w-6 h-6" /> : s}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[40px] shadow-sm p-8 lg:p-12 border border-gray-50">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-3xl font-bold mb-2">Business Details</h2>
              <p className="text-gray-500 mb-8">Tell us about your local business</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Business Name</label>
                  <input {...register('name')} className="w-full px-5 py-4 bg-[#F8F9FF] rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="e.g. The Style Hub" />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Category</label>
                  <select {...register('category')} className="w-full px-5 py-4 bg-[#F8F9FF] rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all">
                    <option value="">Select Category</option>
                    <option value="salon">Salon & Spa</option>
                    <option value="clinic">Clinic</option>
                    <option value="gym">Gym & Fitness</option>
                    <option value="studio">Studio</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="retail">Retail Shop</option>
                  </select>
                  {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Description</label>
                  <textarea {...register('description')} rows={4} className="w-full px-5 py-4 bg-[#F8F9FF] rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="What makes your business special?" />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                </div>
              </div>
              
              <Button onClick={() => setStep(2)} className="w-full mt-8 py-4 flex items-center justify-center gap-2">
                Next Step
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-3xl font-bold mb-2">Business Type</h2>
              <p className="text-gray-500 mb-8">How do customers interact with you?</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <button
                  onClick={() => setBusinessType('product')}
                  className={cn(
                    "p-8 rounded-[32px] border-2 transition-all flex flex-col items-center gap-4 group",
                    businessType === 'product' ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" : "border-gray-100 bg-[#F8F9FF] hover:border-primary/30"
                  )}
                >
                  <div className={cn("w-16 h-16 rounded-3xl flex items-center justify-center transition-colors", businessType === 'product' ? "bg-primary text-white" : "bg-white text-gray-400 group-hover:text-primary")}>
                    <Package className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <h3 className="font-bold text-lg">Products</h3>
                    <p className="text-sm text-gray-500">Sell physical goods via e-commerce</p>
                  </div>
                </button>

                <button
                  onClick={() => setBusinessType('service')}
                  className={cn(
                    "p-8 rounded-[32px] border-2 transition-all flex flex-col items-center gap-4 group",
                    businessType === 'service' ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" : "border-gray-100 bg-[#F8F9FF] hover:border-primary/30"
                  )}
                >
                  <div className={cn("w-16 h-16 rounded-3xl flex items-center justify-center transition-colors", businessType === 'service' ? "bg-primary text-white" : "bg-white text-gray-400 group-hover:text-primary")}>
                    <Scissors className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <h3 className="font-bold text-lg">Services</h3>
                    <p className="text-sm text-gray-500">Offer bookings and appointments</p>
                  </div>
                </button>
              </div>

              <div className="flex gap-4 mt-8">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 py-4 flex items-center justify-center gap-2">
                  <ChevronLeft className="w-5 h-5" />
                  Back
                </Button>
                <Button disabled={!businessType} onClick={() => setStep(3)} className="flex-[2] py-4 flex items-center justify-center gap-2">
                  Next Step
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleSubmit(onSubmit)} className="animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-3xl font-bold mb-2">Final Details</h2>
              <p className="text-gray-500 mb-8">Location and branding info</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Business Address</label>
                  <input {...register('address')} className="w-full px-5 py-4 bg-[#F8F9FF] rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="123 Street Name, City" />
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Phone Number</label>
                  <input {...register('phone')} className="w-full px-5 py-4 bg-[#F8F9FF] rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="+1 (555) 000-0000" />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Logo</label>
                    <label className="relative flex flex-col items-center justify-center h-40 border-2 border-dashed border-gray-100 rounded-3xl bg-[#F8F9FF] cursor-pointer hover:border-primary/30 transition-all overflow-hidden">
                      {logo ? (
                        <img src={URL.createObjectURL(logo)} className="w-full h-full object-cover" alt="Logo preview" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-300 mb-2" />
                          <span className="text-xs text-gray-400">Upload Logo</span>
                        </>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] || null)} />
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Cover Photo</label>
                    <label className="relative flex flex-col items-center justify-center h-40 border-2 border-dashed border-gray-100 rounded-3xl bg-[#F8F9FF] cursor-pointer hover:border-primary/30 transition-all overflow-hidden">
                      {cover ? (
                        <img src={URL.createObjectURL(cover)} className="w-full h-full object-cover" alt="Cover preview" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-300 mb-2" />
                          <span className="text-xs text-gray-400">Upload Cover</span>
                        </>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => setCover(e.target.files?.[0] || null)} />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1 py-4 flex items-center justify-center gap-2">
                  <ChevronLeft className="w-5 h-5" />
                  Back
                </Button>
                <Button type="submit" disabled={loading} className="flex-[2] py-4 flex items-center justify-center gap-2">
                  {loading ? 'Submitting...' : 'Launch Business'}
                  {!loading && <Store className="w-5 h-5" />}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
