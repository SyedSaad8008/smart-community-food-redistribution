export type DonationStatus =
  | 'Available'
  | 'Accepted'
  | 'Pickup Assigned'
  | 'Food Collected'
  | 'Delivered'
  | 'Completed';

export type DietaryType = 'Vegetarian' | 'Non-Vegetarian' | 'Mixed';

export type DemoRole = 'Donor' | 'NGO' | 'Volunteer' | 'Admin';

export type AppPage =
  | 'dashboard'
  | 'donor'
  | 'ngo'
  | 'volunteer'
  | 'tracking'
  | 'impact'
  | 'about';

export interface Donor {
  id: number;
  name: string;
  organization_type: string;
  location: string;
  contact: string;
  created_at: string;
}

export interface NGO {
  id: number;
  name: string;
  location: string;
  contact: string;
  capacity_meals: number;
  created_at: string;
}

export interface Volunteer {
  id: number;
  name: string;
  phone: string;
  zone: string;
  vehicle_type: string;
  created_at: string;
}

export interface Donation {
  id: number;
  donation_code: string;
  food_name: string;
  food_category: string;
  quantity: number;
  quantity_unit: string;
  dietary_type: DietaryType;
  donor_id: number | null;
  donor_name: string;
  pickup_location: string;
  preparation_time: string;
  pickup_deadline: string;
  contact_info: string;
  description: string;
  status: DonationStatus;
  ngo_id: number | null;
  ngo_name: string | null;
  ngo_location: string | null;
  volunteer_id: number | null;
  volunteer_name: string | null;
  volunteer_phone: string | null;
  created_at: string;
  accepted_at: string | null;
  assigned_at: string | null;
  collected_at: string | null;
  delivered_at: string | null;
  completed_at: string | null;
}

export interface DonationCreatePayload {
  food_name: string;
  food_category: string;
  quantity: number;
  quantity_unit: string;
  dietary_type: DietaryType;
  donor_name: string;
  pickup_location: string;
  preparation_time: string;
  pickup_deadline: string;
  contact_info: string;
  description: string;
}

export interface DashboardStats {
  total_donations: number;
  available_donations: number;
  completed_pickups: number;
  strictly_completed: number;
  total_meals_rescued: number;
  total_meals_pledged: number;
  estimated_food_kg_saved: number;
  registered_ngos: number;
  active_volunteers: number;
  registered_donors: number;
  status_breakdown: Record<string, { count: number; meals: number }>;
  dietary_breakdown: Record<string, { count: number; meals: number }>;
  donor_breakdown: Array<{ name: string; count: number; meals: number }>;
  ngo_breakdown: Array<{ name: string; count: number; meals: number }>;
}

export type BackendMode = 'fastapi-sqlite' | 'local-browser';
