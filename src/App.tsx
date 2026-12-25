import {useCallback, useEffect, useState} from 'react';
import {BottomNav} from './components/BottomNav';
import {CleanupJobsView} from './components/CleanupJobsView';
import {HeatSafetyView} from './components/HeatSafetyView';
import {KarachiMapCanvas} from './components/KarachiMapCanvas';
import {ReportGarbageView} from './components/ReportGarbageView';
import {COOLING_POINTS, INITIAL_JOBS} from './data/seedData';
import type {AppTab, CleanupJob, SelectedPinRef} from './types';

const STORAGE_KEY = 'heatclean_karachi_jobs_v1';

function loadStoredJobs(): CleanupJob[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_JOBS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as CleanupJob[];
    }
    return INITIAL_JOBS;
  } catch {
    return INITIAL_JOBS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('map');
  const [jobs, setJobs] = useState<CleanupJob[]>(loadStoredJobs);
  const [selectedPin, setSelectedPin] = useState<SelectedPinRef>({
    kind: 'job',
    id: INITIAL_JOBS[0].id,
  });
  const [focusedJobId, setFocusedJobId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch {
      // Ignore storage quota errors (e.g., large data-URL images)
    }
  }, [jobs]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleAdvanceStatus = useCallback(
    (jobId: string) => {
      const nowTime = new Date().toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
      setJobs((prev) =>
        prev.map((job) => {
          if (job.id !== jobId) return job;
          if (job.status === 'open') {
            notify(`Claimed: ${job.title}`);
            return {...job, status: 'claimed', claimedBy: 'Your Crew'};
          }
          if (job.status === 'claimed') {
            notify(`Marked clean: ${job.title}`);
            return {...job, status: 'done', cleanedAt: nowTime};
          }
          return job;
        }),
      );
      setSelectedPin({kind: 'job', id: jobId});
    },
    [notify],
  );

  const handleSubmitJob = useCallback(
    (newJob: CleanupJob) => {
      setJobs((prev) => [newJob, ...prev]);
      setSelectedPin({kind: 'job', id: newJob.id});
      setFocusedJobId(newJob.id);
      setActiveTab('jobs');
      notify(`Report posted for ${newJob.neighborhood}`);
    },
    [notify],
  );

  const handleOpenJobs = useCallback((jobId?: string) => {
    if (jobId) {
      setFocusedJobId(jobId);
    }
    setActiveTab('jobs');
  }, []);

  const handleLocateJobOnMap = useCallback((jobId: string) => {
    setSelectedPin({kind: 'job', id: jobId});
    setFocusedJobId(jobId);
    setActiveTab('map');
  }, []);

  const handleSelectCoolingOnMap = useCallback((pointId: string) => {
    setSelectedPin({kind: 'cooling', id: pointId});
    setActiveTab('map');
  }, []);

  const openJobCount = jobs.filter((j) => j.status === 'open').length;

  const activeRightPanelContent =
    activeTab === 'report' ? (
      <ReportGarbageView onSubmitJob={handleSubmitJob} onNotify={notify} />
    ) : activeTab === 'heat' ? (
      <HeatSafetyView
        coolingPoints={COOLING_POINTS}
        onSelectCoolingOnMap={handleSelectCoolingOnMap}
      />
    ) : (
      <CleanupJobsView
        jobs={jobs}
        focusedJobId={focusedJobId}
        onAdvanceStatus={handleAdvanceStatus}
        onLocateOnMap={handleLocateJobOnMap}
      />
    );

  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface">
      {/* Mobile / Tablet Layout (< lg): Exact Stitch single-screen experience */}
      <div className="lg:hidden relative min-h-screen w-full max-w-md mx-auto bg-light-surface flex flex-col">
        <div className="flex-1">
          {activeTab === 'map' && (
            <KarachiMapCanvas
              jobs={jobs}
              coolingPoints={COOLING_POINTS}
              selectedPin={selectedPin}
              onSelectPin={setSelectedPin}
              onOpenReport={() => setActiveTab('report')}
              onOpenHeat={() => setActiveTab('heat')}
              onOpenJobs={handleOpenJobs}
              onNotify={notify}
            />
          )}
          {activeTab === 'report' && (
            <ReportGarbageView onSubmitJob={handleSubmitJob} onNotify={notify} />
          )}
          {activeTab === 'jobs' && (
            <CleanupJobsView
              jobs={jobs}
              focusedJobId={focusedJobId}
              onAdvanceStatus={handleAdvanceStatus}
              onLocateOnMap={handleLocateJobOnMap}
            />
          )}
          {activeTab === 'heat' && (
            <HeatSafetyView
              coolingPoints={COOLING_POINTS}
              onSelectCoolingOnMap={handleSelectCoolingOnMap}
            />
          )}
        </div>

        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          openJobCount={openJobCount}
          className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-30"
        />
      </div>

      {/* Desktop Split Layout (>= lg): Live Karachi Map + Active Stitch Panel */}
      <div className="hidden lg:flex h-screen w-full overflow-hidden">
        <section className="flex-1 min-w-0 h-full relative" aria-label="Karachi interactive map">
          <KarachiMapCanvas
            jobs={jobs}
            coolingPoints={COOLING_POINTS}
            selectedPin={selectedPin}
            onSelectPin={setSelectedPin}
            onOpenReport={() => setActiveTab('report')}
            onOpenHeat={() => setActiveTab('heat')}
            onOpenJobs={handleOpenJobs}
            onNotify={notify}
            isDesktopSplit
          />
        </section>

        <aside className="w-[430px] shrink-0 h-full border-l border-light-outline-variant bg-light-surface flex flex-col">
          <div className="flex-1 overflow-y-auto">{activeRightPanelContent}</div>
          <BottomNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            openJobCount={openJobCount}
            className="shrink-0 z-30"
          />
        </aside>
      </div>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-gutter-lg py-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface text-label-sm shadow-lg whitespace-nowrap pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
