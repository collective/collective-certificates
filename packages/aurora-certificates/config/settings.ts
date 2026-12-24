import type { ConfigType } from '@plone/registry';

/** Designer settings, at `config.settings.certificates.designer`. */
export interface DesignerSettings {
  /** Zoom levels the + and - keys step through. */
  zoomSteps: number[];
  /** Page pixels an arrow key moves the selection; shift moves ten times as far. */
  nudgeStep: number;
  /** Distance in page pixels at which a moved element snaps. */
  snapTolerance: number;
}

export const DEFAULT_DESIGNER: DesignerSettings = {
  zoomSteps: [0.1, 0.15, 0.2, 0.25, 0.33, 0.5, 0.75, 1],
  nudgeStep: 1,
  snapTolerance: 10,
};

declare module '@plone/types' {
  interface SettingsConfig {
    /**
     * The certificates' settings. `designer` tunes the designer: its zoom
     * steps, the arrow keys' step and the snapping distance. Only the keys
     * a project sets change; the rest keep their defaults.
     */
    certificates?: { designer?: Partial<DesignerSettings> };
  }
}

export default function install(config: ConfigType) {
  const current = config.settings.certificates;
  // Keep what a project already set; fill in the rest.
  config.settings.certificates = {
    ...current,
    designer: { ...DEFAULT_DESIGNER, ...current?.designer },
  };
  return config;
}
