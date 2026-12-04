import React from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  HandHeart,
  PackageCheck,
  Truck,
  Utensils,
} from 'lucide-react';
import type { Donation, DonationStatus } from '../types';
import { formatShortTime } from './StatusBadge';

const STEPS: Array<{
  status: DonationStatus;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  timeKey: keyof Donation;
}> = [
  {
    status: 'Available',
    label: 'Available',
    subtitle: 'Surplus food posted by donor',
    icon: Utensils,
    timeKey: 'created_at',
  },
  {
    status: 'Accepted',
    label: 'Accepted',
    subtitle: 'Claimed by NGO / Shelter',
    icon: HandHeart,
    timeKey: 'accepted_at',
  },
  {
    status: 'Pickup Assigned',
    label: 'Pickup Assigned',
    subtitle: 'Volunteer accepted pickup',
    icon: ClipboardCheck,
    timeKey: 'assigned_at',
  },
  {
    status: 'Food Collected',
    label: 'Food Collected',
    subtitle: 'Picked up from donor location',
    icon: PackageCheck,
    timeKey: 'collected_at',
  },
  {
    status: 'Delivered',
    label: 'Delivered',
    subtitle: 'Reached destination NGO',
    icon: Truck,
    timeKey: 'delivered_at',
  },
  {
    status: 'Completed',
    label: 'Completed',
    subtitle: 'Confirmed & distributed',
    icon: CheckCircle2,
    timeKey: 'completed_at',
  },
];

export const Timeline: React.FC<{ donation: Donation }> = ({ donation }) => {
  const currentIndex = STEPS.findIndex((s) => s.status === donation.status);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {STEPS.map((step, idx) => {
          const isReached = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;
          const timestamp = donation[step.timeKey] as string | null;

          let detailLine = step.subtitle;
          if (step.status === 'Available') detailLine = donation.donor_name;
          if (step.status === 'Accepted' && donation.ngo_name) detailLine = donation.ngo_name;
          if (step.status === 'Pickup Assigned' && donation.volunteer_name) {
            detailLine = `Volunteer: ${donation.volunteer_name}`;
          }

          return (
            <div
              key={step.status}
              className={`relative rounded-xl border p-3.5 transition-all ${
                isCurrent
                  ? 'border-emerald-500 bg-emerald-50/70 shadow-sm ring-2 ring-emerald-500/20'
                  : isReached
                  ? 'border-emerald-200 bg-white'
                  : 'border-slate-200 bg-slate-50/70 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    isReached
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-bold text-slate-400">0{idx + 1}</span>
              </div>
              <p className="mt-2.5 text-sm font-semibold text-slate-900">{step.label}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{detailLine}</p>
              <p className="mt-2 text-[11px] font-medium text-emerald-700">
                {isReached ? formatShortTime(timestamp) : 'Waiting'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
