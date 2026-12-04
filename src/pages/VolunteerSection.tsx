import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  Truck,
  UserCheck,
} from 'lucide-react';
import type { AppPage, Donation, Volunteer } from '../types';
import { StatusBadge } from '../components/StatusBadge';

interface VolunteerSectionProps {
  volunteers: Volunteer[];
  donations: Donation[];
  onAssignVolunteer: (donationId: number, volunteerId: number) => Promise<void>;
  onMarkCollected: (donationId: number) => Promise<void>;
  onMarkDelivered: (donationId: number) => Promise<void>;
  onCompleteDelivery: (donationId: number) => Promise<void>;
  onNavigate: (page: AppPage, trackDonationId?: number) => void;
}

export const VolunteerSection: React.FC<VolunteerSectionProps> = ({
  volunteers,
  donations,
  onAssignVolunteer,
  onMarkCollected,
  onMarkDelivered,
  onCompleteDelivery,
  onNavigate,
}) => {
  const [selectedVolunteerId, setSelectedVolunteerId] = useState<number>(volunteers[0]?.id ?? 1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const selectedVolunteer =
    volunteers.find((v) => v.id === selectedVolunteerId) ?? volunteers[0];

  const pickupRequests = donations.filter((d) => d.status === 'Accepted');
  const activeDeliveries = donations.filter((d) =>
    ['Pickup Assigned', 'Food Collected', 'Delivered'].includes(d.status)
  );

  const runAction = async (
    donationId: number,
    action: () => Promise<void>,
    successMsg: string
  ) => {
    setBanner(null);
    setBusyId(donationId);
    try {
      await action();
      setBanner({ type: 'success', text: successMsg });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update pickup status.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Volunteer Selector */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Volunteer Pickup Portal</h2>
          <p className="text-sm text-slate-600">
            Accept NGO-claimed pickup requests, collect surplus meals, and deliver them safely.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 sm:min-w-[280px]">
          <label htmlFor="volunteer-selector" className="text-xs font-semibold text-slate-600">
            Acting As Volunteer
          </label>
          <select
            id="volunteer-selector"
            value={selectedVolunteerId}
            onChange={(e) => setSelectedVolunteerId(Number(e.target.value))}
            className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-sm font-semibold text-emerald-950 focus:border-emerald-500 focus:outline-none"
          >
            {volunteers.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.vehicle_type}
              </option>
            ))}
          </select>
          {selectedVolunteer && (
            <span className="text-[11px] text-slate-500">
              Zone: {selectedVolunteer.zone} • {selectedVolunteer.phone}
            </span>
          )}
        </div>
      </div>

      {/* Banner */}
      {banner && (
        <div
          className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            banner.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-rose-300 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{banner.text}</span>
          </div>
          {banner.type === 'success' && (
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="self-start rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              View Dashboard Stats →
            </button>
          )}
        </div>
      )}

      {/* Available Pickup Requests */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            Available Pickup Requests ({pickupRequests.length})
          </h3>
          <span className="text-xs text-slate-500">
            Donations accepted by NGOs waiting for transport
          </span>
        </div>

        {pickupRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <Truck className="mx-auto h-10 w-10 text-slate-300" />
            <h4 className="mt-3 text-base font-bold text-slate-800">
              No Pending Pickup Requests
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Once an NGO accepts a food donation, its pickup request will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pickupRequests.map((d) => (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-sky-50 px-2 py-0.5 font-mono text-xs font-bold text-sky-700">
                        {d.donation_code}
                      </span>
                      <h4 className="mt-1.5 text-lg font-bold text-slate-900">{d.food_name}</h4>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3.5 space-y-2 text-xs">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-500">Pickup From: </span>
                        <span className="font-bold text-slate-900">{d.donor_name}</span>
                        <p className="text-slate-600">{d.pickup_location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Building2 className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-500">Deliver To NGO: </span>
                        <span className="font-bold text-slate-900">{d.ngo_name}</span>
                        {d.ngo_location && <p className="text-slate-600">{d.ngo_location}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-bold text-slate-900">
                      Food Quantity: {d.quantity} {d.quantity_unit}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                      <Clock className="h-3.5 w-3.5" />
                      Deadline: {d.pickup_deadline}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('tracking', d.id)}
                    className="text-xs font-semibold text-slate-500 hover:text-emerald-700"
                  >
                    Track
                  </button>
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() =>
                      runAction(
                        d.id,
                        () => onAssignVolunteer(d.id, selectedVolunteerId),
                        `${selectedVolunteer?.name} accepted pickup for ${d.donation_code}!`
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                  >
                    <UserCheck className="h-4 w-4" />
                    {busyId === d.id ? 'Assigning...' : 'Accept Pickup'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active & In-Progress Pickups */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">
            Active &amp; Recently Delivered Pickups ({activeDeliveries.length})
          </h3>
          <p className="text-xs text-slate-500">
            Update pickup progress in real time — donor, NGO, and dashboard sync immediately
          </p>
        </div>

        {activeDeliveries.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No active pickups in transit. Accept a pickup request above to begin delivery.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeDeliveries.map((d) => (
              <div
                key={d.id}
                className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                      {d.donation_code}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {d.food_name} ({d.quantity} {d.quantity_unit})
                    </span>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span className="font-medium text-slate-800">{d.donor_name}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-medium text-sky-700">{d.ngo_name}</span>
                    <span>•</span>
                    <span>Pickup: {d.pickup_location}</span>
                    <span>•</span>
                    <span className="font-semibold text-emerald-700">
                      Volunteer: {d.volunteer_name || 'Assigned'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Safe Pickup Deadline: {d.pickup_deadline}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {d.status === 'Pickup Assigned' && (
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() =>
                        runAction(
                          d.id,
                          () => onMarkCollected(d.id),
                          `${d.donation_code} marked as Food Collected!`
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-violet-700 disabled:opacity-50"
                    >
                      <PackageCheck className="h-4 w-4" />
                      Mark Food Collected
                    </button>
                  )}

                  {d.status === 'Food Collected' && (
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() =>
                        runAction(
                          d.id,
                          () => onMarkDelivered(d.id),
                          `${d.donation_code} marked as Delivered to ${d.ngo_name}!`
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Truck className="h-4 w-4" />
                      Mark Delivered
                    </button>
                  )}

                  {d.status === 'Delivered' && (
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() =>
                        runAction(
                          d.id,
                          () => onCompleteDelivery(d.id),
                          `${d.donation_code} finalized as Completed!`
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-green-800 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm Completed
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('tracking', d.id)}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Track
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
