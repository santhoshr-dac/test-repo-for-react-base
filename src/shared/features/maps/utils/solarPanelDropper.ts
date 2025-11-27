import { BuildingGeometry } from "../types";
import { Panel, ManualGridConfig } from "../types/PanelDropper";
import * as mapboxgl from 'mapbox-gl';

export function waitForStyleToBeLoaded(map: mapboxgl.Map) {
  return new Promise((resolve) => {
    if (map.isStyleLoaded()) {
      resolve(true);
    } else {
      map.once('load', () => {
        resolve(true);
      });
    }
  });
}

export function waitForStyleAndLoad(map: mapboxgl.Map, callback: () => void) {
  waitForStyleToBeLoaded(map).then(() => {
    callback();
  });
}

// Ray Casting algorithm for point-in-polygon detection (Recommended)
// Efficient and sufficient for simple polygons like building footprints
function isPointInPolygonRayCast(point: [number, number], polygonRing: number[][]): boolean {
  const [lng, lat] = point;
  
  let inside = false;
  for (let i = 0, j = polygonRing.length - 1; i < polygonRing.length; j = i++) {
    const [xi, yi] = polygonRing[i];
    const [xj, yj] = polygonRing[j];
    
    if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

// Winding number algorithm for point-in-polygon detection
// More robust for complex self-intersecting polygons, but computationally more expensive
function isPointInPolygonWinding(point: [number, number], polygonRing: number[][]): boolean {
  const [x, y] = point;
  let windingNumber = 0;

  for (let i = 0; i < polygonRing.length - 1; i++) {
    const [x1, y1] = polygonRing[i];
    const [x2, y2] = polygonRing[i + 1];

    if (y1 <= y) {
      if (y2 > y) {
        if (isLeft([x1, y1], [x2, y2], [x, y]) > 0) {
          windingNumber++;
        }
      }
    } else {
      if (y2 <= y) {
        if (isLeft([x1, y1], [x2, y2], [x, y]) < 0) {
          windingNumber--;
        }
      }
    }
  }

  return windingNumber !== 0;
}

// Main validation function - using Ray Casting as recommended
function isPointInPolygon(point: [number, number], polygonRing: number[][], algorithm: 'raycast' | 'winding' = 'raycast'): boolean {
  if (algorithm === 'raycast') {
    return isPointInPolygonRayCast(point, polygonRing);
  } else {
    return isPointInPolygonWinding(point, polygonRing);
  }
}

function isLeft(P0: [number, number], P1: [number, number], P2: [number, number]): number {
  return ((P1[0] - P0[0]) * (P2[1] - P0[1]) - (P2[0] - P0[0]) * (P1[1] - P0[1]));
}

// Convert meters to degrees latitude (constant worldwide)
export function metersToDegreesLat(meters: number): number {
  return meters / 111320;
}

// Convert meters to degrees longitude (depends on latitude)
export function metersToDegreesLng(meters: number, latitude: number): number {
  return meters / (111320 * Math.cos(latitude * Math.PI / 180));
}


export function generateGridCells(polygon: BuildingGeometry): Panel[] {
  // Validate polygon structure
  if (!polygon || !polygon.coordinates || !Array.isArray(polygon.coordinates) || polygon.coordinates.length === 0) {
    console.error('Invalid polygon geometry:', polygon);
    return [];
  }

  const coordinates = polygon.coordinates[0];
  
  if (!coordinates || !Array.isArray(coordinates) || coordinates.length === 0) {
    console.error('Invalid coordinates array:', coordinates);
    return [];
  }
  
  // 2.15m² panel specification (standard residential solar panel)
  const panelAreaM2 = 2.15;
  const panelAspectRatio = 2.0;
  const panelHeightMeters = Math.sqrt(panelAreaM2 / panelAspectRatio);
  const panelWidthMeters = panelHeightMeters * panelAspectRatio;
  
  // INDUSTRY STANDARD SPACING: Minimal gaps between panels as per solar industry standards
  // Panel size: ~2.074m × 1.037m
  // Grid cell = panel + minimal industry-standard gap
  const safeGapWidth = 0.02;   // 2cm gap between panels (industry standard)
  const safeGapHeight = 0.02;  // 2cm gap between rows (industry standard)
  
  // Use the safe gaps to prevent any overlap
  const spacingWidthMeters = safeGapWidth;
  const spacingHeightMeters = safeGapHeight;
  
  const gridCellWidth = panelWidthMeters + spacingWidthMeters;   // ~2.094m
  const gridCellHeight = panelHeightMeters + spacingHeightMeters; // ~1.057m
  
  // Calculate polygon bounding box with safety buffer
  const originalMinLat = Math.min(...coordinates.map(c => c[1]));
  const originalMaxLat = Math.max(...coordinates.map(c => c[1]));
  const originalMinLng = Math.min(...coordinates.map(c => c[0]));
  const originalMaxLng = Math.max(...coordinates.map(c => c[0]));
  
  const safetyBufferMeters = 1.5; // 1.5m safety buffer from polygon edges to ensure no panels touch boundaries
  const safetyBufferLat = metersToDegreesLat(safetyBufferMeters);
  const safetyBufferLng = metersToDegreesLng(safetyBufferMeters, (originalMinLat + originalMaxLat) / 2);
  
  const minLat = originalMinLat + safetyBufferLat;
  const maxLat = originalMaxLat - safetyBufferLat;
  const minLng = originalMinLng + safetyBufferLng;
  const maxLng = originalMaxLng - safetyBufferLng;
  
  // Convert grid cell size to degrees
  const centerLat = (minLat + maxLat) / 2;
  const gridLatStep = metersToDegreesLat(gridCellHeight);
  const gridLngStep = metersToDegreesLng(gridCellWidth, centerLat);
  
  // Calculate number of grid cells
  const numLatCells = Math.ceil((maxLat - minLat) / gridLatStep);
  const numLngCells = Math.ceil((maxLng - minLng) / gridLngStep);
  
  // Generate simple axis-aligned grid for tight packing
  const gridCells: Panel[] = [];
  let cellId = 1;
  
  for (let row = 0; row < numLatCells; row++) {
    for (let col = 0; col < numLngCells; col++) {
      // Calculate grid position (axis-aligned)
      const lat = minLat + (row + 0.5) * gridLatStep;
      const lng = minLng + (col + 0.5) * gridLngStep;
      
      // Strict boundary checking - 9 test points per axis-aligned panel
      const halfPanelWidth = panelWidthMeters / 2;
      const halfPanelHeight = panelHeightMeters / 2;
      
      // Calculate axis-aligned panel corner offsets (no rotation)
      const panelCornerOffsets = [
        [-halfPanelWidth, -halfPanelHeight], // bottom-left
        [halfPanelWidth, -halfPanelHeight],  // bottom-right
        [halfPanelWidth, halfPanelHeight],   // top-right
        [-halfPanelWidth, halfPanelHeight],  // top-left
        [0, -halfPanelHeight],               // bottom-mid
        [halfPanelWidth, 0],                 // right-mid
        [0, halfPanelHeight],                // top-mid
        [-halfPanelWidth, 0]                 // left-mid
      ];
      
      // Create test points (no rotation needed)
      const testPoints: [number, number][] = [[lng, lat]]; // center point
      
      panelCornerOffsets.forEach(([offsetX, offsetY]) => {
        // Convert offsets to degrees and add to panel center
        const offsetLng = metersToDegreesLng(offsetX, lat);
        const offsetLat = metersToDegreesLat(offsetY);
        
        testPoints.push([lng + offsetLng, lat + offsetLat]);
      });
      
      const centerInSafeBounds = lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
      const allPointsInPolygon = testPoints.every(point => 
        isPointInPolygon([point[0], point[1]], coordinates, 'winding')
      );
      
      if (centerInSafeBounds && allPointsInPolygon) {
        gridCells.push({
          id: `grid-${cellId}`,
          lat: lat,
          lng: lng,
          width: panelWidthMeters,
          height: panelHeightMeters
        });
        
        if (cellId <= 5) {
          // console.log(`🔆 AXIS-ALIGNED PANEL ${cellId}:`, {
          //   position: `[${lat.toFixed(8)}, ${lng.toFixed(8)}]`,
          //   gridPos: `[${row}, ${col}]`
          // });
        }
      }
      
      cellId++;
    }
  }
  
  return gridCells;
}

export function calculatePanelCorners(panel: Panel): number[][] {
  // Pre-calculate constants for performance
  const panelHalfWidthM = panel.width * 0.5;
  const panelHalfHeightM = panel.height * 0.5;
  
  // Optimized degree conversion (cached constants)
  const latCos = Math.cos(panel.lat * 0.017453292519943295);
  const widthDeg = panelHalfWidthM / (111320 * latCos);
  const heightDeg = panelHalfHeightM / 111320;

  // Create panel corners (axis-aligned rectangle) - direct calculation
  const lng1 = panel.lng - widthDeg;
  const lng2 = panel.lng + widthDeg;
  const lat1 = panel.lat - heightDeg;
  const lat2 = panel.lat + heightDeg;

  // Return 5 points (closed polygon): bottom-left, bottom-right, top-right, top-left, bottom-left
  return [
    [lng1, lat1], // Bottom-left
    [lng2, lat1], // Bottom-right
    [lng2, lat2], // Top-right
    [lng1, lat2], // Top-left
    [lng1, lat1]  // Close polygon
  ]
}

export function isPanelValidPlacement(
  buildingData: BuildingGeometry,
  panel: Panel
): { valid: boolean; error?: string } {

  const { lat: panelLat, lng: panelLng, width: panelWidth, height: panelHeight } = panel;

  if (!buildingData.coordinates) {
    return { valid: false, error: "No polygon boundary defined" };
  }

  const polygonCoords = buildingData.coordinates[0]
  
  // Convert panel dimensions to degrees
  const latCos = Math.cos(panelLat * Math.PI / 180);
  const widthDeg = (panelWidth * 0.5) / (111320 * latCos);
  const heightDeg = (panelHeight * 0.5) / 111320;

  // Add 0.5m safety buffer
  const safetyBufferMeters = 0.5;
  const bufferWidthDeg = safetyBufferMeters / (111320 * latCos);
  const bufferHeightDeg = safetyBufferMeters / 111320;

  // Check all four corners with buffer
  const panelCorners: [number, number][] = [
    [panelLng - widthDeg - bufferWidthDeg, panelLat - heightDeg - bufferHeightDeg],
    [panelLng + widthDeg + bufferWidthDeg, panelLat - heightDeg - bufferHeightDeg],
    [panelLng + widthDeg + bufferWidthDeg, panelLat + heightDeg + bufferHeightDeg],
    [panelLng - widthDeg - bufferWidthDeg, panelLat + heightDeg + bufferHeightDeg]
  ];

  for (const corner of panelCorners) {
    if (!isPointInPolygon(corner, polygonCoords, 'raycast')) {
      return { 
        valid: false, 
        error: "Panel must be 0.5m from edge"
      };
    }
  }

  return { valid: true };
}

export function checkRotatedRectangleOverlap(
    panel1: Panel,
    panel2: Panel
): boolean {
    const { lat: lat1, lng: lng1, width: width1, height: height1, rotation: rotation1 = 0 } = panel1;
    const { lat: lat2, lng: lng2, width: width2, height: height2, rotation: rotation2 = 0 } = panel2;

    // STEP 1: Convert coordinates to meters
    const metersToDegreesLat = (meters: number) => meters / 111320;
    const metersToDegreesLng = (meters: number, latitude: number) => 
        meters / (111320 * Math.cos(latitude * Math.PI / 180));
    
    const centerLat = (lat1 + lat2) / 2;
    const deltaXMeters = (lng1 - lng2) / metersToDegreesLng(1, centerLat);
    const deltaYMeters = (lat1 - lat2) / metersToDegreesLat(1);
    
    // STEP 2: Convert rotations to radians
    const rot1Rad = (rotation1 * Math.PI) / 180;
    const rot2Rad = (rotation2 * Math.PI) / 180;
    
    // STEP 3: Calculate rectangle corners with rotation
    const getCorners = (width: number, height: number, rotation: number) => {
        const halfW = width / 2;
        const halfH = height / 2;
        const cos = Math.cos(rotation);
        const sin = Math.sin(rotation);
        
        return [
            { x: -halfW * cos + halfH * sin, y: -halfW * sin - halfH * cos },
            { x:  halfW * cos + halfH * sin, y:  halfW * sin - halfH * cos },
            { x:  halfW * cos - halfH * sin, y:  halfW * sin + halfH * cos },
            { x: -halfW * cos - halfH * sin, y: -halfW * sin + halfH * cos }
        ];
    };
    
    const corners1 = getCorners(width1, height1, rot1Rad);
    const corners2 = getCorners(width2, height2, rot2Rad).map(corner => ({
        x: corner.x + deltaXMeters,
        y: corner.y + deltaYMeters
    }));
    
    // STEP 4: Separating Axis Theorem (SAT)
    const axes = [
        { x: Math.cos(rot1Rad), y: Math.sin(rot1Rad) },
        { x: -Math.sin(rot1Rad), y: Math.cos(rot1Rad) },
        { x: Math.cos(rot2Rad), y: Math.sin(rot2Rad) },
        { x: -Math.sin(rot2Rad), y: Math.cos(rot2Rad) }
    ];
    
    // STEP 5: Check each axis for separation
    for (const axis of axes) {
        const proj1 = corners1.map(corner => corner.x * axis.x + corner.y * axis.y);
        const proj2 = corners2.map(corner => corner.x * axis.x + corner.y * axis.y);
        
        const min1 = Math.min(...proj1);
        const max1 = Math.max(...proj1);
        const min2 = Math.min(...proj2);
        const max2 = Math.max(...proj2);
        
        const tolerance = 0.02; // 2cm gap
        
        if (max1 + tolerance < min2 || max2 + tolerance < min1) {
            return false; // No overlap - separating axis found
        }
    }
    
    return true; // Overlap detected
}



export function checkPanelCollision(newPanel: Panel, existingPanels: Panel[]): boolean {
    // Check against manually dropped panels
    for (const existingPanel of existingPanels) {
        if (checkRotatedRectangleOverlap(newPanel, existingPanel)) {
            return true; // 👈 Collision detected
        }
    }
    
    return false; // No collision
}

export function generateManualGrid(config: ManualGridConfig): Panel[] {
  const { rows, columns, horizontalGap, verticalGap, rotation, centerLat = 51.5, centerLng = 0 } = config;
  
  const panels: Panel[] = []
  const panelWidth = 1.7
  const panelHeight = 1.0
  
  // Calculate total grid dimensions
  const totalWidth = columns * panelWidth + (columns - 1) * horizontalGap
  const totalHeight = rows * panelHeight + (rows - 1) * verticalGap
  
  // Meters per degree approximation
  const metersPerDegLat = 111320
  const metersPerDegLng = 111320 * Math.cos(centerLat * Math.PI / 180)
  
  const rad = (rotation * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      // Calculate center of panel relative to grid center (unrotated)
      const xRaw = (c * (panelWidth + horizontalGap)) - (totalWidth / 2) + (panelWidth / 2)
      // Row 0 at top (positive Y)
      const yRaw = ((rows - 1 - r) * (panelHeight + verticalGap)) - (totalHeight / 2) + (panelHeight / 2)
      
      // Rotate the position
      const xRot = xRaw * cos - yRaw * sin
      const yRot = xRaw * sin + yRaw * cos
      
      panels.push({
        id: `manual-${r}-${c}`,
        lat: centerLat + (yRot / metersPerDegLat),
        lng: centerLng + (xRot / metersPerDegLng),
        width: panelWidth,
        height: panelHeight,
        rotation: rotation
      })
    }
  }
  return panels
}