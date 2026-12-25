import type {AppTab} from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  openJobCount: number;
  className?: string;
}

const NAV_ITEMS: Array<{id: AppTab; label: string; icon: string}> = [
  {id: 'map', label: 'Map', icon: 'map'},
  {id: 'report', label: 'Report', icon: 'add_a_photo'},
  {id: 'jobs', label: 'Jobs', icon: 'cleaning_services'},
  {id: 'heat', label: 'Heat', icon: 'thermostat'},
];

export function BottomNav({
  activeTab,
  onSelectTab,
  openJobCount,
  className = '',
}: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className={`bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-sm py-gutter-sm ${className}`}
    >
      <div className="grid grid-cols-4 gap-gutter-xs">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-11 py-gutter-xs rounded-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                isActive
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-md ${
                  isActive ? 'icon-filled' : ''
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="text-label-sm whitespace-nowrap">
                {item.label}
                {item.id === 'jobs' && openJobCount > 0 ? ` (${openJobCount})` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
