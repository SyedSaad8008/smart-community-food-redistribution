import { createInitialSeedData } from '../data/sampleData';
import type {
  DashboardStats,
  Donation,
  DonationCreatePayload,
  Donor,
  NGO,
  Volunteer,
} from '../types';

const STORAGE_KEY = 'smart_community_nutrinex_v1';

interface LocalStoreState {
  donors: Donor[];
  ngos: NGO[];
  volunteers: Volunteer[];
  donations: Donation[];
}

function nowIso(): string {
  return new Date().toISOString().slice(0, 19);
}

function readStore(): LocalStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalStoreState;
      if (
        Array.isArray(parsed.donations) &&
        Array.isArray(parsed.ngos) &&
        Array.isArray(parsed.volunteers) &&
        Array.isArray(parsed.donors) &&
        parsed.donations.length > 0
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed if localStorage is unavailable or corrupted
  }
  const initial = createInitialSeedData();
  writeStore(initial);
  return initial;
}

function writeStore(state: LocalStoreState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted preview modes
  }
}

export const localEngine = {
  getDonors(): Donor[] {
    return readStore().donors;
  },

  getNgos(): NGO[] {
    return readStore().ngos;
  },

  getVolunteers(): Volunteer[] {
    return readStore().volunteers;
  },

  getDonations(status?: string): Donation[] {
    const items = [...readStore().donations].sort((a, b) => b.id - a.id);
    if (status && status !== 'All') {
      return items.filter((item) => item.status === status);
    }
    return items;
  },

  createDonation(payload: DonationCreatePayload): Donation {
    if (!payload.food_name.trim() || payload.food_name.trim().length < 2) {
      throw new Error('Food name must be at least 2 characters.');
    }
    if (!payload.quantity || payload.quantity <= 0) {
      throw new Error('Quantity must be greater than 0.');
    }
    if (!payload.donor_name.trim() || !payload.pickup_location.trim() || !payload.contact_info.trim()) {
      throw new Error('Donor name, pickup location, and contact information are required.');
    }

    const store = readStore();
    const now = nowIso();

    let donor = store.donors.find(
      (d) => d.name.toLowerCase() === payload.donor_name.trim().toLowerCase()
    );
    if (!donor) {
      const nextDonorId = store.donors.reduce((max, d) => Math.max(max, d.id), 0) + 1;
      donor = {
        id: nextDonorId,
        name: payload.donor_name.trim(),
        organization_type: 'Community Donor',
        location: payload.pickup_location.trim(),
        contact: payload.contact_info.trim(),
        created_at: now,
      };
      store.donors.push(donor);
    }

    const nextId = store.donations.reduce((max, d) => Math.max(max, d.id), 0) + 1;
    const donationCode = `DON-${1000 + nextId}`;

    const created: Donation = {
      id: nextId,
      donation_code: donationCode,
      food_name: payload.food_name.trim(),
      food_category: payload.food_category.trim(),
      quantity: Number(payload.quantity),
      quantity_unit: payload.quantity_unit.trim(),
      dietary_type: payload.dietary_type,
      donor_id: donor.id,
      donor_name: payload.donor_name.trim(),
      pickup_location: payload.pickup_location.trim(),
      preparation_time: payload.preparation_time.trim(),
      pickup_deadline: payload.pickup_deadline.trim(),
      contact_info: payload.contact_info.trim(),
      description: payload.description.trim(),
      status: 'Available',
      ngo_id: null,
      ngo_name: null,
      ngo_location: null,
      volunteer_id: null,
      volunteer_name: null,
      volunteer_phone: null,
      created_at: now,
      accepted_at: null,
      assigned_at: null,
      collected_at: null,
      delivered_at: null,
      completed_at: null,
    };

    store.donations.unshift(created);
    writeStore(store);
    return created;
  },

  acceptDonation(donationId: number, ngoId: number): Donation {
    const store = readStore();
    const donation = store.donations.find((d) => d.id === donationId);
    if (!donation) throw new Error('Donation not found.');
    if (donation.status !== 'Available') {
      throw new Error(`Donation is already '${donation.status}' and cannot be claimed again.`);
    }
    const ngo = store.ngos.find((n) => n.id === ngoId);
    if (!ngo) throw new Error('Selected NGO not found.');

    donation.status = 'Accepted';
    donation.ngo_id = ngo.id;
    donation.ngo_name = ngo.name;
    donation.ngo_location = ngo.location;
    donation.accepted_at = nowIso();
    writeStore(store);
    return donation;
  },

  assignVolunteer(donationId: number, volunteerId: number): Donation {
    const store = readStore();
    const donation = store.donations.find((d) => d.id === donationId);
    if (!donation) throw new Error('Donation not found.');
    if (donation.status !== 'Accepted') {
      throw new Error('Pickup can only be accepted after an NGO accepts the donation.');
    }
    const volunteer = store.volunteers.find((v) => v.id === volunteerId);
    if (!volunteer) throw new Error('Selected volunteer not found.');

    donation.status = 'Pickup Assigned';
    donation.volunteer_id = volunteer.id;
    donation.volunteer_name = volunteer.name;
    donation.volunteer_phone = volunteer.phone;
    donation.assigned_at = nowIso();
    writeStore(store);
    return donation;
  },

  markCollected(donationId: number): Donation {
    const store = readStore();
    const donation = store.donations.find((d) => d.id === donationId);
    if (!donation) throw new Error('Donation not found.');
    if (donation.status !== 'Pickup Assigned') {
      throw new Error("Food can only be marked collected when status is 'Pickup Assigned'.");
    }
    donation.status = 'Food Collected';
    donation.collected_at = nowIso();
    writeStore(store);
    return donation;
  },

  markDelivered(donationId: number): Donation {
    const store = readStore();
    const donation = store.donations.find((d) => d.id === donationId);
    if (!donation) throw new Error('Donation not found.');
    if (donation.status !== 'Food Collected') {
      throw new Error('Food can only be marked delivered after it has been collected.');
    }
    donation.status = 'Delivered';
    donation.delivered_at = nowIso();
    writeStore(store);
    return donation;
  },

  completeDelivery(donationId: number): Donation {
    const store = readStore();
    const donation = store.donations.find((d) => d.id === donationId);
    if (!donation) throw new Error('Donation not found.');
    if (donation.status !== 'Delivered') {
      throw new Error('Only delivered donations can be marked as completed.');
    }
    donation.status = 'Completed';
    donation.completed_at = nowIso();
    writeStore(store);
    return donation;
  },

  getStats(): DashboardStats {
    const store = readStore();
    const donations = store.donations;

    const totalDonations = donations.length;
    const availableDonations = donations.filter((d) => d.status === 'Available').length;
    const completedList = donations.filter(
      (d) => d.status === 'Delivered' || d.status === 'Completed'
    );
    const completedPickups = completedList.length;
    const strictlyCompleted = donations.filter((d) => d.status === 'Completed').length;

    const totalMealsRescued = completedList.reduce((acc, d) => acc + Number(d.quantity), 0);
    const totalMealsPledged = donations.reduce((acc, d) => acc + Number(d.quantity), 0);

    const statusBreakdown: Record<string, { count: number; meals: number }> = {};
    const dietaryBreakdown: Record<string, { count: number; meals: number }> = {};
    const donorMap = new Map<string, { name: string; count: number; meals: number }>();
    const ngoMap = new Map<string, { name: string; count: number; meals: number }>();

    for (const ngo of store.ngos) {
      ngoMap.set(ngo.name, { name: ngo.name, count: 0, meals: 0 });
    }

    for (const d of donations) {
      if (!statusBreakdown[d.status]) {
        statusBreakdown[d.status] = { count: 0, meals: 0 };
      }
      statusBreakdown[d.status].count += 1;
      statusBreakdown[d.status].meals += Number(d.quantity);

      if (!dietaryBreakdown[d.dietary_type]) {
        dietaryBreakdown[d.dietary_type] = { count: 0, meals: 0 };
      }
      dietaryBreakdown[d.dietary_type].count += 1;
      dietaryBreakdown[d.dietary_type].meals += Number(d.quantity);

      const donorEntry = donorMap.get(d.donor_name) ?? { name: d.donor_name, count: 0, meals: 0 };
      donorEntry.count += 1;
      donorEntry.meals += Number(d.quantity);
      donorMap.set(d.donor_name, donorEntry);

      if (d.ngo_name) {
        const ngoEntry = ngoMap.get(d.ngo_name) ?? { name: d.ngo_name, count: 0, meals: 0 };
        ngoEntry.count += 1;
        ngoEntry.meals += Number(d.quantity);
        ngoMap.set(d.ngo_name, ngoEntry);
      }
    }

    return {
      total_donations: totalDonations,
      available_donations: availableDonations,
      completed_pickups: completedPickups,
      strictly_completed: strictlyCompleted,
      total_meals_rescued: totalMealsRescued,
      total_meals_pledged: totalMealsPledged,
      estimated_food_kg_saved: Math.round(totalMealsRescued * 0.4 * 10) / 10,
      registered_ngos: store.ngos.length,
      active_volunteers: store.volunteers.length,
      registered_donors: store.donors.length,
      status_breakdown: statusBreakdown,
      dietary_breakdown: dietaryBreakdown,
      donor_breakdown: Array.from(donorMap.values()).sort((a, b) => b.meals - a.meals),
      ngo_breakdown: Array.from(ngoMap.values()).sort((a, b) => b.meals - a.meals),
    };
  },

  reset(): void {
    const fresh = createInitialSeedData();
    writeStore(fresh);
  },
};
