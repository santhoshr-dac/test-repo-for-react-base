export interface BuildingProperties {
  Postcode: string;
  Address: string;
  UPRN: string;
  Source: string;
  Height: number;
  Rating: string;
}

export interface BuildingFeature {
  type: 'Feature';
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  properties: BuildingProperties;
}

export interface BuildingsGeoJSON {
  type: 'FeatureCollection';
  features: BuildingFeature[];
}

export interface APIResponse<T> {
  status: boolean;
  code: number;
  timestamp: string;
  message: string;
  data: T;
  errors: unknown[];
  additionalInfo: Record<string, unknown>;
}
