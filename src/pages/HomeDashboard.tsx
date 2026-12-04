import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  Package,
  Sparkles,
  Truck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type { AppPage, DashboardStats, Donation } from '../types';
import { DietaryBadge, StatusBadge, formatShortTime } from '../components/StatusBadge';

interface HomeDashboardProps {
  stats: DashboardStats;
  donations: Donation[];
  onNavigate: (page: AppPage, trackDonationId?: number) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  stats,
  donations,
  onNavigate,
}) => {
  const kpis = [
    {
      label: 'Total Food Donations',
      value: stats.total_donations,
      sub: `${stats.total_meals_pledged} total meals logged`,
      icon: Package,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Available Donations',
      value: stats.available_donations,
      sub: 'Ready for NGO claim',
      icon: UtensilsCrossed,
      accent: 'bg-green-50 text-green-700',
    },
    {
      label: 'Completed Pickups',
      value: stats.completed_pickups,
      sub: 'Delivered & verified',
      icon: CheckCircle2,
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Total Meals Rescued',
      value: stats.total_meals_rescued,
      sub: `~${stats.estimated_food_kg_saved} kg food saved`,
      icon: HeartHandshake,
      accent: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'Registered NGOs',
      value: stats.registered_ngos,
      sub: 'Verified Hyderabad shelters',
      icon: Building2,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Active Volunteers',
      value: stats.active_volunteers,
      sub: 'Ready for local dispatch',
      icon: Users,
      accent: 'bg-amber-50 text-amber-700',
    },
  ];

  const recentDonations = donations.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-900 p-6 text-white shadow-md sm:p-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100">
              <Sparkles className="h-3.5 w-3.5" />
              Smart • Local • Fast
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Smart Community Food Surplus Redistribution
            </h2>
            <p className="text-sm text-emerald-100/90 sm:text-base">
              Turn surplus meals from college cafeterias, restaurants, and events into timely
              nourishment for local shelters and NGOs across Hyderabad.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={() => onNavigate('donor')}
              className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-800 shadow hover:bg-emerald-50 transition-colors"
            >
              <UtensilsCrossed className="h-4 w-4" />
              Donate Food
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ngo')}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow hover:bg-emerald-400 transition-colors"
            >
              <Building2 className="h-4 w-4" />
              Find Food
            </button>
            <button
              type="button"
              onClick={() => onNavigate('volunteer')}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-950/50 border border-emerald-400/30 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-950/75 transition-colors"
            >
              <Truck className="h-4 w-4" />
              Manage Pickups
            </button>
            <button
              type="button"
              onClick={() => onNavigate('impact')}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-950/50 border border-emerald-400/30 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-950/75 transition-colors"
            >
              <BarChart3 className="h-4 w-4" />
              View Impact
            </button>
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">{kpi.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${kpi.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Demo Guide */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-sm font-bold text-emerald-950">
              Live Demonstration Flow (5 Easy Steps)
            </h3>
            <p className="text-xs text-emerald-800">
              Switch roles in the top bar or click the steps below to walk through the complete
              end-to-end food rescue cycle.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('donor')}
              className="rounded-lg bg-white px-3 py-1.5 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              1. Post Donation
            </button>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
            <button
              type="button"
              onClick={() => onNavigate('ngo')}
              className="rounded-lg bg-white px-3 py-1.5 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              2. NGO Accepts
            </button>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
            <button
              type="button"
              onClick={() => onNavigate('volunteer')}
              className="rounded-lg bg-white px-3 py-1.5 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              3. Volunteer Collects &amp; Delivers
            </button>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
            <button
              type="button"
              onClick={() => onNavigate('tracking')}
              className="rounded-lg bg-white px-3 py-1.5 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              4. Track Timeline
            </button>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
            <button
              type="button"
              onClick={() => onNavigate('impact')}
              className="rounded-lg bg-white px-3 py-1.5 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              5. Updated Impact
            </button>
          </div>
        </div>
      </section>

      {/* Recent Donation Activity */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Donation Activity</h3>
            <p className="text-xs text-slate-500">
              Latest surplus food postings and real-time redistribution progress
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tracking')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
          >
            Track All
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {recentDonations.map((d) => (
            <div
              key={d.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {d.donation_code}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{d.food_name}</h4>
                  <DietaryBadge type={d.dietary_type} />
                  <StatusBadge status={d.status} />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="font-medium text-slate-800">
                    {d.quantity} {d.quantity_unit}
                  </span>
                  <span>Donor: {d.donor_name}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {d.pickup_location}
                  </span>
                  {d.ngo_name && (
                    <span className="text-sky-700 font-medium">NGO: {d.ngo_name}</span>
                  )}
                  {d.volunteer_name && (
                    <span className="text-amber-700 font-medium">
                      Volunteer: {d.volunteer_name}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {formatShortTime(d.created_at)}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('tracking', d.id)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                >
                  Track Progress
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
