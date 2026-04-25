export type UserRole = 'customer' | 'business' | 'admin' | 'super_admin';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  avatar_url?: string;
  phone?: string;
  onboarded: boolean;
  created_at: string;
}

export type BusinessStatus = 'pending' | 'active' | 'suspended';
export type BusinessType = 'product' | 'service';

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  category: string;
  type: BusinessType;
  address: string;
  lat: number;
  lng: number;
  logo_url: string;
  cover_url: string;
  status: BusinessStatus;
  rating?: number;
  price_range?: number; // 1 to 4 ($ to $$$$)
  approved_at?: string;
  rejection_reason?: string;
}

export interface TeamMember {
  id: string;
  business_id: string;
  name: string;
  role: string;
  avatar_url?: string;
  bio?: string;
  availability: Record<string, { start: string; end: string; is_working: boolean }>;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  duration_mins: number;
  price: number;
  original_price?: number;
  description: string;
  is_active: boolean;
  assigned_members: string[]; // member IDs
}

export interface Booking {
  id: string;
  customer_id: string;
  business_id: string;
  service_id: string;
  member_id: string;
  booked_date: string; // YYYY-MM-DD
  time_slot: string; // HH:mm
  status: 'upcoming' | 'completed' | 'cancelled' | 'no_show';
  created_at: string;
}

export interface Product {
  id: string;
  business_id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  sale_price?: number;
  stock: number;
  images: string[];
  description: string;
  tags: string[];
  status: 'active' | 'draft';
}

export interface Order {
  id: string;
  customer_id: string;
  business_id: string;
  items: any[];
  total: number;
  status: string;
  created_at: string;
}

export interface AdCampaign {
  id: string;
  business_id: string;
  name: string;
  type: 'banner' | 'story';
  creative_url: string;
  headline?: string;
  cta_text?: string;
  target_audience: any;
  daily_budget: number;
  start_date: string;
  end_date: string;
  status: 'pending' | 'active' | 'paused' | 'ended' | 'rejected';
  rejection_reason?: string;
  approved_at?: string;
}

export interface AdEvent {
  id: string;
  campaign_id: string;
  event_type: 'view' | 'click';
  customer_id: string;
  created_at: string;
}
