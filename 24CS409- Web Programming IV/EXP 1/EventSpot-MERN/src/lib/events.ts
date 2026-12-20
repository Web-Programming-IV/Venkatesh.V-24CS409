import { apiRequest } from '@/lib/api';
import type { EventFilters, EventRow } from '@/lib/types';

export async function fetchEvents(filters: EventFilters = {}): Promise<EventRow[]> {
  const params = new URLSearchParams();
  if (filters.query) params.set('query', filters.query);
  if (filters.city) params.set('city', filters.city);
  if (filters.categorySlug) params.set('categorySlug', filters.categorySlug);
  if (filters.fromDate) params.set('fromDate', filters.fromDate);
  if (filters.toDate) params.set('toDate', filters.toDate);
  if (filters.sort) params.set('sort', filters.sort);
  return apiRequest<EventRow[]>(`/events?${params.toString()}`);
}

export async function fetchEventById(id: string): Promise<EventRow | null> {
  return apiRequest<EventRow>(`/events/${encodeURIComponent(id)}`);
}

export async function fetchFeaturedEvents(limit = 6): Promise<EventRow[]> {
  return apiRequest<EventRow[]>(`/events?featured=true&limit=${limit}`);
}

export async function fetchCategories(): Promise<{ id: string; name: string; slug: string; icon: string | null }[]> {
  return apiRequest<{ id: string; name: string; slug: string; icon: string | null }[]>('/events/categories');
}

export async function fetchDistinctCities(): Promise<string[]> {
  return apiRequest<string[]>('/events/cities');
}
