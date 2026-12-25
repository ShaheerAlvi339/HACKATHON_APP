export type AppTab = 'map' | 'report' | 'jobs' | 'heat';

export type JobStatus = 'open' | 'claimed' | 'done';

export type PinTone = 'error' | 'caution' | 'primary' | 'water' | 'shade';

export interface CleanupJob {
  id: string;
  title: string;
  neighborhood: string;
  description: string;
  wasteType: string;
  recyclables: string;
  toolsNeeded: string[];
  urgencyScore: number; // 1 to 5
  distanceLabel: string;
  status: JobStatus;
  claimedBy?: string;
  cleanedAt?: string;
  imageUrl: string;
  /** Pin position inside the 390×800 Karachi SVG map (0–100%) */
  mapX: number;
  mapY: number;
  createdAt: string;
}

export interface CoolingPoint {
  id: string;
  kind: 'water' | 'shade';
  title: string;
  subtitle: string;
  mapDesc: string;
  distanceLabel: string;
  /** Pin position inside the 390×800 Karachi SVG map (0–100%) */
  mapX: number;
  mapY: number;
}

export interface WasteAnalysisResult {
  wasteType: string;
  recyclables: string;
  urgencyScore: number;
  urgencyLabel: string;
  toolsNeeded: string[];
  summary: string;
}

export interface NeighborhoodPreset {
  id: string;
  name: string;
  coordinates: string;
  mapX: number;
  mapY: number;
}

export type SelectedPinRef =
  | {kind: 'job'; id: string}
  | {kind: 'cooling'; id: string};
