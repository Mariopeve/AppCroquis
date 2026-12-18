// CroquisPR native file format (.croquispr)
// JSON-based editable file format with versioning

import { SketchElement, VehicleType } from '../assets/vehiclePaths';
import { ScenarioType } from '../assets/scenarioPaths';

export const FILE_FORMAT_VERSION = 1;
export const FILE_EXTENSION = '.croquispr';
export const FILE_MIME_TYPE = 'application/json';

export interface CroquisPRFile {
  version: number;
  title: string;
  elements: SketchElement[];
  exportedAt?: string; // ISO timestamp for export tracking
  metadata?: CroquisPRFileMetadata;
}

export interface CroquisPRFileMetadata {
  createdAt: string;
  modifiedAt: string;
  elementCounts: {
    strokes: number;
    vehicles: number;
    scenarios: number;
  };
}

export interface CroquisPRFileValidationResult {
  valid: boolean;
  error?: string;
  file?: CroquisPRFile;
}

export function validateCroquisPRFile(data: unknown): CroquisPRFileValidationResult {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'El archivo no es un objeto JSON válido.' };
  }

  const obj = data as Record<string, unknown>;

  // Check version
  if (typeof obj.version !== 'number' || obj.version !== FILE_FORMAT_VERSION) {
    return {
      valid: false,
      error: `Versión de archivo no soportada. Se esperaba v${FILE_FORMAT_VERSION}, se encontró v${obj.version}.`
    };
  }

  // Check title
  if (typeof obj.title !== 'string') {
    return { valid: false, error: 'El título del croquis es requerido y debe ser texto.' };
  }

  // Check elements array
  if (!Array.isArray(obj.elements)) {
    return { valid: false, error: 'Los elementos del croquis deben ser un array.' };
  }

  // Validate each element
  for (let i = 0; i < obj.elements.length; i++) {
    const el = obj.elements[i];
    const elementValidation = validateSketchElement(el, i);
    if (!elementValidation.valid) {
      return elementValidation;
    }
  }

  return { valid: true, file: obj as unknown as CroquisPRFile };
}

function validateSketchElement(el: unknown, index: number): CroquisPRFileValidationResult {
  if (!el || typeof el !== 'object') {
    return { valid: false, error: `Elemento ${index}: debe ser un objeto.` };
  }

  const obj = el as Record<string, unknown>;

  // Check required fields
  if (typeof obj.id !== 'string' || !obj.id) {
    return { valid: false, error: `Elemento ${index}: ID requerido y debe ser texto.` };
  }

  if (typeof obj.type !== 'string') {
    return { valid: false, error: `Elemento ${index}: tipo requerido.` };
  }

  // Validate by type
  switch (obj.type) {
    case 'freehand':
    case 'line':
      return validateStrokeElement(obj, index);
    case 'vehicle':
      return validateVehicleElement(obj, index);
    case 'scenario':
      return validateScenarioElement(obj, index);
    default:
      return { valid: false, error: `Elemento ${index}: tipo desconocido '${obj.type}'.` };
  }
}

function validateStrokeElement(obj: Record<string, unknown>, index: number): CroquisPRFileValidationResult {
  if (!Array.isArray(obj.points) || obj.points.length < 4) {
    return { valid: false, error: `Elemento ${index} (trazo): puntos requeridos (mínimo 4 números).` };
  }
  if (typeof obj.stroke !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(obj.stroke)) {
    return { valid: false, error: `Elemento ${index} (trazo): color de trazo inválido.` };
  }
  if (typeof obj.strokeWidth !== 'number' || obj.strokeWidth <= 0) {
    return { valid: false, error: `Elemento ${index} (trazo): grosor de trazo inválido.` };
  }
  // strokeStyle is optional, default to 'solid'
  if (obj.strokeStyle !== undefined) {
    const validStyles: string[] = ['solid', 'dashed', 'arrow', 'arrow-dashed', 'dots'];
    if (!validStyles.includes(obj.strokeStyle as string)) {
      return { valid: false, error: `Elemento ${index} (trazo): estilo de trazo inválido.` };
    }
  }
  return { valid: true };
}

function validateVehicleElement(obj: Record<string, unknown>, index: number): CroquisPRFileValidationResult {
  const validVehicleTypes: VehicleType[] = ['car', 'bus', 'motorcycle', 'truck'];
  if (!validVehicleTypes.includes(obj.vehicleType as VehicleType)) {
    return { valid: false, error: `Elemento ${index} (vehículo): tipo de vehículo inválido.` };
  }
  if (typeof obj.x !== 'number' || typeof obj.y !== 'number') {
    return { valid: false, error: `Elemento ${index} (vehículo): posición (x, y) requerida.` };
  }
  if (typeof obj.width !== 'number' || typeof obj.height !== 'number' || obj.width <= 0 || obj.height <= 0) {
    return { valid: false, error: `Elemento ${index} (vehículo): dimensiones inválidas.` };
  }
  if (typeof obj.rotation !== 'number') {
    return { valid: false, error: `Elemento ${index} (vehículo): rotación requerida.` };
  }
  return { valid: true };
}

function validateScenarioElement(obj: Record<string, unknown>, index: number): CroquisPRFileValidationResult {
  const validScenarioTypes: ScenarioType[] = ['carretera_recta', 'cruce_4_vias', 'cruce_en_t', 'rotonda_4_salidas'];
  if (!validScenarioTypes.includes(obj.scenarioType as ScenarioType)) {
    return { valid: false, error: `Elemento ${index} (escenario): tipo de escenario inválido.` };
  }
  if (typeof obj.x !== 'number' || typeof obj.y !== 'number') {
    return { valid: false, error: `Elemento ${index} (escenario): posición (x, y) requerida.` };
  }
  if (typeof obj.width !== 'number' || typeof obj.height !== 'number' || obj.width <= 0 || obj.height <= 0) {
    return { valid: false, error: `Elemento ${index} (escenario): dimensiones inválidas.` };
  }
  if (typeof obj.rotation !== 'number') {
    return { valid: false, error: `Elemento ${index} (escenario): rotación requerida.` };
  }
  return { valid: true };
}

export function createCroquisPRFile(title: string, elements: SketchElement[]): CroquisPRFile {
  const now = new Date().toISOString();
  const counts = {
    strokes: elements.filter(e => e.type === 'freehand' || e.type === 'line').length,
    vehicles: elements.filter(e => e.type === 'vehicle').length,
    scenarios: elements.filter(e => e.type === 'scenario').length,
  };

  return {
    version: FILE_FORMAT_VERSION,
    title: title.trim() || 'Croquis sin título',
    elements,
    metadata: {
      createdAt: now,
      modifiedAt: now,
      elementCounts: counts,
    },
  };
}

export function updateCroquisPRFileMetadata(file: CroquisPRFile, elements: SketchElement[]): CroquisPRFile {
  const counts = {
    strokes: elements.filter(e => e.type === 'freehand' || e.type === 'line').length,
    vehicles: elements.filter(e => e.type === 'vehicle').length,
    scenarios: elements.filter(e => e.type === 'scenario').length,
  };

  const newMetadata: CroquisPRFileMetadata = {
    createdAt: file.metadata?.createdAt || new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    elementCounts: counts,
  };

  return {
    ...file,
    elements,
    metadata: newMetadata,
  };
}

export function formatExportTimestamp(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}