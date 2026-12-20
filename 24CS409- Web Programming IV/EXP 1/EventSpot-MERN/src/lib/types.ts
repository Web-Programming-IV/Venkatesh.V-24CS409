export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface EventRow {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  start_at: string;
  end_at: string | null;
  venue: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  organizer_name: string | null;
  organizer_email: string | null;
  seats_total: number;
  seats_available: number;
  is_featured: boolean;
  category_id: string | null;
  created_at: string;
  categories?: Pick<Category, 'id' | 'name' | 'slug' | 'icon'> | null;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  city: string | null;
  is_admin: boolean;
  created_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  user_id: string;
  status: string;
  created_at: string;
  events?: EventRow | null;
}

export interface EventFilters {
  query?: string;
  city?: string;
  categorySlug?: string;
  fromDate?: string;
  toDate?: string;
  sort?: 'upcoming' | 'newest';
}
