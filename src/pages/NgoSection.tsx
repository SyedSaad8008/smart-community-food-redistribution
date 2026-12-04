import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  HandHeart,
  MapPin,
  Phone,
  Truck,
  Utensils,
} from 'lucide-react';
import type { AppPage, Donation, NGO } from '../types';
import { DietaryBadge, StatusBadge } from '../components/StatusBadge';

interface NgoSectionProps {
  ngos: NGO[];
  donations: Donation[];
  onAcceptDonation: (donationId: number, ngoId: number) => Promise<void>;
  onCompleteDelivery: (donationId: number) => Promise<void>;
  onNavigate: (page: AppPage, trackDonationId?: number) => void;
}

export const NgoSection: React.FC<NgoSectionProps> = ({
  ngos,
  donations,
  onAcceptDonation,
  onCompleteDelivery,
  onNavigate,
}) => {
  const [selectedNgoId, setSelectedNgoId] = useState<number>(ngos[0]?.id ?? 1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showAllClaimed, setShowAllClaimed] = useState(false);

  const selectedNgo = ngos.find((n) => n.id === selectedNgoId) ?? ngos[0];
  const availableDonations = donations.filter((d) => d.status === 'Available');
  const claimedDonations = donations.filter((d) =>
    showAllClaimed ? d.status !== 'Available' : d.ngo_id === selectedNgoId
  );

  const handleAccept = async (donation: Donation) => {
    setBanner(null);
    setBusyId(donation.id);
    try {
      await onAcceptDonation(donation.id, selectedNgoId);
      setBanner({
        type: 'success',
        text: `${selectedNgo?.name || 'NGO'} accepted ${donation.donation_code} (${donation.food_name}). It is now ready for a volunteer pickup!`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to accept donation.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmComplete = async (donation: Donation) => {
    setBanner(null);
    setBusyId(donation.id);
    try {
      await onCompleteDelivery(donation.id);
      setBanner({
        type: 'success',
        text: `${donation.donation_code} (${donation.food_name}) marked as Completed and verified!`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to mark delivery complete.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + NGO Selector */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">NGO &amp; Shelter Portal</h2>
          <p className="text-sm text-slate-600">
            Browse available food surplus near Hyderabad and claim donations for your shelter.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 sm:min-w-[280px]">
          <label htmlFor="ngo-selector" className="text-xs font-semibold text-slate-600">
            Acting As NGO / Shelter
          </label>
          <select
            id="ngo-selector"
            value={selectedNgoId}
            onChange={(e) => setSelectedNgoId(Number(e.target.value))}
            className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-sm font-semibold text-emerald-950 focus:border-emerald-500 focus:outline-none"
          >
            {ngos.map((ngo) => (
              <option key={ngo.id} value={ngo.id}>
                {ngo.name} ({ngo.capacity_meals} meals/day)
              </option>
            ))}
          </select>
          {selectedNgo && (
            <span className="text-[11px] text-slate-500">
              {selectedNgo.location} • {selectedNgo.contact}
            </span>
          )}
        </div>
      </div>

      {/* Action Banner */}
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
              onClick={() => onNavigate('volunteer')}
              className="self-start rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Open Volunteer View →
            </button>
          )}
        </div>
      )}

      {/* Available Donations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            Available Food Donations ({availableDonations.length})
          </h3>
          <span className="text-xs font-medium text-slate-500">
            First-claim protection prevents duplicate allocations
          </span>
        </div>

        {availableDonations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Utensils className="mx-auto h-10 w-10 text-slate-300" />
            <h4 className="mt-3 text-base font-bold text-slate-800">
              No Unclaimed Donations Right Now
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Post a new surplus food donation in the Food Donor section to see it appear here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('donor')}
              className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Post New Donation
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {availableDonations.map((d) => (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700">
                          {d.donation_code}
                        </span>
                        <DietaryBadge type={d.dietary_type} />
                      </div>
                      <h4 className="mt-1.5 text-lg font-bold text-slate-900">{d.food_name}</h4>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                    <div>
                      <span className="text-slate-500">Quantity</span>
                      <p className="font-bold text-slate-900 text-sm">
                        {d.quantity} {d.quantity_unit}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Food Category</span>
                      <p className="font-semibold text-slate-900">{d.food_category}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Donor</span>
                      <p className="font-semibold text-slate-900">{d.donor_name}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Safe Pickup Deadline</span>
                      <p className="font-semibold text-emerald-700">{d.pickup_deadline}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      <span>{d.pickup_location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{d.contact_info}</span>
                    </div>
                    {d.description && <p className="text-slate-500 pt-1">{d.description}</p>}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('tracking', d.id)}
                    className="text-xs font-semibold text-slate-500 hover:text-emerald-700"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => handleAccept(d)}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                  >
                    <HandHeart className="h-4 w-4" />
                    {busyId === d.id ? 'Accepting...' : 'Accept Donation'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* NGO Accepted Donations Dashboard */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                NGO Dashboard: {showAllClaimed ? 'All Claimed Donations' : `${selectedNgo?.name} Accepted Donations`}
              </h3>
              <p className="text-xs text-slate-500">
                Track volunteer pickup progress and confirm delivered meals
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllClaimed((v) => !v)}
            className="self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {showAllClaimed ? `Show Only ${selectedNgo?.name}` : 'Show All NGO Claims'}
          </button>
        </div>

        {claimedDonations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No donations claimed by {selectedNgo?.name} yet. Accept an available donation above!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {claimedDonations.map((d) => (
              <div
                key={d.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                      {d.donation_code}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{d.food_name}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="font-semibold">
                      {d.quantity} {d.quantity_unit}
                    </span>
                    <span>From: {d.donor_name}</span>
                    <span>Claimed by: {d.ngo_name}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Deadline: {d.pickup_deadline}
                    </span>
                    {d.volunteer_name ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <Truck className="h-3.5 w-3.5" />
                        Volunteer: {d.volunteer_name} ({d.volunteer_phone})
                      </span>
                    ) : (
                      <span className="text-amber-700 font-medium">
                        Awaiting volunteer pickup assignment
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {d.status === 'Delivered' && (
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => handleConfirmComplete(d)}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Confirm Completed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('tracking', d.id)}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    Track Timeline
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
