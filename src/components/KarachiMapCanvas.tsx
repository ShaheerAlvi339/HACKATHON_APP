import {useState} from 'react';
import {HEAT_DATA} from '../data/seedData';
import type {CleanupJob, CoolingPoint, PinTone, SelectedPinRef} from '../types';

interface KarachiMapCanvasProps {
  jobs: CleanupJob[];
  coolingPoints: CoolingPoint[];
  selectedPin: SelectedPinRef;
  onSelectPin: (pin: SelectedPinRef) => void;
  onOpenReport: () => void;
  onOpenHeat: () => void;
  onOpenJobs: (focusJobId?: string) => void;
  onNotify: (message: string) => void;
  isDesktopSplit?: boolean;
}

function getPinDetails(
  selectedPin: SelectedPinRef,
  jobs: CleanupJob[],
  coolingPoints: CoolingPoint[],
): {
  title: string;
  status: string;
  desc: string;
  tone: PinTone;
  actionLabel: string;
  target: 'jobs' | 'heat';
  targetId?: string;
} {
  if (selectedPin.kind === 'job') {
    const job = jobs.find((j) => j.id === selectedPin.id) ?? jobs[0];
    if (job) {
      if (job.status === 'done') {
        return {
          title: job.title,
          status: `Cleaned · Ho Gaya`,
          desc: job.cleanedAt ? `Cleared today at ${job.cleanedAt}` : 'Cleanup completed',
          tone: 'primary',
          actionLabel: 'Dekhein',
          target: 'jobs',
          targetId: job.id,
        };
      }
      if (job.status === 'claimed') {
        return {
          title: job.title,
          status: `Claimed · ${job.claimedBy ?? 'Crew Assigned'}`,
          desc: job.description,
          tone: 'caution',
          actionLabel: 'Dekhein',
          target: 'jobs',
          targetId: job.id,
        };
      }
      return {
        title: job.title,
        status: `New Report · Urgency ${job.urgencyScore}/5`,
        desc: job.description,
        tone: 'error',
        actionLabel: 'Dekhein',
        target: 'jobs',
        targetId: job.id,
      };
    }
  }

  const cooling =
    selectedPin.kind === 'cooling'
      ? coolingPoints.find((c) => c.id === selectedPin.id)
      : undefined;
  if (cooling) {
    return {
      title: cooling.title,
      status:
        cooling.kind === 'water'
          ? `Paani Point · ${cooling.distanceLabel}`
          : `Chhaon · ${cooling.distanceLabel}`,
      desc: cooling.mapDesc,
      tone: cooling.kind === 'water' ? 'water' : 'shade',
      actionLabel: 'Dekhein',
      target: 'heat',
    };
  }

  return {
    title: 'Gulshan Block 13D Corner',
    status: 'New Report · Urgency 5/5',
    desc: 'Plastic & household bags near wall',
    tone: 'error',
    actionLabel: 'Dekhein',
    target: 'jobs',
  };
}

function getToneClass(tone: PinTone): string {
  switch (tone) {
    case 'error':
      return 'text-light-error';
    case 'caution':
      return 'text-caution';
    case 'water':
      return 'text-water';
    case 'primary':
    case 'shade':
      return 'text-light-primary';
  }
}

export function KarachiMapCanvas({
  jobs,
  coolingPoints,
  selectedPin,
  onSelectPin,
  onOpenReport,
  onOpenHeat,
  onOpenJobs,
  onNotify,
  isDesktopSplit = false,
}: KarachiMapCanvasProps) {
  const [centeredPulse, setCenteredPulse] = useState(false);

  const activeDetails = getPinDetails(selectedPin, jobs, coolingPoints);

  const handleRecenter = () => {
    setCenteredPulse(true);
    const gulshan = jobs.find((j) => j.id === 'job-gulshan-13d') ?? jobs[0];
    if (gulshan) {
      onSelectPin({kind: 'job', id: gulshan.id});
    }
    onNotify('Map centered on Gulshan-e-Iqbal, Block 13D');
    window.setTimeout(() => setCenteredPulse(false), 700);
  };

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[#EEF4EC] ${
        isDesktopSplit ? 'h-full min-h-screen w-full' : 'min-h-screen w-full pb-20'
      }`}
    >
      {/* Full-bleed Vector Map of Karachi Neighborhoods */}
      <svg
        viewBox="0 0 390 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        aria-label="Map of Karachi showing garbage reports, water points, and shade points"
      >
        <rect width="390" height="800" fill="#EEF4EC" />
        {/* Neighborhood Parks / Green Zones */}
        <rect x="28" y="135" width="96" height="72" rx="14" fill="#D5EBDD" />
        <rect x="248" y="385" width="110" height="86" rx="16" fill="#D5EBDD" />
        <rect x="34" y="495" width="84" height="64" rx="14" fill="#D5EBDD" />
        {/* Arabian Sea Coastline (Clifton / South-West corner) */}
        <path
          d="M0 665 Q110 640 195 705 T390 720 L390 800 L0 800 Z"
          fill="#D1E4FF"
        />
        {/* City Blocks */}
        <rect x="142" y="128" width="88" height="68" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="246" y="128" width="112" height="84" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="28" y="232" width="102" height="88" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="148" y="232" width="82" height="104" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="248" y="242" width="110" height="114" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="28" y="346" width="102" height="118" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="148" y="362" width="84" height="108" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="138" y="495" width="96" height="94" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        <rect x="252" y="495" width="106" height="94" rx="10" fill="#FFFFFF" stroke="#DAE5DB" strokeWidth="1.5" />
        {/* Major Karachi Arteries */}
        <path d="M0 218 L390 218" stroke="#FFFFFF" strokeWidth="12" />
        <path d="M0 218 L390 218" stroke="#BEC9BF" strokeWidth="1.5" />
        <path d="M0 348 L390 326" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M0 348 L390 326" stroke="#BEC9BF" strokeWidth="1.5" />
        <path d="M0 482 L390 482" stroke="#FFFFFF" strokeWidth="12" />
        <path d="M0 482 L390 482" stroke="#BEC9BF" strokeWidth="1.5" />
        <path d="M138 0 L138 660" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M138 0 L138 660" stroke="#BEC9BF" strokeWidth="1.5" />
        <path d="M238 0 L238 680" stroke="#FFFFFF" strokeWidth="12" />
        <path d="M238 0 L238 680" stroke="#BEC9BF" strokeWidth="1.5" />
        {/* Subtle Sea label */}
        <text x="155" y="762" fontFamily="Instrument Sans, sans-serif" fontSize="10" fontWeight="600" fill="#0061A4" opacity="0.65">
          ARABIAN SEA
        </text>
        {/* Road & Area Labels */}
        <text x="150" y="214" fontFamily="Instrument Sans, sans-serif" fontSize="10" fontWeight="600" fill="#3F4942">
          UNIVERSITY RD
        </text>
        <text x="150" y="478" fontFamily="Instrument Sans, sans-serif" fontSize="10" fontWeight="600" fill="#3F4942">
          SHAHRAH-E-FAISAL
        </text>
        <text x="40" y="175" fontFamily="Wix Madefor Display, sans-serif" fontSize="11" fontWeight="700" fill="#173626">
          GULSHAN 13D
        </text>
        <text x="262" y="295" fontFamily="Wix Madefor Display, sans-serif" fontSize="11" fontWeight="700" fill="#3F4942">
          BAHADURABAD
        </text>
        <text x="44" y="405" fontFamily="Wix Madefor Display, sans-serif" fontSize="11" fontWeight="700" fill="#3F4942">
          SADDAR
        </text>
        <text x="268" y="545" fontFamily="Wix Madefor Display, sans-serif" fontSize="11" fontWeight="700" fill="#3F4942">
          CLIFTON
        </text>
      </svg>

      {/* Top Overlay: Brand Pill + Heat Warning Banner */}
      <header className="relative z-20 p-page-margin flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
            <span
              className="material-symbols-outlined text-title-md text-light-primary icon-filled"
              aria-hidden="true"
            >
              eco
            </span>
            <span className="font-title text-title-md text-light-on-surface whitespace-nowrap">
              HeatClean
            </span>
            <span className="text-label-sm text-light-on-surface-variant whitespace-nowrap">
              Karachi
            </span>
          </div>

          <button
            type="button"
            onClick={handleRecenter}
            aria-label="Center map on my location"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low active:scale-95 transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className={`material-symbols-outlined text-title-md text-light-primary transition-transform duration-200 ${
                centeredPulse ? 'scale-125' : ''
              }`}
              aria-hidden="true"
            >
              my_location
            </span>
          </button>
        </div>

        {/* Heat Warning Banner */}
        <button
          type="button"
          onClick={onOpenHeat}
          role="alert"
          className="w-full text-left flex items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-caution-container text-on-caution-container border border-light-outline-variant shadow-sm hover:brightness-[0.98] transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caution"
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span
              className="material-symbols-outlined text-title-md shrink-0 icon-filled"
              aria-hidden="true"
            >
              wb_sunny
            </span>
            <span className="text-label-lg tabular-nums leading-tight">
              {HEAT_DATA.bannerText}
            </span>
          </div>
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
            chevron_right
          </span>
        </button>
      </header>

      {/* Interactive Map Pins Layer */}
      <div className="relative z-10 flex-1 min-h-[360px] w-full">
        {jobs.map((job) => {
          const isSelected = selectedPin.kind === 'job' && selectedPin.id === job.id;
          const colorClass =
            job.status === 'open'
              ? 'bg-light-error text-light-on-error'
              : job.status === 'claimed'
                ? 'bg-caution text-on-caution'
                : 'bg-light-primary text-light-on-primary';
          const tailColorClass =
            job.status === 'open'
              ? 'bg-light-error'
              : job.status === 'claimed'
                ? 'bg-caution'
                : 'bg-light-primary';
          const iconName =
            job.status === 'open'
              ? 'delete'
              : job.status === 'claimed'
                ? 'cleaning_services'
                : 'check_circle';

          return (
            <button
              key={job.id}
              type="button"
              onClick={() => onSelectPin({kind: 'job', id: job.id})}
              aria-label={`${job.status} garbage report at ${job.title}`}
              aria-pressed={isSelected}
              style={{left: `${job.mapX}%`, top: `${job.mapY}%`}}
              className={`absolute -translate-x-1/2 -translate-y-full flex flex-col items-center transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full ${
                isSelected ? 'scale-115 z-20' : 'hover:scale-105 z-10'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-light-surface-container-lowest shadow-md ${colorClass} ${
                  isSelected ? 'ring-4 ring-light-on-surface/20' : ''
                }`}
              >
                <span
                  className="material-symbols-outlined text-title-md icon-filled"
                  aria-hidden="true"
                >
                  {iconName}
                </span>
              </span>
              <span
                className={`w-2.5 h-2.5 -mt-1 rotate-45 border-r border-b border-light-surface-container-lowest ${tailColorClass}`}
                aria-hidden="true"
              />
            </button>
          );
        })}

        {coolingPoints.map((point) => {
          const isSelected = selectedPin.kind === 'cooling' && selectedPin.id === point.id;
          const colorClass =
            point.kind === 'water'
              ? 'bg-water text-on-water'
              : 'bg-light-primary-container text-light-on-primary-container';
          const iconName = point.kind === 'water' ? 'water_drop' : 'park';

          return (
            <button
              key={point.id}
              type="button"
              onClick={() => onSelectPin({kind: 'cooling', id: point.id})}
              aria-label={`${point.kind === 'water' ? 'Water' : 'Shade'} point at ${point.title}`}
              aria-pressed={isSelected}
              style={{left: `${point.mapX}%`, top: `${point.mapY}%`}}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-full border-2 border-light-surface-container-lowest shadow-md transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${colorClass} ${
                isSelected ? 'scale-115 z-20 ring-4 ring-light-on-surface/20' : 'hover:scale-105 z-10'
              }`}
            >
              <span
                className="material-symbols-outlined text-title-md icon-filled"
                aria-hidden="true"
              >
                {iconName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Map Controls: Compact Legend + Selected Pin Sheet + Floating Report Button */}
      <section className="relative z-20 px-page-margin pb-gutter-lg flex flex-col gap-gutter-md">
        {/* Small Legend */}
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm shadow-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="w-3 h-3 rounded-full bg-light-error" aria-hidden="true" />
            <span className="text-label-sm text-light-on-surface">New</span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="w-3 h-3 rounded-full bg-caution" aria-hidden="true" />
            <span className="text-label-sm text-light-on-surface">Claimed</span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="w-3 h-3 rounded-full bg-light-primary" aria-hidden="true" />
            <span className="text-label-sm text-light-on-surface">Cleaned</span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-body-md text-water icon-filled"
              aria-hidden="true"
            >
              water_drop
            </span>
            <span className="text-label-sm text-light-on-surface">Paani</span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-body-md text-light-primary-container icon-filled"
              aria-hidden="true"
            >
              park
            </span>
            <span className="text-label-sm text-light-on-surface">Chhaon</span>
          </div>
        </div>

        {/* Selected Pin Preview Card */}
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className={`text-label-sm ${getToneClass(activeDetails.tone)}`}>
              {activeDetails.status}
            </span>
            <h2 className="font-title text-title-md text-light-on-surface truncate">
              {activeDetails.title}
            </h2>
            <p className="text-body-md text-light-on-surface-variant truncate">
              {activeDetails.desc}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              activeDetails.target === 'heat'
                ? onOpenHeat()
                : onOpenJobs(activeDetails.targetId)
            }
            className="shrink-0 inline-flex items-center justify-center min-h-10 px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label hover:bg-light-surface-variant transition-colors duration-state-change whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="text-label-sm">{activeDetails.actionLabel}</span>
          </button>
        </div>

        {/* Big Floating Report Garbage Button */}
        <button
          type="button"
          onClick={onOpenReport}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-14 px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label shadow-lg hover:bg-light-primary-container active:scale-[0.98] transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            add_a_photo
          </span>
          <span className="text-label-lg whitespace-nowrap">Report Karo · Report Garbage</span>
        </button>
      </section>
    </div>
  );
}
