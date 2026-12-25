import {useRef, useState, type ChangeEvent} from 'react';
import {
  INITIAL_ANALYSIS_PREVIEW,
  NEIGHBORHOOD_PRESETS,
  STITCH_IMAGES,
} from '../data/seedData';
import type {CleanupJob, NeighborhoodPreset, WasteAnalysisResult} from '../types';
import {ResilientImage} from './ResilientImage';

interface ReportGarbageViewProps {
  onSubmitJob: (job: CleanupJob) => void;
  onNotify: (message: string) => void;
}

function getToolIcon(tool: string): string {
  const lower = tool.toLowerCase();
  if (lower.includes('glove') || lower.includes('hand')) return 'front_hand';
  if (lower.includes('bag')) return 'shopping_bag';
  if (lower.includes('truck') || lower.includes('cart') || lower.includes('van')) {
    return 'local_shipping';
  }
  if (lower.includes('broom') || lower.includes('sweep')) return 'cleaning_services';
  if (lower.includes('shovel') || lower.includes('rake')) return 'construction';
  return 'check_circle';
}

export function ReportGarbageView({onSubmitJob, onNotify}: ReportGarbageViewProps) {
  const [photoPreview, setPhotoPreview] = useState<string>(STITCH_IMAGES.gulshan);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState<string>('image/jpeg');
  const [photoBadge, setPhotoBadge] = useState<string>('Photo Ready');

  const [selectedLocation, setSelectedLocation] = useState<NeighborhoodPreset>(
    NEIGHBORHOOD_PRESETS[0],
  );
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [analysis, setAnalysis] = useState<WasteAnalysisResult>(INITIAL_ANALYSIS_PREVIEW);
  const [hasLiveAnalysis, setHasLiveAnalysis] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resultCardRef = useRef<HTMLElement | null>(null);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
        setUploadedBase64(reader.result);
        setUploadedMimeType(file.type || 'image/jpeg');
        setPhotoBadge('New Photo');
        setHasLiveAnalysis(false);
        setErrorMessage(null);
      }
    };
    reader.onerror = () => {
      setErrorMessage('Could not read the selected photo. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      onNotify('Location lookup unavailable — pick a Karachi area below');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        setSelectedLocation((prev) => ({
          ...prev,
          coordinates: `${lat}° N, ${lng}° E`,
        }));
        onNotify('Updated coordinates from device GPS');
      },
      () => {
        onNotify('Using selected Karachi area coordinates');
      },
      {timeout: 5000},
    );
  };

  const runAiAnalysis = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/analyze-waste', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          imageBase64: uploadedBase64 ?? undefined,
          mimeType: uploadedBase64 ? uploadedMimeType : undefined,
          imageUrl: uploadedBase64 ? undefined : photoPreview,
          neighborhood: selectedLocation.name,
        }),
      });

      const payload = (await response.json()) as WasteAnalysisResult & {error?: string};
      if (!response.ok) {
        throw new Error(payload.error || 'Could not analyze photo. Please try again.');
      }

      setAnalysis(payload);
      setHasLiveAnalysis(true);
      onNotify('AI analysis complete');
      resultCardRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Analysis failed. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = () => {
    const id = `job-${Date.now()}`;
    const jitterX = Math.max(12, Math.min(88, selectedLocation.mapX + (Math.random() * 10 - 5)));
    const jitterY = Math.max(16, Math.min(72, selectedLocation.mapY + (Math.random() * 8 - 4)));
    const nowTime = new Date().toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});

    const newJob: CleanupJob = {
      id,
      title: selectedLocation.name.split(',')[0] + ' Report',
      neighborhood: selectedLocation.name,
      description: analysis.summary || `${analysis.wasteType}`,
      wasteType: analysis.wasteType,
      recyclables: analysis.recyclables,
      toolsNeeded: analysis.toolsNeeded,
      urgencyScore: analysis.urgencyScore,
      distanceLabel: '350 m',
      status: 'open',
      imageUrl: photoPreview,
      mapX: Math.round(jitterX),
      mapY: Math.round(jitterY),
      createdAt: `Today · ${nowTime}`,
    };

    onSubmitJob(newJob);
  };

  const urgencyBarColor =
    analysis.urgencyScore >= 4
      ? 'bg-light-error'
      : analysis.urgencyScore === 3
        ? 'bg-caution'
        : 'bg-light-primary';

  const urgencyBadgeClasses =
    analysis.urgencyScore >= 4
      ? 'bg-light-error-container text-light-on-error-container'
      : analysis.urgencyScore === 3
        ? 'bg-caution-container text-on-caution-container'
        : 'bg-light-secondary-container text-light-on-secondary-container';

  const urgencyTextColor =
    analysis.urgencyScore >= 4
      ? 'text-light-error'
      : analysis.urgencyScore === 3
        ? 'text-caution'
        : 'text-light-primary';

  return (
    <div className="min-h-full bg-light-surface flex flex-col">
      {/* Top Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm sticky top-0 z-20">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">Report Karo</h1>
          <p className="text-body-md text-light-on-surface-variant">
            Clean up smart. Beat the heat
          </p>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
          <span
            className="material-symbols-outlined text-body-md icon-filled"
            aria-hidden="true"
          >
            eco
          </span>
          <span className="text-label-sm whitespace-nowrap">HeatClean</span>
        </span>
      </header>

      {/* Main Form Content */}
      <main className="flex-1 px-page-margin py-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {/* Camera / Photo Upload Card */}
        <section
          aria-label="Garbage photo upload"
          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="relative overflow-hidden rounded-DEFAULT">
            <ResilientImage
              src={photoPreview}
              alt={`Garbage site preview in ${selectedLocation.name}`}
              className="w-full h-44 object-cover"
              fallbackLabel="Garbage Photo"
            />
            <span className="absolute top-gutter-sm left-gutter-sm inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant">
              <span
                className="material-symbols-outlined text-body-md text-light-primary"
                aria-hidden="true"
              >
                photo_camera
              </span>
              <span className="text-label-sm whitespace-nowrap">{photoBadge}</span>
            </span>
          </div>

          <label className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-12 px-gutter-lg py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label cursor-pointer hover:bg-light-surface-variant transition-colors duration-state-change">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              className="sr-only"
            />
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add_a_photo
            </span>
            <span className="text-label-lg whitespace-nowrap">Tasveer Badlein · Retake Photo</span>
          </label>
        </section>

        {/* Auto-Detected Location with Small Map */}
        <section
          aria-label="Auto-detected location"
          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-md">
            <div className="relative w-20 h-20 rounded-DEFAULT overflow-hidden border border-light-outline-variant shrink-0 bg-light-surface-container-low">
              <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
                <rect width="80" height="80" fill="#EEF4EC" />
                <path d="M0 36 L80 36 M40 0 L40 80" stroke="#FFFFFF" strokeWidth="6" />
                <path d="M0 36 L80 36 M40 0 L40 80" stroke="#BEC9BF" strokeWidth="1" />
                <circle cx="40" cy="36" r="14" fill="#BA1A1A" fillOpacity="0.18" />
                <circle cx="40" cy="36" r="6" fill="#BA1A1A" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
            </div>
            <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
              <div className="flex items-center justify-between gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs text-light-primary">
                  <span
                    className="material-symbols-outlined text-body-md icon-filled"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <span className="text-label-sm">Auto-Detected Location</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLocationPicker((prev) => !prev)}
                  className="text-label-sm text-light-primary underline hover:opacity-80 whitespace-nowrap"
                >
                  {showLocationPicker ? 'Done' : 'Change'}
                </button>
              </div>
              <h2 className="font-title text-title-md text-light-on-surface truncate">
                {selectedLocation.name}
              </h2>
              <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {selectedLocation.coordinates}
              </p>
            </div>
          </div>

          {showLocationPicker && (
            <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap gap-gutter-xs">
                {NEIGHBORHOOD_PRESETS.map((preset) => {
                  const isActive = preset.id === selectedLocation.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedLocation(preset);
                        setShowLocationPicker(false);
                      }}
                      className={`px-gutter-md py-gutter-xs rounded-full text-label-sm border transition-colors ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-variant'
                      }`}
                    >
                      {preset.name.split(',')[0]}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex items-center justify-center gap-gutter-xs self-start text-label-sm text-light-primary hover:underline"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  my_location
                </span>
                <span>Use device GPS coordinates</span>
              </button>
            </div>
          )}
        </section>

        {/* Analyze with AI Primary Button */}
        <button
          type="button"
          onClick={runAiAnalysis}
          disabled={isAnalyzing}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-14 px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait transition-all duration-state-change shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <span
            className={`material-symbols-outlined text-title-md ${isAnalyzing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          >
            {isAnalyzing ? 'progress_activity' : 'auto_awesome'}
          </span>
          <span className="text-label-lg whitespace-nowrap">
            {isAnalyzing ? 'Analyzing photo…' : 'Analyze with AI'}
          </span>
        </button>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-gutter-sm text-body-md flex items-start gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              error
            </span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* AI Analysis Result Card */}
        <article
          ref={resultCardRef}
          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
        >
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs min-w-0">
              <span
                className="material-symbols-outlined text-title-md text-light-primary icon-filled shrink-0"
                aria-hidden="true"
              >
                verified
              </span>
              <h2 className="font-title text-title-md text-light-on-surface truncate">
                AI Analysis Result
              </h2>
            </div>
            <span
              role="status"
              className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-full shrink-0 ${urgencyBadgeClasses}`}
            >
              <span className="text-label-sm font-mono tabular-nums whitespace-nowrap">
                Urgency {analysis.urgencyScore} / 5
              </span>
            </span>
          </header>

          {!hasLiveAnalysis && (
            <p className="text-label-sm text-light-on-surface-variant -mt-gutter-xs">
              Sample preview shown · Tap Analyze with AI to inspect the current photo
            </p>
          )}

          {/* Waste Type & Recyclables Grid */}
          <div className="grid grid-cols-1 gap-gutter-md">
            <div className="rounded-DEFAULT bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-light-on-surface-variant">
                Waste Type · Kachre Ki Qisam
              </span>
              <span className="font-title text-title-md text-light-on-surface">
                {analysis.wasteType}
              </span>
            </div>

            <div className="rounded-DEFAULT bg-light-secondary-container p-gutter-md flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-light-on-secondary-container">
                Recyclable Items · Recycle Ho Sakta Hai
              </span>
              <span className="text-body-md text-light-on-secondary-container">
                {analysis.recyclables}
              </span>
            </div>
          </div>

          {/* Urgency Score 1 to 5 Bar */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="text-label-sm text-light-on-surface-variant">
                Urgency Score (1–5)
              </span>
              <span className={`font-mono text-mono-md tabular-nums ${urgencyTextColor}`}>
                {analysis.urgencyScore} / 5 · {analysis.urgencyLabel}
              </span>
            </div>
            <div
              className="grid grid-cols-5 gap-gutter-xs"
              aria-label={`Urgency score ${analysis.urgencyScore} out of 5`}
            >
              {[1, 2, 3, 4, 5].map((level) => (
                <span
                  key={level}
                  className={`h-2.5 rounded-full transition-colors ${
                    level <= analysis.urgencyScore
                      ? urgencyBarColor
                      : 'bg-light-surface-container-high'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Tools Needed */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="text-label-sm text-light-on-surface-variant">
              Tools Needed · Zaroori Samaan
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {analysis.toolsNeeded.map((tool) => (
                <span
                  key={tool}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary"
                    aria-hidden="true"
                  >
                    {getToolIcon(tool)}
                  </span>
                  <span className="text-label-sm whitespace-nowrap">{tool}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Post Report CTA */}
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full inline-flex items-center justify-center min-h-12 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container active:scale-[0.98] transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <span className="text-label-lg whitespace-nowrap">Report Jama Karein · Submit</span>
          </button>
        </article>
      </main>
    </div>
  );
}
