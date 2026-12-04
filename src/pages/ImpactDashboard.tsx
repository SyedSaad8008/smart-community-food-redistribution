import React from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Leaf,
  Package,
  Users,
} from 'lucide-react';
import type { DashboardStats, DonationStatus } from '../types';

interface ImpactDashboardProps {
  stats: DashboardStats;
}

const PIPELINE_ORDER: Array<{ status: DonationStatus; barColor: string }> = [
  { status: 'Available', barColor: 'bg-emerald-500' },
  { status: 'Accepted', barColor: 'bg-sky-500' },
  { status: 'Pickup Assigned', barColor: 'bg-amber-500' },
  { status: 'Food Collected', barColor: 'bg-violet-500' },
  { status: 'Delivered', barColor: 'bg-teal-500' },
  { status: 'Completed', barColor: 'bg-green-700' },
];

export const ImpactDashboard: React.FC<ImpactDashboardProps> = ({ stats }) => {
  const maxDonorMeals = Math.max(
    1,
    ...stats.donor_breakdown.map((d) => Number(d.meals) || 0)
  );
  const maxNgoMeals = Math.max(
    1,
    ...stats.ngo_breakdown.map((n) => Number(n.meals) || 0)
  );

  const vegMeals = stats.dietary_breakdown['Vegetarian']?.meals ?? 0;
  const nonVegMeals = stats.dietary_breakdown['Non-Vegetarian']?.meals ?? 0;
  const mixedMeals = stats.dietary_breakdown['Mixed']?.meals ?? 0;
  const totalDietaryMeals = Math.max(1, vegMeals + nonVegMeals + mixedMeals);

  const vegPct = Math.round((vegMeals / totalDietaryMeals) * 100);
  const mixedPct = Math.round((mixedMeals / totalDietaryMeals) * 100);
  const nonVegPct = Math.max(0, 100 - vegPct - mixedPct);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const vegLen = (vegMeals / totalDietaryMeals) * circumference;
  const mixedLen = (mixedMeals / totalDietaryMeals) * circumference;
  const nonVegLen = (nonVegMeals / totalDietaryMeals) * circumference;

  const cards = [
    {
      label: 'Total Donations Posted',
      value: stats.total_donations,
      sub: `${stats.registered_donors} active community donors`,
      icon: Package,
    },
    {
      label: 'Total Completed Donations',
      value: stats.completed_pickups,
      sub: `${stats.strictly_completed} verified complete`,
      icon: CheckCircle2,
    },
    {
      label: 'Total Food Quantity Rescued',
      value: `${stats.total_meals_rescued} meals`,
      sub: `${stats.total_meals_pledged} meals across all listings`,
      icon: Leaf,
    },
    {
      label: 'Estimated Meals Saved',
      value: stats.total_meals_rescued,
      sub: `~${stats.estimated_food_kg_saved} kg edible food diverted`,
      icon: HeartHandshake,
    },
    {
      label: 'Participating NGOs',
      value: stats.registered_ngos,
      sub: 'Verified Hyderabad shelters',
      icon: Building2,
    },
    {
      label: 'Active Volunteers',
      value: stats.active_volunteers,
      sub: 'Dedicated pickup & delivery heroes',
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Community Impact Dashboard</h2>
          <p className="text-sm text-slate-600">
            Live metrics and redistribution analytics calculated directly from the database.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800">
          <Award className="h-4 w-4 text-emerald-600" />
          Zero-Waste Community Impact
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-emerald-800">{card.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pipeline Breakdown */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Donations by Workflow Stage</h3>
            <p className="text-xs text-slate-500">
              Distribution of current donations across all 6 lifecycle states
            </p>
          </div>
          <div className="space-y-3">
            {PIPELINE_ORDER.map((item) => {
              const entry = stats.status_breakdown[item.status] ?? { count: 0, meals: 0 };
              const pct =
                stats.total_donations > 0
                  ? Math.round((entry.count / stats.total_donations) * 100)
                  : 0;
              return (
                <div key={item.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{item.status}</span>
                    <span className="font-bold text-slate-900">
                      {entry.count} donations ({entry.meals} meals)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.barColor} transition-all duration-300`}
                      style={{ width: `${Math.max(pct, entry.count > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dietary Donut Chart */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Meals by Dietary Category</h3>
            <p className="text-xs text-slate-500">
              Breakdown of Vegetarian, Mixed, and Non-Vegetarian food posted
            </p>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative flex items-center justify-center">
              <svg width="144" height="144" viewBox="0 0 144 144" className="-rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="18"
                />
                {vegMeals > 0 && (
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="18"
                    strokeDasharray={`${vegLen} ${circumference}`}
                    strokeDashoffset={0}
                  />
                )}
                {mixedMeals > 0 && (
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="18"
                    strokeDasharray={`${mixedLen} ${circumference}`}
                    strokeDashoffset={-vegLen}
                  />
                )}
                {nonVegMeals > 0 && (
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="18"
                    strokeDasharray={`${nonVegLen} ${circumference}`}
                    strokeDashoffset={-(vegLen + mixedLen)}
                  />
                )}
              </svg>
              <div className="absolute text-center">
                <p className="text-xl font-extrabold text-slate-900">{stats.total_meals_pledged}</p>
                <p className="text-[11px] font-medium text-slate-500">Total Meals</p>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-semibold text-emerald-900">
                  <span className="h-3 w-3 rounded-full bg-emerald-600" />
                  Vegetarian
                </span>
                <span className="font-bold text-emerald-900">
                  {vegMeals} meals ({vegPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-semibold text-amber-900">
                  <span className="h-3 w-3 rounded-full bg-amber-500" />
                  Mixed
                </span>
                <span className="font-bold text-amber-900">
                  {mixedMeals} meals ({mixedPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-semibold text-rose-900">
                  <span className="h-3 w-3 rounded-full bg-rose-600" />
                  Non-Vegetarian
                </span>
                <span className="font-bold text-rose-900">
                  {nonVegMeals} meals ({nonVegPct}%)
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Donors & NGOs Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">Meals Posted by Donor</h3>
          <div className="space-y-3">
            {stats.donor_breakdown.map((donor) => {
              const pct = Math.round((donor.meals / maxDonorMeals) * 100);
              return (
                <div key={donor.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{donor.name}</span>
                    <span className="font-bold text-emerald-700">
                      {donor.meals} meals ({donor.count} posts)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${Math.max(pct, 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">Meals Allocated by NGO / Shelter</h3>
          <div className="space-y-3">
            {stats.ngo_breakdown.map((ngo) => {
              const pct = Math.round((ngo.meals / maxNgoMeals) * 100);
              return (
                <div key={ngo.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{ngo.name}</span>
                    <span className="font-bold text-sky-700">
                      {ngo.meals} meals ({ngo.count} claimed)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-600 transition-all duration-300"
                      style={{ width: `${Math.max(pct, ngo.meals > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
