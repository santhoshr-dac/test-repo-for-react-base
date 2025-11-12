export interface DemoBuildingProperties {
  Postcode: string;
  Address: string;
  UPRN: string;
  Source: string;
  Height: number;
  Rating: string;
}

export interface DemoBuildingFeature {
  type: 'Feature';
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  properties: DemoBuildingProperties;
}

export interface DemoBuildingsGeoJSON {
  type: 'FeatureCollection';
  features: DemoBuildingFeature[];
}

export interface DemoAPIResponse<T> {
  status: boolean;
  code: number;
  timestamp: string;
  message: string;
  data: T;
  errors: unknown[];
  additionalInfo: Record<string, unknown>;
}
