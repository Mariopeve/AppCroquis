import { useState, useCallback, useEffect, useRef } from 'react';
import { useHistory } from './useHistory';
import DrawingCanvas, { SketchElement, Tool, VehicleType, ScenarioType, DrawingCanvasRef, StrokeStyle } from './DrawingCanvas';
import { scenarioPathsMap } from './assets/scenarioPaths';
import { vehiclePreviewsMap } from './assets/vehiclePaths';
import { createCroquisPRFile, formatExportTimestamp } from './types/fileFormat';
import { exportPNG, exportPDF, downloadBlob, shareBlob } from './utils/export';
import { saveCroquisPRFile, loadCroquisPRFile, isFileSystemAccessSupported, FileHandle } from './utils/fileHandling';
import './App.css';

function App() {
  const [tool, setTool] = useState<Tool>('freehand');
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType | null>('car');
  const [selectedScenarioType, setSelectedScenarioType] = useState<ScenarioType | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [isScenarioPanelOpen, setIsScenarioPanelOpen] = useState(false);
  const [isVehiclePanelOpen, setIsVehiclePanelOpen] = useState(false);
  const [isStrokePanelOpen, setIsStrokePanelOpen] = useState(false);
  const [strokeColor, setStrokeColor] = useState<string>('#000000');
  const [strokeWidth, setStrokeWidth] = useState<number>(2);
  const [strokeStyle, setStrokeStyle] = useState<StrokeStyle>('solid');
  const [isEraserMode, setIsEraserMode] = useState(false);

  // Sketch title and file handling
  const [sketchTitle, setSketchTitle] = useState<string>('');
  const [fileHandle, setFileHandle] = useState<FileHandle | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Dialogs
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Refs
  const canvasRef = useRef<DrawingCanvasRef>(null);

  // History hook manages the committed drawing elements
  const { state: elements, push, undo, redo, canUndo, canRedo } = useHistory<SketchElement[]>([]);

  // Commit a completed stroke or update from DrawingCanvas (creates history entry)
  const handleCommit = useCallback((element: SketchElement | ((prev: SketchElement[]) => SketchElement[])) => {
    push((prev) => {
      if (typeof element === 'function') {
        return element(prev);
      }
      return [...prev, element];
    });
    setIsDirty(true);
  }, [push]);

  // Selection callback - does not create history entries
  const handleSelectVehicle = useCallback((id: string | null) => {
    setSelectedVehicleId(id);
  }, []);

  // Exit eraser mode callback
  const handleExitEraserMode = useCallback(() => {
    setIsEraserMode(false);
    setIsStrokePanelOpen(false);
  }, []);

  // Clear canvas - creates a history entry (only if not already empty)
  const handleClear = useCallback(() => {
    push((prev) => (prev.length === 0 ? prev : []));
    setIsDirty(true);
  }, [push]);

  // Save sketch
  const handleSave = useCallback(async () => {
    if (!fileHandle && !isFileSystemAccessSupported()) {
      // No file handle and no File System Access API - just download
      const file = createCroquisPRFile(sketchTitle, elements);
      const json = JSON.stringify(file, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const suggestedName = `${file.title.replace(/[<>:"\/\\|?*]/g, '_') || 'croquis'}.croquispr`;
      downloadBlob(blob, suggestedName);
      return;
    }

    if (fileHandle) {
      // Has existing handle - ask for confirmation
      setShowSaveConfirm(true);
      return;
    }

    // First save - show file picker
    const file = createCroquisPRFile(sketchTitle, elements);
    const result = await saveCroquisPRFile(file);
    if (result.success && result.fileHandle) {
      setFileHandle(result.fileHandle);
      setIsDirty(false);
    } else if (result.error && !result.cancelled) {
      alert(result.error);
    }
  }, [fileHandle, sketchTitle, elements]);

  // Confirm save to existing file
  const handleSaveConfirm = useCallback(async () => {
    setShowSaveConfirm(false);
    const file = createCroquisPRFile(sketchTitle, elements);
    const result = await saveCroquisPRFile(file, fileHandle || undefined);
    if (result.success && result.fileHandle) {
      setFileHandle(result.fileHandle);
      setIsDirty(false);
    } else if (result.error && !result.cancelled) {
      alert(result.error);
    }
  }, [fileHandle, sketchTitle, elements]);

  // Export sketch
  const handleExport = useCallback(() => {
    setExportError(null);
    setShowExportDialog(true);
  }, []);

  // Handle PNG export
  const handleExportPNG = useCallback(async () => {
    const stage = canvasRef.current?.getStage();
    if (!stage) {
      setExportError('No hay lienzo disponible.');
      return;
    }

    const timestamp = formatExportTimestamp();
    const result = await exportPNG({
      title: sketchTitle || 'Croquis sin título',
      timestamp,
      stage,
    });

    if (result.success && result.blob) {
      const filename = `${(sketchTitle || 'croquis').replace(/[<>:"\/\\|?*]/g, '_')}.png`;
      const shared = await shareBlob(result.blob, filename, sketchTitle || 'CroquisPR');
      if (!shared) {
        downloadBlob(result.blob, filename);
      }
      setShowExportDialog(false);
    } else {
      setExportError(result.error || 'Error al exportar PNG');
    }
  }, [sketchTitle]);

  // Handle PDF export
  const handleExportPDF = useCallback(async () => {
    const stage = canvasRef.current?.getStage();
    if (!stage) {
      setExportError('No hay lienzo disponible.');
      return;
    }

    const timestamp = formatExportTimestamp();
    const result = await exportPDF({
      title: sketchTitle || 'Croquis sin título',
      timestamp,
      stage,
    });

    if (result.success) {
      // PDF export opens print dialog, so we just close the export dialog
      setShowExportDialog(false);
    } else {
      setExportError(result.error || 'Error al exportar PDF');
    }
  }, [sketchTitle]);

  // Import sketch
  const handleImport = useCallback(async () => {
    if (isDirty || elements.length > 0) {
      setShowImportConfirm(true);
      return;
    }

    await performImport();
  }, [isDirty, elements.length]);

  // Perform the actual import (separated for reuse)
  const performImport = useCallback(async () => {
    const result = await loadCroquisPRFile();
    if (result.cancelled) return;

    if (result.success && result.file) {
      // Replace the current sketch
      push(() => result.file!.elements);
      setSketchTitle(result.file.title);
      setFileHandle(null); // New sketch, no file handle yet
      setIsDirty(false);
      // Clear history by replacing state
    } else if (result.error) {
      alert(result.error);
    }
  }, [push]);

  // Import confirmation handler
  const handleImportConfirm = useCallback(async () => {
    setShowImportConfirm(false);
    await performImport();
  }, [performImport]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't interfere with editable fields
      const target = e.target as HTMLElement;
      const isEditing = target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT';

      if (isEditing) return;

      // Delete key for selected objects
      if (e.key === 'Delete' || e.key === 'Supr') {
        if (selectedVehicleId) {
          e.preventDefault();
          handleCommit(prev => prev.filter(el => el.id !== selectedVehicleId));
          handleSelectVehicle(null);
          return;
        }
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (!modifier) return;

      if (e.key === 'z' || e.key === 'Z') {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      } else if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const vehicleTypes: VehicleType[] = ['car', 'bus', 'motorcycle', 'truck'];

  const scenarioTypes: readonly ScenarioType[] = ['carretera_recta', 'cruce_4_vias', 'cruce_en_t', 'rotonda_4_salidas'] as const;
  return (
    <div className="app">
      <header className="app-header">
        <h1>CroquisPR</h1>
        <div className="sketch-title-container">
          <input
            type="text"
            className="sketch-title-input"
            value={sketchTitle}
            onChange={(e) => setSketchTitle(e.target.value)}
            placeholder="Título del croquis"
            aria-label="Título del croquis"
          />
        </div>
        <div className="toolbar">
          <div className="toolbar-group">
            <button
              className={tool === 'freehand' ? 'active' : ''}
              onClick={() => {
                setTool('freehand');
                setIsScenarioPanelOpen(false);
                setIsVehiclePanelOpen(false);
                setIsStrokePanelOpen(false);
                setIsEraserMode(false);
              }}
              title="Trazado libre"
              aria-pressed={tool === 'freehand'}
            >
              Trazado libre
            </button>
            <button
              className={tool === 'line' ? 'active' : ''}
              onClick={() => {
                setTool('line');
                setIsScenarioPanelOpen(false);
                setIsVehiclePanelOpen(false);
                setIsStrokePanelOpen(false);
                setIsEraserMode(false);
              }}
              title="Línea recta"
              aria-pressed={tool === 'line'}
            >
              Línea
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-group">
            <button
              className={isVehiclePanelOpen || tool === 'vehicle' ? 'active' : ''}
              onClick={() => {
                if (tool === 'vehicle') {
                  setIsVehiclePanelOpen((prev) => !prev);
                } else {
                  setTool('vehicle');
                  setIsVehiclePanelOpen(true);
                }
                setIsScenarioPanelOpen(false);
                setIsStrokePanelOpen(false);
                setIsEraserMode(false);
              }}
              title="Vehículos"
              aria-pressed={tool === 'vehicle' || isVehiclePanelOpen}
            >
              Vehículos
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-group">
            <button
              className={isStrokePanelOpen || isEraserMode ? 'active' : ''}
              onClick={() => {
                if (isEraserMode) {
                  handleExitEraserMode();
                } else {
                  setIsStrokePanelOpen((prev) => !prev);
                }
                setIsVehiclePanelOpen(false);
                setIsScenarioPanelOpen(false);
              }}
              title="Configuración de trazos y borrador"
              aria-pressed={isEraserMode || isStrokePanelOpen}
            >
              Trazo
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-group">
            <button
              className={isScenarioPanelOpen || tool === 'scenario' ? 'active' : ''}
              onClick={() => {
                setIsScenarioPanelOpen((prev) => !prev);
                setIsVehiclePanelOpen(false);
                setIsStrokePanelOpen(false);
                setIsEraserMode(false);
              }}
              title="Escenarios"
              aria-pressed={isScenarioPanelOpen}
            >
              Escenarios
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-group">
            <button
              onClick={handleSave}
              title="Guardar croquis (.croquispr)"
              disabled={elements.length === 0}
            >
              Guardar
            </button>
            <button
              onClick={handleExport}
              title="Exportar (PNG/PDF)"
              disabled={elements.length === 0}
            >
              Exportar
            </button>
            <button
              onClick={handleImport}
              title="Importar croquis (.croquispr)"
            >
              Importar
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-group">
            <button
              onClick={handleClear}
              title="Limpiar lienzo"
            >
              Limpiar lienzo
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-group">
            <button
              onClick={undo}
              disabled={!canUndo}
              title="Deshacer (Ctrl+Z)"
              aria-label="Deshacer"
            >
              Deshacer
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              title="Rehacer (Ctrl+Shift+Z / Ctrl+Y)"
              aria-label="Rehacer"
            >
              Rehacer
            </button>
          </div>
        </div>
        {isScenarioPanelOpen && (
          <div className="scenario-panel tool-panel">
            {scenarioTypes.map((sType) => {
              const scenario = scenarioPathsMap[sType];
              return (
                <button
                  key={sType}
                  className={`scenario-card ${tool === 'scenario' && selectedScenarioType === sType ? 'active' : ''}`}
                  onClick={() => {
                    setTool('scenario');
                    setSelectedScenarioType(sType);
                  }}
                  title={scenario.name}
                  aria-pressed={tool === 'scenario' && selectedScenarioType === sType}
                >
                  <img src={scenario.url} alt={scenario.name} className="scenario-preview" />
                  <span className="scenario-label">{scenario.name}</span>
                </button>
              );
            })}
          </div>
        )}
        {isVehiclePanelOpen && (
          <div className="vehicle-panel tool-panel">
            {vehicleTypes.map((vType) => {
              const preview = vehiclePreviewsMap[vType];
              return (
                <button
                  key={vType}
                  className={`vehicle-card ${tool === 'vehicle' && selectedVehicleType === vType ? 'active' : ''}`}
                  onClick={() => {
                    setTool('vehicle');
                    setSelectedVehicleType(vType);
                  }}
                  title={preview.name}
                  aria-pressed={tool === 'vehicle' && selectedVehicleType === vType}
                >
                  <div className="vehicle-preview" dangerouslySetInnerHTML={{ __html: preview.svg }} />
                  <span className="vehicle-label">{preview.name}</span>
                </button>
              );
            })}
          </div>
        )}
        {isStrokePanelOpen && (
          <div className="stroke-panel tool-panel" role="region" aria-label="Configuración de trazos">
            <div className="stroke-panel-section">
              <span className="stroke-panel-label">Grosor</span>
              <div className="thickness-options" role="group" aria-label="Grosor del trazo">
                <button
                  className={`thickness-option ${strokeWidth === 1 ? 'active' : ''}`}
                  onClick={() => setStrokeWidth(1)}
                  title="Grosor 1px"
                  aria-label="Grosor 1px"
                  aria-pressed={strokeWidth === 1}
                >
                  1px
                </button>
                <button
                  className={`thickness-option ${strokeWidth === 2 ? 'active' : ''}`}
                  onClick={() => setStrokeWidth(2)}
                  title="Grosor 2px"
                  aria-label="Grosor 2px"
                  aria-pressed={strokeWidth === 2}
                >
                  2px
                </button>
                <button
                  className={`thickness-option ${strokeWidth === 3 ? 'active' : ''}`}
                  onClick={() => setStrokeWidth(3)}
                  title="Grosor 3px"
                  aria-label="Grosor 3px"
                  aria-pressed={strokeWidth === 3}
                >
                  3px
                </button>
                <button
                  className={`thickness-option ${strokeWidth === 4 ? 'active' : ''}`}
                  onClick={() => setStrokeWidth(4)}
                  title="Grosor 4px"
                  aria-label="Grosor 4px"
                  aria-pressed={strokeWidth === 4}
                >
                  4px
                </button>
              </div>
            </div>
            <div className="stroke-panel-divider" aria-hidden="true" />
            <div className="stroke-panel-section">
              <span className="stroke-panel-label">Color</span>
              <div className="color-options" role="group" aria-label="Color del trazo">
                <button
                  className={`color-option ${strokeColor === '#000000' ? 'active' : ''}`}
                  onClick={() => setStrokeColor('#000000')}
                  title="Negro"
                  aria-label="Negro"
                  aria-pressed={strokeColor === '#000000'}
                  style={{ backgroundColor: '#000000' }}
                >
                  <span className="color-swatch-label">Negro</span>
                </button>
                <button
                  className={`color-option ${strokeColor === '#EF4444' ? 'active' : ''}`}
                  onClick={() => setStrokeColor('#EF4444')}
                  title="Rojo"
                  aria-label="Rojo"
                  aria-pressed={strokeColor === '#EF4444'}
                  style={{ backgroundColor: '#EF4444' }}
                >
                  <span className="color-swatch-label">Rojo</span>
                </button>
                <button
                  className={`color-option ${strokeColor === '#3B82F6' ? 'active' : ''}`}
                  onClick={() => setStrokeColor('#3B82F6')}
                  title="Azul"
                  aria-label="Azul"
                  aria-pressed={strokeColor === '#3B82F6'}
                  style={{ backgroundColor: '#3B82F6' }}
                >
                  <span className="color-swatch-label">Azul</span>
                </button>
                <button
                  className={`color-option ${strokeColor === '#22C55E' ? 'active' : ''}`}
                  onClick={() => setStrokeColor('#22C55E')}
                  title="Verde"
                  aria-label="Verde"
                  aria-pressed={strokeColor === '#22C55E'}
                  style={{ backgroundColor: '#22C55E' }}
                >
                  <span className="color-swatch-label">Verde</span>
                </button>
                <button
                  className={`color-option ${strokeColor === '#EAB308' ? 'active' : ''}`}
                  onClick={() => setStrokeColor('#EAB308')}
                  title="Amarillo"
                  aria-label="Amarillo"
                  aria-pressed={strokeColor === '#EAB308'}
                  style={{ backgroundColor: '#EAB308' }}
                >
                  <span className="color-swatch-label">Amarillo</span>
                </button>
              </div>
            </div>
            <div className="stroke-panel-divider" aria-hidden="true" />
            <div className="stroke-panel-section">
              <span className="stroke-panel-label">Tipo</span>
              <div className="stroke-style-options" role="group" aria-label="Tipo de trazo">
                <button
                  className={`stroke-style-option ${strokeStyle === 'solid' ? 'active' : ''}`}
                  onClick={() => setStrokeStyle('solid')}
                  title="Línea continua"
                  aria-label="Línea continua"
                  aria-pressed={strokeStyle === 'solid'}
                >
                  <svg width="28" height="16" viewBox="0 0 28 16" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="2" y1="8" x2="26" y2="8" stroke-linecap="round"/>
                  </svg>
                </button>
                <button
                  className={`stroke-style-option ${strokeStyle === 'dashed' ? 'active' : ''}`}
                  onClick={() => setStrokeStyle('dashed')}
                  title="Línea discontinua"
                  aria-label="Línea discontinua"
                  aria-pressed={strokeStyle === 'dashed'}
                >
                  <svg width="28" height="16" viewBox="0 0 28 16" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6,3">
                    <line x1="2" y1="8" x2="26" y2="8" stroke-linecap="round"/>
                  </svg>
                </button>
                <button
                  className={`stroke-style-option ${strokeStyle === 'arrow' ? 'active' : ''}`}
                  onClick={() => setStrokeStyle('arrow')}
                  title="Flecha continua"
                  aria-label="Flecha continua"
                  aria-pressed={strokeStyle === 'arrow'}
                >
                  <svg width="28" height="16" viewBox="0 0 28 16" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="2" y1="8" x2="22" y2="8" stroke-linecap="round"/>
                    <polygon points="22,4 22,12 27,8" fill="currentColor"/>
                  </svg>
                </button>
                <button
                  className={`stroke-style-option ${strokeStyle === 'arrow-dashed' ? 'active' : ''}`}
                  onClick={() => setStrokeStyle('arrow-dashed')}
                  title="Flecha discontinua"
                  aria-label="Flecha discontinua"
                  aria-pressed={strokeStyle === 'arrow-dashed'}
                >
                  <svg width="28" height="16" viewBox="0 0 28 16" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6,3">
                    <line x1="2" y1="8" x2="22" y2="8" stroke-linecap="round"/>
                    <polygon points="22,4 22,12 27,8" fill="currentColor"/>
                  </svg>
                </button>
                <button
                  className={`stroke-style-option ${strokeStyle === 'dots' ? 'active' : ''}`}
                  onClick={() => setStrokeStyle('dots')}
                  title="Puntitos"
                  aria-label="Puntitos"
                  aria-pressed={strokeStyle === 'dots'}
                >
                  <svg width="28" height="16" viewBox="0 0 28 16" fill="currentColor">
                    <circle cx="4" cy="8" r="2"/>
                    <circle cx="10" cy="8" r="2"/>
                    <circle cx="16" cy="8" r="2"/>
                    <circle cx="22" cy="8" r="2"/>
                  </svg>
                </button>
              </div>
            </div>
            <div className="stroke-panel-divider" aria-hidden="true" />
            <div className="stroke-panel-section" role="region" aria-label="Modo borrador">
              <span className="stroke-panel-label">BORRADOR</span>
              <button
                className={`eraser-control ${isEraserMode ? 'active' : ''}`}
                onClick={() => setIsEraserMode((prev) => !prev)}
                title={isEraserMode ? 'Salir del modo borrador' : 'Borrar trazos'}
                aria-label={isEraserMode ? 'Desactivar borrador' : 'Activar borrador'}
                aria-pressed={isEraserMode}
              >
                <svg
                  width={14}
                  height={14}
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width={2}
                >
                  <rect x="1" y="1" width="14" height="14" rx="2"/>
                  <line x1="3" y1="3" x2="13" y2="13"/>
                  <line x1="13" y1="3" x2="3" y2="13"/>
                </svg>
              </button>
            </div>
          </div>
        )}
      </header>
      <main className="app-main">
        <DrawingCanvas
          ref={canvasRef}
          elements={elements}
          tool={tool}
          selectedVehicleType={selectedVehicleType}
          selectedScenarioType={selectedScenarioType}
          selectedVehicleId={selectedVehicleId}
          onSelectVehicle={handleSelectVehicle}
          onCommit={handleCommit}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          strokeStyle={strokeStyle}
          isEraserMode={isEraserMode}
          onExitEraserMode={handleExitEraserMode}
        />
      </main>
      {showExportDialog && (
        <div className="dialog-overlay" onClick={() => setShowExportDialog(false)} role="dialog" aria-modal="true" aria-labelledby="export-dialog-title">
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2 id="export-dialog-title">Exportar croquis</h2>
            {exportError && <div className="dialog-error">{exportError}</div>}
            <div className="dialog-content">
              <p>Seleccione el formato de exportación:</p>
              <div className="dialog-buttons">
                <button onClick={handleExportPNG} disabled={exportError !== null}>
                  <span>PNG</span>
                  <span className="dialog-button-desc">Imagen de alta calidad</span>
                </button>
                <button onClick={handleExportPDF}>
                  <span>PDF</span>
                  <span className="dialog-button-desc">Documento para impresión</span>
                </button>
              </div>
            </div>
            <div className="dialog-footer">
              <button onClick={() => setShowExportDialog(false)} className="dialog-cancel">Cancelar</button>
            </div>
          </div>
        </div>
      )}
      {showSaveConfirm && (
        <div className="dialog-overlay" onClick={() => setShowSaveConfirm(false)} role="dialog" aria-modal="true" aria-labelledby="save-confirm-title">
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2 id="save-confirm-title">Guardar cambios</h2>
            <div className="dialog-content">
              <p>¿Quieres guardar los cambios? Se actualizará el archivo.</p>
            </div>
            <div className="dialog-footer">
              <button onClick={() => setShowSaveConfirm(false)} className="dialog-cancel">Cancelar</button>
              <button onClick={handleSaveConfirm} className="dialog-confirm">Guardar</button>
            </div>
          </div>
        </div>
      )}
      {showImportConfirm && (
        <div className="dialog-overlay" onClick={() => setShowImportConfirm(false)} role="dialog" aria-modal="true" aria-labelledby="import-confirm-title">
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2 id="import-confirm-title">Importar croquis</h2>
            <div className="dialog-content">
              <p>¿Sobrescribir el croquis actual? Se perderán los cambios que no hayas guardado.</p>
            </div>
            <div className="dialog-footer">
              <button onClick={() => setShowImportConfirm(false)} className="dialog-cancel">Cancelar</button>
              <button onClick={handleImportConfirm} className="dialog-confirm">Importar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;