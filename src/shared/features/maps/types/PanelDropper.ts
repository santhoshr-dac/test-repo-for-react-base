export interface Panel {
  id: string;
  lat: number;
  lng: number;
  width: number;
  height: number;
  rotation?: number; // Rotation angle in degrees
}

export enum PanelLayoutMode {
  Auto = 'auto',
  Manual = 'manual'
}

export interface ManualGridConfig {
  rows: number;
  columns: number;
  horizontalGap: number;
  verticalGap: number;
  rotation: number;
  centerLat?: number;
  centerLng?: number;
}