import React from 'react';
import type { DietaryType, DonationStatus } from '../types';

const STATUS_STYLES: Record<DonationStatus, string> = {
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Accepted: 'bg-sky-50 text-sky-700 border-sky-200',
  'Pickup Assigned': 'bg-amber-50 text-amber-800 border-amber-200',
  'Food Collected': 'bg-violet-50 text-violet-700 border-violet-200',
  Delivered: 'bg-teal-50 text-teal-700 border-teal-200',
  Completed: 'bg-green-100 text-green-800 border-green-300',
};

const DIETARY_STYLES: Record<DietaryType, string> = {
  Vegetarian: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Non-Vegetarian': 'bg-rose-50 text-rose-700 border-rose-200',
  Mixed: 'bg-amber-50 text-amber-800 border-amber-200',
};

export const StatusBadge: React.FC<{ status: DonationStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
      STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status}
  </span>
);

export const DietaryBadge: React.FC<{ type: DietaryType }> = ({ type }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
      DIETARY_STYLES[type] || 'bg-slate-100 text-slate-700 border-slate-200'
    }`}
  >
    <span
      className={`h-2 w-2 rounded-sm ${
        type === 'Vegetarian'
          ? 'bg-emerald-600'
          : type === 'Non-Vegetarian'
          ? 'bg-rose-600'
          : 'bg-amber-500'
      }`}
    />
    {type}
  </span>
);

export function formatShortTime(iso: string | null): string {
  if (!iso) return 'Pending';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
