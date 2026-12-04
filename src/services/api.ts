import type {
  BackendMode,
  DashboardStats,
  Donation,
  DonationCreatePayload,
  Donor,
  NGO,
  Volunteer,
} from '../types';
import { localEngine } from './localEngine';

let detectedMode: BackendMode | null = null;
let detectionPromise: Promise<BackendMode> | null = null;

async function detectBackendMode(): Promise<BackendMode> {
  if (detectedMode) return detectedMode;
  if (detectionPromise) return detectionPromise;

  detectionPromise = (async () => {
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      detectedMode = 'local-browser';
      return detectedMode;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 900);
    try {
      const res = await fetch('/api/health', {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      window.clearTimeout(timeout);
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as { service?: string };
        if (data?.service === 'smart-community-api') {
          detectedMode = 'fastapi-sqlite';
          return detectedMode;
        }
      }
    } catch {
      window.clearTimeout(timeout);
    }

    detectedMode = 'local-browser';
    return detectedMode;
  })();

  return detectionPromise;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { detail?: string; message?: string }).detail ||
      (data as { message?: string }).message ||
      `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  async getMode(): Promise<BackendMode> {
    return detectBackendMode();
  },

  async getDonors(): Promise<Donor[]> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Donor[]>('/api/donors');
    }
    return localEngine.getDonors();
  },

  async getNgos(): Promise<NGO[]> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<NGO[]>('/api/ngos');
    }
    return localEngine.getNgos();
  },

  async getVolunteers(): Promise<Volunteer[]> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Volunteer[]>('/api/volunteers');
    }
    return localEngine.getVolunteers();
  },

  async getDonations(status?: string): Promise<Donation[]> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
      return requestJson<Donation[]>(`/api/donations${qs}`);
    }
    return localEngine.getDonations(status);
  },

  async createDonation(payload: DonationCreatePayload): Promise<Donation> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Donation>('/api/donations', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return localEngine.createDonation(payload);
  },

  async acceptDonation(donationId: number, ngoId: number): Promise<Donation> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Donation>(`/api/donations/${donationId}/accept`, {
        method: 'POST',
        body: JSON.stringify({ ngo_id: ngoId }),
      });
    }
    return localEngine.acceptDonation(donationId, ngoId);
  },

  async assignVolunteer(donationId: number, volunteerId: number): Promise<Donation> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Donation>(`/api/donations/${donationId}/assign-volunteer`, {
        method: 'POST',
        body: JSON.stringify({ volunteer_id: volunteerId }),
      });
    }
    return localEngine.assignVolunteer(donationId, volunteerId);
  },

  async markCollected(donationId: number): Promise<Donation> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Donation>(`/api/donations/${donationId}/collect`, {
        method: 'POST',
      });
    }
    return localEngine.markCollected(donationId);
  },

  async markDelivered(donationId: number): Promise<Donation> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Donation>(`/api/donations/${donationId}/deliver`, {
        method: 'POST',
      });
    }
    return localEngine.markDelivered(donationId);
  },

  async completeDelivery(donationId: number): Promise<Donation> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<Donation>(`/api/donations/${donationId}/complete`, {
        method: 'POST',
      });
    }
    return localEngine.completeDelivery(donationId);
  },

  async getStats(): Promise<DashboardStats> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      return requestJson<DashboardStats>('/api/stats');
    }
    return localEngine.getStats();
  },

  async resetDemoData(): Promise<void> {
    const mode = await detectBackendMode();
    if (mode === 'fastapi-sqlite') {
      await requestJson('/api/reset', { method: 'POST' });
      return;
    }
    localEngine.reset();
  },
};
