// Vehicle SVG path data extracted from assets
// Each vehicle type has an array of path strings and its native viewBox dimensions

export type VehicleType = 'car' | 'bus' | 'motorcycle' | 'truck';

import { ScenarioType } from './scenarioPaths';

export interface VehicleElement {
  id: string;
  type: 'vehicle';
  vehicleType: VehicleType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface ScenarioElement {
  id: string;
  type: 'scenario';
  scenarioType: ScenarioType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface StrokeElement {
  id: string;
  type: 'freehand' | 'line';
  points: number[];
  stroke: string;
  strokeWidth: number;
  strokeStyle?: StrokeStyle;
}

export type StrokeStyle = 'solid' | 'dashed' | 'arrow' | 'arrow-dashed' | 'dots';

export type SketchElement = StrokeElement | VehicleElement | ScenarioElement;


// Resizing limits (multipliers of default size)
export const VEHICLE_MIN_SCALE = 0.5;
export const VEHICLE_MAX_SCALE = 4.0;
export const SCENARIO_MIN_SCALE = 0.25;
export const SCENARIO_MAX_SCALE = 3.0;

// Default scenario dimensions
export const SCENARIO_DEFAULT_WIDTH = 420;
export const SCENARIO_DEFAULT_HEIGHT = 315;

export interface VehiclePathData {
  paths: string[];
  viewBox: { width: number; height: number };
}

// Passenger car - viewBox: 120 x 220
export const carPaths: VehiclePathData = {
  viewBox: { width: 120, height: 220 },
  paths: [
    // Tires
    'M22 48 Q13 48 13 59 L13 78 Q13 84 22 84 L27 81 L27 52 Z',
    'M98 48 Q107 48 107 59 L107 78 Q107 84 98 84 L93 81 L93 52 Z',
    'M22 139 Q13 139 13 150 L13 169 Q13 175 22 175 L27 172 L27 143 Z',
    'M98 139 Q107 139 107 150 L107 169 Q107 175 98 175 L93 172 L93 143 Z',
    // Body
    'M34 14 Q60 4 86 14 Q94 18 97 31 L102 57 L102 164 Q101 185 89 198 Q60 211 31 198 Q19 185 18 164 L18 57 L23 31 Q26 18 34 14 Z',
    // Front windshield and hood
    'M29 43 Q60 32 91 43 L87 72 Q60 80 33 72 Z',
    'M30 28 Q60 19 90 28',
    // Cabin / side windows
    'M29 83 Q60 89 91 83 L91 132 Q60 126 29 132 Z',
    'M29 83 L29 132 M91 83 L91 132',
    // Rear windshield and trunk
    'M33 145 Q60 138 87 145 L92 170 Q60 183 28 170 Z',
    'M31 190 Q60 199 89 190',
    // Mirrors
    'M18 65 L9 61 M102 65 L111 61',
  ],
};

// Bus - viewBox: 140 x 280
export const busPaths: VehiclePathData = {
  viewBox: { width: 140, height: 280 },
  paths: [
    // Side mirrors
    'M25 35 L13 29 L9 39 L23 47',
    'M115 35 L127 29 L131 39 L117 47',
    // Wheels
    'M18 65 Q9 65 9 75 L9 94 Q9 101 18 101 L25 97 L25 69 Z',
    'M122 65 Q131 65 131 75 L131 94 Q131 101 122 101 L115 97 L115 69 Z',
    'M18 184 Q9 184 9 194 L9 213 Q9 220 18 220 L25 216 L25 188 Z',
    'M122 184 Q131 184 131 194 L131 213 Q131 220 122 220 L115 216 L115 188 Z',
    // Overall bus body
    'M43 8 Q70 2 97 8 Q116 13 118 34 L118 244 Q116 265 97 271 Q70 278 43 271 Q24 265 22 244 L22 34 Q24 13 43 8 Z',
    // Front windscreen
    'M34 28 Q70 17 106 28 L108 48 Q70 57 32 48 Z',
    'M37 53 L103 53',
    // Roof area with roof hatch
    'M34 65 L106 65 L106 207 L34 207 Z',
    'M43 77 L97 77 L97 103 L43 103 Z',
    'M43 111 L97 111 L97 137 L43 137 Z',
    'M43 145 L97 145 L97 171 L43 171 Z',
    'M43 179 L97 179 L97 195 L43 195 Z',
    // Side glazing strips
    'M27 67 L27 205',
    'M113 67 L113 205',
    // Rear engine / rear panel
    'M33 218 Q70 226 107 218 L105 247 Q70 259 35 247 Z',
    'M44 237 L96 237',
    // Front direction marker
    'M48 13 Q70 8 92 13',
  ],
};

// Motorcycle - viewBox: 120 x 240
export const motorcyclePaths: VehiclePathData = {
  viewBox: { width: 120, height: 240 },
  paths: [
    // Front wheel
    'M60 7 C49 7 44 17 44 31 L44 43 C44 56 50 64 60 64 C70 64 76 56 76 43 L76 31 C76 17 71 7 60 7 Z',
    'M60 13 L60 58',
    // Handlebars and forks
    'M38 52 Q60 59 82 52',
    'M39 49 L31 42 M81 49 L89 42',
    'M47 57 L51 83 M73 57 L69 83',
    // Fuel tank
    'M43 78 Q60 68 77 78 L82 105 Q80 119 60 122 Q40 119 38 105 Z',
    // Seat
    'M47 125 Q60 119 73 125 L72 157 Q60 165 48 157 Z',
    // Rear body / fender
    'M43 158 Q60 166 77 158 L73 179 Q60 188 47 179 Z',
    // Engine
    'M42 111 L34 132 L39 153 L51 158 L60 148 L69 158 L81 153 L86 132 L78 111',
    'M47 132 L73 132 M48 144 L72 144',
    // Rear wheel
    'M60 176 C50 176 45 185 45 199 L45 211 C45 225 51 233 60 233 C69 233 75 225 75 211 L75 199 C75 185 70 176 60 176 Z',
    'M60 182 L60 227',
  ],
};

// Truck - viewBox: 140 x 260
export const truckPaths: VehiclePathData = {
  viewBox: { width: 140, height: 260 },
  paths: [
    // Rear wheels (trailer)
    'M19 54 Q10 54 10 65 L10 82 Q10 89 19 89 L25 85 L25 58 Z',
    'M121 54 Q130 54 130 65 L130 82 Q130 89 121 89 L115 85 L115 58 Z',
    'M19 171 Q10 171 10 182 L10 199 Q10 206 19 206 L25 202 L25 175 Z',
    'M121 171 Q130 171 130 182 L130 199 Q130 206 121 206 L115 202 L115 175 Z',
    // Cargo box
    'M30 8 Q70 3 110 8 Q117 10 117 19 L117 151 Q117 160 108 162 L32 162 Q23 160 23 151 L23 19 Q23 10 30 8 Z',
    'M31 20 L109 20 L109 146 L31 146 Z',
    // Cargo roof seam
    'M31 31 L109 31',
    'M31 136 L109 136',
    // Cab
    'M29 166 Q70 158 111 166 L119 181 L119 225 Q117 240 103 245 L37 245 Q23 240 21 225 L21 181 Z',
    // Windshield
    'M32 177 Q70 169 108 177 L103 201 Q70 207 37 201 Z',
    // Cab roof / side windows
    'M29 209 Q70 216 111 209 L107 229 Q70 238 33 229 Z',
    // Mirrors
    'M21 184 L11 179 L11 194 L22 198 M119 184 L129 179 L129 194 L118 198',
    // Front bumper
    'M39 239 L101 239',
  ],
};

// Map of vehicle type to path data
export const vehiclePathsMap: Record<'car' | 'bus' | 'motorcycle' | 'truck', VehiclePathData> = {
  car: carPaths,
  bus: busPaths,
  motorcycle: motorcyclePaths,
  truck: truckPaths,
};

// Default dimensions for each vehicle type (in canvas pixels)
// These maintain approximate real-world proportions
export const vehicleDefaultDimensions: Record<'car' | 'bus' | 'motorcycle' | 'truck', { width: number; height: number }> = {
  car: { width: 60, height: 110 },      // ~1:1.8 ratio
  bus: { width: 70, height: 140 },      // ~1:2 ratio
  motorcycle: { width: 30, height: 60 }, // ~1:2 ratio
  truck: { width: 70, height: 130 },    // ~1:1.85 ratio
};

// Preview SVG strings for vehicle selection panel
// These use the same path data as the actual vehicles but in a compact inline SVG format
export interface VehiclePreviewData {
  name: string;
  svg: string; // Inline SVG string for preview
}

export const vehiclePreviewsMap: Record<VehicleType, VehiclePreviewData> = {
  car: {
    name: 'Turismo',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 220" width="90" height="68"><g stroke="#111" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 48 Q13 48 13 59 L13 78 Q13 84 22 84 L27 81 L27 52 Z"/><path d="M98 48 Q107 48 107 59 L107 78 Q107 84 98 84 L93 81 L93 52 Z"/><path d="M22 139 Q13 139 13 150 L13 169 Q13 175 22 175 L27 172 L27 143 Z"/><path d="M98 139 Q107 139 107 150 L107 169 Q107 175 98 175 L93 172 L93 143 Z"/><path d="M34 14 Q60 4 86 14 Q94 18 97 31 L102 57 L102 164 Q101 185 89 198 Q60 211 31 198 Q19 185 18 164 L18 57 L23 31 Q26 18 34 14 Z"/><path d="M29 43 Q60 32 91 43 L87 72 Q60 80 33 72 Z"/><path d="M30 28 Q60 19 90 28"/><path d="M29 83 Q60 89 91 83 L91 132 Q60 126 29 132 Z"/><path d="M29 83 L29 132 M91 83 L91 132"/><path d="M33 145 Q60 138 87 145 L92 170 Q60 183 28 170 Z"/><path d="M31 190 Q60 199 89 190"/><path d="M18 65 L9 61 M102 65 L111 61"/></g></svg>`,
  },
  bus: {
    name: 'Autobús',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 280" width="90" height="68"><g stroke="#111" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M25 35 L13 29 L9 39 L23 47"/><path d="M115 35 L127 29 L131 39 L117 47"/><path d="M18 65 Q9 65 9 75 L9 94 Q9 101 18 101 L25 97 L25 69 Z"/><path d="M122 65 Q131 65 131 75 L131 94 Q131 101 122 101 L115 97 L115 69 Z"/><path d="M18 184 Q9 184 9 194 L9 213 Q9 220 18 220 L25 216 L25 188 Z"/><path d="M122 184 Q131 184 131 194 L131 213 Q131 220 122 220 L115 216 L115 188 Z"/><path d="M43 8 Q70 2 97 8 Q116 13 118 34 L118 244 Q116 265 97 271 Q70 278 43 271 Q24 265 22 244 L22 34 Q24 13 43 8 Z"/><path d="M34 28 Q70 17 106 28 L108 48 Q70 57 32 48 Z"/><path d="M37 53 L103 53"/><path d="M34 65 L106 65 L106 207 L34 207 Z"/><path d="M43 77 L97 77 L97 103 L43 103 Z"/><path d="M43 111 L97 111 L97 137 L43 137 Z"/><path d="M43 145 L97 145 L97 171 L43 171 Z"/><path d="M43 179 L97 179 L97 195 L43 195 Z"/><path d="M27 67 L27 205"/><path d="M113 67 L113 205"/><path d="M33 218 Q70 226 107 218 L105 247 Q70 259 35 247 Z"/><path d="M44 237 L96 237"/><path d="M48 13 Q70 8 92 13"/></g></svg>`,
  },
  motorcycle: {
    name: 'Motocicleta',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 240" width="90" height="68"><g stroke="#111" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M60 7 C49 7 44 17 44 31 L44 43 C44 56 50 64 60 64 C70 64 76 56 76 43 L76 31 C76 17 71 7 60 7 Z"/><path d="M60 13 L60 58"/><path d="M38 52 Q60 59 82 52"/><path d="M39 49 L31 42 M81 49 L89 42"/><path d="M47 57 L51 83 M73 57 L69 83"/><path d="M43 78 Q60 68 77 78 L82 105 Q80 119 60 122 Q40 119 38 105 Z"/><path d="M47 125 Q60 119 73 125 L72 157 Q60 165 48 157 Z"/><path d="M43 158 Q60 166 77 158 L73 179 Q60 188 47 179 Z"/><path d="M42 111 L34 132 L39 153 L51 158 L60 148 L69 158 L81 153 L86 132 L78 111"/><path d="M47 132 L73 132 M48 144 L72 144"/><path d="M60 176 C50 176 45 185 45 199 L45 211 C45 225 51 233 60 233 C69 233 75 225 75 211 L75 199 C75 185 70 176 60 176 Z"/><path d="M60 182 L60 227"/></g></svg>`,
  },
  truck: {
    name: 'Camión',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 260" width="90" height="68"><g stroke="#111" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M19 54 Q10 54 10 65 L10 82 Q10 89 19 89 L25 85 L25 58 Z"/><path d="M121 54 Q130 54 130 65 L130 82 Q130 89 121 89 L115 85 L115 58 Z"/><path d="M19 171 Q10 171 10 182 L10 199 Q10 206 19 206 L25 202 L25 175 Z"/><path d="M121 171 Q130 171 130 182 L130 199 Q130 206 121 206 L115 202 L115 175 Z"/><path d="M30 8 Q70 3 110 8 Q117 10 117 19 L117 151 Q117 160 108 162 L32 162 Q23 160 23 151 L23 19 Q23 10 30 8 Z"/><path d="M31 20 L109 20 L109 146 L31 146 Z"/><path d="M31 31 L109 31"/><path d="M31 136 L109 136"/><path d="M29 166 Q70 158 111 166 L119 181 L119 225 Q117 240 103 245 L37 245 Q23 240 21 225 L21 181 Z"/><path d="M32 177 Q70 169 108 177 L103 201 Q70 207 37 201 Z"/><path d="M29 209 Q70 216 111 209 L107 229 Q70 238 33 229 Z"/><path d="M21 184 L11 179 L11 194 L22 198 M119 184 L129 179 L129 194 L118 198"/><path d="M39 239 L101 239"/></g></svg>`,
  },
};