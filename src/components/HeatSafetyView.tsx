import {useState} from 'react';
import {HEAT_DATA} from '../data/seedData';
import type {CoolingPoint} from '../types';

interface HeatSafetyViewProps {
  coolingPoints: CoolingPoint[];
  onSelectCoolingOnMap: (pointId: string) => void;
}

type CoolingFilter = 'all' | 'water' | 'shade';

export function HeatSafetyView({
  coolingPoints,
  onSelectCoolingOnMap,
}: HeatSafetyViewProps) {
  const [filter, setFilter] = useState<CoolingFilter>('all');

  const filteredPoints = coolingPoints.filter((point) =>
    filter === 'all' ? true : point.kind === filter,
  );

  return (
    <div className="min-h-full bg-light-surface flex flex-col">
      {/* Top Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm sticky top-0 z-20">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Garmi Se Bachao
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Heat Safety · Karachi
          </p>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container shrink-0">
          <span
            className="material-symbols-outlined text-body-md icon-filled"
            aria-hidden="true"
          >
            warning
          </span>
          <span className="text-label-sm whitespace-nowrap">{HEAT_DATA.level}</span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {/* Current Temperature & Heat Level Card */}
        <section
          aria-label="Current Karachi temperature and heat level"
          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
        >
          <div className="flex items-center justify-between gap-gutter-md">
            <div>
              <span className="text-label-sm text-light-on-surface-variant">
                Aaj Ka Darja Hararat · Now
              </span>
              <div className="flex items-baseline gap-gutter-sm mt-gutter-xs">
                <span className="font-display text-display-lg-mobile text-light-error tabular-nums">
                  {HEAT_DATA.temperatureC}°C
                </span>
                <span className="text-body-md text-light-on-surface-variant tabular-nums">
                  Feels like {HEAT_DATA.feelsLikeC}°C
                </span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-headline-lg icon-filled"
                aria-hidden="true"
              >
                wb_sunny
              </span>
            </div>
          </div>

          {/* 3-Tier Heat Level Bar (Safe / Caution / Danger) */}
          <div
            className="grid grid-cols-3 gap-gutter-xs"
            role="status"
            aria-label="Heat level is Danger"
          >
            <div className="rounded-sm bg-light-surface-container-low py-gutter-sm px-gutter-xs text-center">
              <span className="text-label-sm text-light-on-surface-variant">Safe</span>
            </div>
            <div className="rounded-sm bg-light-surface-container-low py-gutter-sm px-gutter-xs text-center">
              <span className="text-label-sm text-light-on-surface-variant">Caution</span>
            </div>
            <div className="rounded-sm bg-light-error text-light-on-error py-gutter-sm px-gutter-xs text-center">
              <span className="text-label-sm whitespace-nowrap">
                {HEAT_DATA.level} · {HEAT_DATA.levelUrdu}
              </span>
            </div>
          </div>
        </section>

        {/* Best Time to Go Outside Today */}
        <section
          aria-label="Best time to go outside today"
          className="rounded-md bg-light-secondary-container text-light-on-secondary-container p-gutter-lg flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-title-md icon-filled"
              aria-hidden="true"
            >
              schedule
            </span>
            <h2 className="font-title text-title-md">Bahar Jane Ka Behtareen Waqt</h2>
          </div>
          <p className="text-body-md">Best time for outdoor work and cleanups today:</p>
          <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
            <div className="rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface p-gutter-md flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-light-primary">Subah · Morning</span>
              <span className="font-mono text-mono-md tabular-nums">
                {HEAT_DATA.morningWindow}
              </span>
            </div>
            <div className="rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface p-gutter-md flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-light-primary">Shaam · Evening</span>
              <span className="font-mono text-mono-md tabular-nums">
                {HEAT_DATA.eveningWindow}
              </span>
            </div>
          </div>
        </section>

        {/* Nearest Water (Paani) and Shade (Chhaon) Points */}
        <section aria-label="Nearest water and shade points" className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              Kareebi Paani aur Chhaon
            </h2>
            <div className="flex items-center gap-gutter-xs" role="tablist" aria-label="Filter cooling points">
              {(
                [
                  {id: 'all', label: 'All'},
                  {id: 'water', label: 'Paani'},
                  {id: 'shade', label: 'Chhaon'},
                ] as const
              ).map((item) => {
                const isActive = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(item.id)}
                    className={`px-gutter-md py-gutter-xs min-h-9 rounded-full text-label-sm whitespace-nowrap transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {filteredPoints.map((point) => {
              const isWater = point.kind === 'water';
              return (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => onSelectCoolingOnMap(point.id)}
                  className="w-full text-left rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                        isWater
                          ? 'bg-water-container text-on-water-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-title-md icon-filled"
                        aria-hidden="true"
                      >
                        {isWater ? 'water_drop' : 'park'}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {point.title}
                      </h3>
                      <p className="text-body-md text-light-on-surface-variant truncate">
                        {point.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-mono-md tabular-nums shrink-0 ${
                      isWater ? 'text-water' : 'text-light-primary'
                    }`}
                  >
                    {point.distanceLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
