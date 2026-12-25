import {useState} from 'react';
import {HEAT_DATA} from '../data/seedData';
import type {CleanupJob, JobStatus} from '../types';
import {ResilientImage} from './ResilientImage';

interface CleanupJobsViewProps {
  jobs: CleanupJob[];
  focusedJobId?: string | null;
  onAdvanceStatus: (jobId: string) => void;
  onLocateOnMap: (jobId: string) => void;
}

type JobFilter = 'all' | JobStatus;

export function CleanupJobsView({
  jobs,
  focusedJobId,
  onAdvanceStatus,
  onLocateOnMap,
}: CleanupJobsViewProps) {
  const [filter, setFilter] = useState<JobFilter>('all');

  const sortedJobs = [...jobs]
    .sort((a, b) => {
      if (a.status === 'done' && b.status !== 'done') return 1;
      if (b.status === 'done' && a.status !== 'done') return -1;
      return b.urgencyScore - a.urgencyScore;
    })
    .filter((job) => (filter === 'all' ? true : job.status === filter));

  const counts = {
    all: jobs.length,
    open: jobs.filter((j) => j.status === 'open').length,
    claimed: jobs.filter((j) => j.status === 'claimed').length,
    done: jobs.filter((j) => j.status === 'done').length,
  };

  return (
    <div className="min-h-full bg-light-surface flex flex-col">
      {/* Top Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm sticky top-0 z-20">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Safai Kaam · Jobs
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Sorted by urgency · Karachi
          </p>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-caution-container text-on-caution-container shrink-0">
          <span
            className="material-symbols-outlined text-body-md icon-filled"
            aria-hidden="true"
          >
            wb_sunny
          </span>
          <span className="text-label-sm tabular-nums whitespace-nowrap">
            {HEAT_DATA.temperatureC}°C
          </span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-gutter-lg pb-28 flex flex-col gap-gutter-md">
        {/* Interactive Status Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter cleanup jobs"
          className="flex items-center gap-gutter-xs overflow-x-auto pb-1"
        >
          {(
            [
              {id: 'all', label: `All (${counts.all})`},
              {id: 'open', label: `Open (${counts.open})`},
              {id: 'claimed', label: `Claimed (${counts.claimed})`},
              {id: 'done', label: `Cleaned (${counts.done})`},
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-gutter-md py-gutter-xs min-h-9 rounded-full text-label-sm tabular-nums whitespace-nowrap transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {sortedJobs.length === 0 && (
          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-headline-lg text-light-primary">
              check_circle
            </span>
            <p className="font-title text-title-md text-light-on-surface">No jobs in this filter</p>
            <p className="text-body-md text-light-on-surface-variant">
              Switch to All to see active and completed cleanups in Karachi.
            </p>
          </div>
        )}

        {/* Jobs List */}
        {sortedJobs.map((job) => {
          const isFocused = focusedJobId === job.id;

          const badgeClass =
            job.status === 'done'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : job.status === 'claimed'
                ? 'bg-caution-container text-on-caution-container'
                : job.urgencyScore >= 5
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-light-surface-container-high text-light-on-surface';

          const badgeText =
            job.status === 'done'
              ? `Urgency ${job.urgencyScore}/5 · Cleaned`
              : job.status === 'claimed'
                ? `Urgency ${job.urgencyScore}/5 · Claimed`
                : `Urgency ${job.urgencyScore}/5`;

          const buttonClass =
            job.status === 'open'
              ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              : job.status === 'claimed'
                ? 'bg-caution text-on-caution hover:opacity-90'
                : 'bg-light-secondary-container text-light-on-secondary-container cursor-default';

          const buttonLabel =
            job.status === 'open'
              ? 'Kaam Uthao · Claim'
              : job.status === 'claimed'
                ? 'Ho Gaya · Mark Done'
                : 'Saaf Ho Gaya · Cleaned';

          return (
            <article
              key={job.id}
              className={`rounded-md bg-light-surface-container-lowest border p-gutter-md flex flex-col gap-gutter-md transition-colors ${
                isFocused
                  ? 'border-light-primary ring-2 ring-light-primary/20'
                  : 'border-light-outline-variant'
              }`}
            >
              <button
                type="button"
                onClick={() => onLocateOnMap(job.id)}
                className="flex items-start gap-gutter-md text-left w-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-DEFAULT"
              >
                <ResilientImage
                  src={job.imageUrl}
                  alt={job.title}
                  className="w-20 h-20 rounded-DEFAULT object-cover shrink-0 border border-light-outline-variant"
                  fallbackLabel="Site"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span
                      role="status"
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full ${badgeClass}`}
                    >
                      <span className="text-label-sm font-mono tabular-nums whitespace-nowrap">
                        {badgeText}
                      </span>
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums shrink-0">
                      {job.distanceLabel}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-surface group-hover:text-light-primary transition-colors truncate">
                    {job.title}
                  </h2>
                  <p className="text-body-md text-light-on-surface-variant">
                    {job.wasteType} · {job.toolsNeeded.join(', ')}
                  </p>
                </div>
              </button>

              <footer>
                <button
                  type="button"
                  disabled={job.status === 'done'}
                  onClick={() => onAdvanceStatus(job.id)}
                  className={`w-full min-h-12 px-gutter-lg py-gutter-sm rounded-full font-label transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${buttonClass}`}
                >
                  <span className="text-label-lg whitespace-nowrap">{buttonLabel}</span>
                </button>
              </footer>
            </article>
          );
        })}
      </main>
    </div>
  );
}
