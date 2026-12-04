import { useCallback, useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { AboutProject } from './pages/AboutProject';
import { DonationTracking } from './pages/DonationTracking';
import { DonorSection } from './pages/DonorSection';
import { HomeDashboard } from './pages/HomeDashboard';
import { ImpactDashboard } from './pages/ImpactDashboard';
import { NgoSection } from './pages/NgoSection';
import { VolunteerSection } from './pages/VolunteerSection';
import { api } from './services/api';
import type {
  AppPage,
  BackendMode,
  DashboardStats,
  DemoRole,
  Donation,
  DonationCreatePayload,
  Donor,
  NGO,
  Volunteer,
} from './types';

const EMPTY_STATS: DashboardStats = {
  total_donations: 0,
  available_donations: 0,
  completed_pickups: 0,
  strictly_completed: 0,
  total_meals_rescued: 0,
  total_meals_pledged: 0,
  estimated_food_kg_saved: 0,
  registered_ngos: 0,
  active_volunteers: 0,
  registered_donors: 0,
  status_breakdown: {},
  dietary_breakdown: {},
  donor_breakdown: [],
  ngo_breakdown: [],
};

export function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [activeRole, setActiveRole] = useState<DemoRole>('Admin');
  const [backendMode, setBackendMode] = useState<BackendMode>('local-browser');

  const [donors, setDonors] = useState<Donor[]>([]);
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [selectedDonationId, setSelectedDonationId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadAllData = useCallback(async () => {
    const [mode, donorList, ngoList, volunteerList, donationList, statsData] = await Promise.all([
      api.getMode(),
      api.getDonors(),
      api.getNgos(),
      api.getVolunteers(),
      api.getDonations(),
      api.getStats(),
    ]);
    setBackendMode(mode);
    setDonors(donorList);
    setNgos(ngoList);
    setVolunteers(volunteerList);
    setDonations(donationList);
    setStats(statsData);
  }, []);

  useEffect(() => {
    loadAllData().finally(() => setLoading(false));
  }, [loadAllData]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleNavigate = (page: AppPage, trackDonationId?: number) => {
    if (trackDonationId !== undefined) {
      setSelectedDonationId(trackDonationId);
    }
    setActivePage(page);
    if (page === 'donor') setActiveRole('Donor');
    else if (page === 'ngo') setActiveRole('NGO');
    else if (page === 'volunteer') setActiveRole('Volunteer');
    else if (page === 'dashboard') setActiveRole('Admin');
  };

  const handleCreateDonation = async (payload: DonationCreatePayload) => {
    const created = await api.createDonation(payload);
    await loadAllData();
    setSelectedDonationId(created.id);
    return created;
  };

  const handleAcceptDonation = async (donationId: number, ngoId: number) => {
    await api.acceptDonation(donationId, ngoId);
    await loadAllData();
  };

  const handleAssignVolunteer = async (donationId: number, volunteerId: number) => {
    await api.assignVolunteer(donationId, volunteerId);
    await loadAllData();
  };

  const handleMarkCollected = async (donationId: number) => {
    await api.markCollected(donationId);
    await loadAllData();
  };

  const handleMarkDelivered = async (donationId: number) => {
    await api.markDelivered(donationId);
    await loadAllData();
  };

  const handleCompleteDelivery = async (donationId: number) => {
    await api.completeDelivery(donationId);
    await loadAllData();
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await api.resetDemoData();
      await loadAllData();
      setSelectedDonationId(null);
      showToast('Sample data reset to initial Hyderabad demo records.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <Layout
      activePage={activePage}
      onNavigate={(page) => handleNavigate(page)}
      activeRole={activeRole}
      onRoleChange={setActiveRole}
      backendMode={backendMode}
      onResetDemo={handleResetDemo}
      resetting={resetting}
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 shadow-sm">
          {toast}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="text-center space-y-2">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
            <p className="text-sm font-medium text-slate-500">
              Loading Smart Community platform...
            </p>
          </div>
        </div>
      ) : (
        <>
          {activePage === 'dashboard' && (
            <HomeDashboard stats={stats} donations={donations} onNavigate={handleNavigate} />
          )}

          {activePage === 'donor' && (
            <DonorSection
              donors={donors}
              donations={donations}
              onCreateDonation={handleCreateDonation}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'ngo' && (
            <NgoSection
              ngos={ngos}
              donations={donations}
              onAcceptDonation={handleAcceptDonation}
              onCompleteDelivery={handleCompleteDelivery}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'volunteer' && (
            <VolunteerSection
              volunteers={volunteers}
              donations={donations}
              onAssignVolunteer={handleAssignVolunteer}
              onMarkCollected={handleMarkCollected}
              onMarkDelivered={handleMarkDelivered}
              onCompleteDelivery={handleCompleteDelivery}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'tracking' && (
            <DonationTracking
              donations={donations}
              selectedDonationId={selectedDonationId}
              onSelectDonation={setSelectedDonationId}
            />
          )}

          {activePage === 'impact' && <ImpactDashboard stats={stats} />}

          {activePage === 'about' && <AboutProject />}
        </>
      )}
    </Layout>
  );
}

export default App;
