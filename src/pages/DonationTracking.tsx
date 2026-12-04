import React, { useMemo, useState } from 'react';
import { Building2, Clock, MapPin, Phone, Search, Truck, Utensils } from 'lucide-react';
import type { Donation, DonationStatus } from '../types';
import { DietaryBadge, StatusBadge } from '../components/StatusBadge';
import { Timeline } from '../components/Timeline';

interface DonationTrackingProps {
  donations: Donation[];
  selectedDonationId: number | null;
  onSelectDonation: (id: number) => void;
}

const STATUS_FILTERS: Array<'All' | DonationStatus> = [
  'All',
  'Available',
  'Accepted',
  'Pickup Assigned',
  'Food Collected',
  'Delivered',
  'Completed',
];

export const DonationTracking: React.FC<DonationTrackingProps> = ({
  donations,
  selectedDonationId,
  onSelectDonation,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | DonationStatus>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donations.filter((d) => {
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        d.donation_code.toLowerCase().includes(q) ||
        d.food_name.toLowerCase().includes(q) ||
        d.donor_name.toLowerCase().includes(q) ||
        d.pickup_location.toLowerCase().includes(q) ||
        (d.ngo_name && d.ngo_name.toLowerCase().includes(q)) ||
        (d.volunteer_name && d.volunteer_name.toLowerCase().includes(q))
      );
    });
  }, [donations, statusFilter, query]);

  const activeDonation =
    filtered.find((d) => d.id === selectedDonationId) ??
    donations.find((d) => d.id === selectedDonationId) ??
    filtered[0] ??
    null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Donation Tracking</h2>
        <p className="text-sm text-slate-600">
          Monitor every surplus food donation from posting through NGO claim, pickup, and delivery.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID (DON-1001), food, donor, NGO, or location..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <span className="text-xs font-medium text-slate-500">
            Showing {filtered.length} of {donations.length} donations
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Donation Timeline */}
      {activeDonation && (
        <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700">
                  {activeDonation.donation_code}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {activeDonation.food_name}
                </h3>
                <DietaryBadge type={activeDonation.dietary_type} />
                <StatusBadge status={activeDonation.status} />
              </div>
              <p className="text-sm text-slate-600">
                {activeDonation.quantity} {activeDonation.quantity_unit} •{' '}
                {activeDonation.food_category} • Donor: {activeDonation.donor_name}
              </p>
            </div>

            <div className="text-xs text-slate-500 space-y-1 sm:text-right">
              <p className="inline-flex items-center gap-1 sm:justify-end">
                <Clock className="h-3.5 w-3.5" />
                Prepared: {activeDonation.preparation_time}
              </p>
              <p className="font-semibold text-emerald-700">
                Safe Deadline: {activeDonation.pickup_deadline}
              </p>
            </div>
          </div>

          <Timeline donation={activeDonation} />

          <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-500">Pickup Location &amp; Contact</p>
                <p className="font-semibold text-slate-900">{activeDonation.pickup_location}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-slate-600">
                  <Phone className="h-3 w-3" />
                  {activeDonation.contact_info}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-500">Destination NGO / Shelter</p>
                <p className="font-semibold text-slate-900">
                  {activeDonation.ngo_name || 'Awaiting NGO acceptance'}
                </p>
                {activeDonation.ngo_location && (
                  <p className="text-slate-600">{activeDonation.ngo_location}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Truck className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-500">Assigned Volunteer</p>
                <p className="font-semibold text-slate-900">
                  {activeDonation.volunteer_name || 'Awaiting volunteer pickup'}
                </p>
                {activeDonation.volunteer_phone && (
                  <p className="text-slate-600">{activeDonation.volunteer_phone}</p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* All Filtered Donations List */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">
            All Tracked Donations (Click any row to inspect timeline)
          </h3>
        </div>
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <Utensils className="mx-auto h-8 w-8 text-slate-300 mb-2" />
            No donations match your current filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((d) => {
              const isSelected = activeDonation?.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectDonation(d.id)}
                  className={`w-full text-left px-5 py-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                    isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                      {d.donation_code}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{d.food_name}</span>
                    <span className="text-xs text-slate-500">
                      ({d.quantity} {d.quantity_unit})
                    </span>
                    <DietaryBadge type={d.dietary_type} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-slate-600">{d.donor_name}</span>
                    {d.ngo_name && (
                      <span className="text-xs font-medium text-sky-700">→ {d.ngo_name}</span>
                    )}
                    <StatusBadge status={d.status} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
