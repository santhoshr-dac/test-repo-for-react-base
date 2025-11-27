export enum PanelLayoutMode {
  Auto = 'auto',
  Manual = 'manual'
}

export interface AutoLayoutConfig {
  mode: PanelLayoutMode.Auto
  panelCount: number
}

export interface ManualLayoutConfig {
  mode: PanelLayoutMode.Manual
  rows: number
  columns: number
  verticalGap: number
  horizontalGap: number
  rotation: number
}

export type PanelLayoutConfig = AutoLayoutConfig | ManualLayoutConfig
