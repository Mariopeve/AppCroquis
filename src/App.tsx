import { useState, useCallback, useEffect } from 'react';
import { useHistory } from './useHistory';
import DrawingCanvas, { SketchElement, Tool, VehicleType } from './DrawingCanvas';
import './App.css';

function App() {
  const [tool, setTool] = useState<Tool>('freehand');
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType | null>('car');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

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
  }, [push]);

  // Selection callback - does not create history entries
  const handleSelectVehicle = useCallback((id: string | null) => {
    setSelectedVehicleId(id);
  }, []);

  // Clear canvas - creates a history entry (only if not already empty)
  const handleClear = useCallback(() => {
    push((prev) => (prev.length === 0 ? prev : []));
  }, [push]);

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
  const vehicleLabels: Record<VehicleType, string> = {
    car: 'Turismo',
    bus: 'Autobús',
    motorcycle: 'Motocicleta',
    truck: 'Camión',
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>CroquisPR</h1>
        <p>Aplicación para croquis de accidentes de tráfico</p>
        <div className="toolbar">
          <div className="toolbar-group">
            <button
              className={tool === 'freehand' ? 'active' : ''}
              onClick={() => setTool('freehand')}
              title="Trazado libre"
              aria-pressed={tool === 'freehand'}
            >
              Trazado libre
            </button>
            <button
              className={tool === 'line' ? 'active' : ''}
              onClick={() => setTool('line')}
              title="Línea recta"
              aria-pressed={tool === 'line'}
            >
              Línea
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-group">
            {vehicleTypes.map((vType) => (
              <button
                key={vType}
                className={tool === 'vehicle' && selectedVehicleType === vType ? 'active' : ''}
                onClick={() => {
                  setTool('vehicle');
                  setSelectedVehicleType(vType);
                }}
                title={vehicleLabels[vType]}
                aria-pressed={tool === 'vehicle' && selectedVehicleType === vType}
              >
                {vehicleLabels[vType]}
              </button>
            ))}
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
      </header>
      <main className="app-main">
        <DrawingCanvas
          elements={elements}
          tool={tool}
          selectedVehicleType={selectedVehicleType}
          selectedVehicleId={selectedVehicleId}
          onSelectVehicle={handleSelectVehicle}
          onCommit={handleCommit}
        />
      </main>
    </div>
  );
}

export default App;