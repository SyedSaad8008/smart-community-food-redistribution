import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  HeartHandshake,
  Home,
  Info,
  Leaf,
  MapPin,
  Menu,
  RotateCcw,
  ShieldCheck,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { AppPage, BackendMode, DemoRole } from '../types';

interface LayoutProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  activeRole: DemoRole;
  onRoleChange: (role: DemoRole) => void;
  backendMode: BackendMode;
  onResetDemo: () => void;
  resetting: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}> = [
  { id: 'dashboard', label: 'Home Dashboard', icon: Home },
  { id: 'donor', label: 'Food Donor', icon: UtensilsCrossed },
  { id: 'ngo', label: 'NGO / Shelter', icon: Building2 },
  { id: 'volunteer', label: 'Volunteer Pickups', icon: Truck },
  { id: 'tracking', label: 'Donation Tracking', icon: MapPin },
  { id: 'impact', label: 'Impact Dashboard', icon: BarChart3 },
  { id: 'about', label: 'About Project', icon: Info },
];

const ROLES: Array<{ id: DemoRole; label: string; targetPage: AppPage }> = [
  { id: 'Donor', label: 'Donor', targetPage: 'donor' },
  { id: 'NGO', label: 'NGO', targetPage: 'ngo' },
  { id: 'Volunteer', label: 'Volunteer', targetPage: 'volunteer' },
  { id: 'Admin', label: 'Admin', targetPage: 'dashboard' },
];

export const Layout: React.FC<LayoutProps> = ({
  activePage,
  onNavigate,
  activeRole,
  onRoleChange,
  backendMode,
  onResetDemo,
  resetting,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleRoleSelect = (role: DemoRole, targetPage: AppPage) => {
    onRoleChange(role);
    onNavigate(targetPage);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 transform bg-white border-r border-slate-200 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 flex flex-col justify-between ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand */}
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
            <button
              type="button"
              onClick={() => {
                onNavigate('dashboard');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 text-left"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <Leaf className="h-6 w-6" />
              </div>
              <div>
                <div className="text-base font-bold tracking-tight text-slate-900">
                  Smart Community
                </div>
                <div className="text-xs font-semibold text-emerald-700">
                  Smart • Local • Fast
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Nav links */}
          <nav className="space-y-1 px-3 py-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Info & Reset */}
        <div className="border-t border-slate-100 p-4 space-y-3">
          <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
              <HeartHandshake className="h-4 w-4 text-emerald-600" />
              Team NUTRINEX (#6)
            </div>
            <p className="mt-1 text-[11px] text-emerald-800/80">
              CSE-D • Section B2 • Hyderabad Surplus Food Network
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {backendMode === 'fastapi-sqlite'
                ? 'FastAPI + SQLite Connected'
                : 'Local Offline Engine Active'}
            </div>
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            disabled={resetting}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 transition-colors"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
            {resetting ? 'Resetting Sample Data...' : 'Reset Sample Data'}
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Demo Role Selector */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-sm font-bold text-slate-900 sm:text-base">
                  Food Surplus Redistribution Platform
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Connecting donors, NGOs &amp; volunteers across Hyderabad
                </p>
              </div>
            </div>

            {/* Demo Role Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mr-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span className="hidden sm:inline">Demo Role:</span>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                {ROLES.map((role) => {
                  const selected = activeRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleRoleSelect(role.id, role.targetPage)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all sm:px-3 ${
                        selected
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
