import { useState, useCallback, useEffect } from 'react';
import { useHistory } from './useHistory';
import DrawingCanvas, { SketchElement, Tool } from './DrawingCanvas';
import './App.css';

function App() {
  const [tool, setTool] = useState<Tool>('freehand');

  // History hook manages the committed drawing elements
  const { state: elements, push, undo, redo, canUndo, canRedo } = useHistory<SketchElement[]>([]);

  // Commit a completed stroke from DrawingCanvas
  const handleCommit = useCallback((element: SketchElement) => {
    push((prev) => [...prev, element]);
  }, [push]);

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

  return (
    <div className="app">
      <header className="app-header">
        <h1>CroquisPR</h1>
        <p>Traffic Accident Sketch Application</p>
        <div className="toolbar">
          <button
            className={tool === 'freehand' ? 'active' : ''}
            onClick={() => setTool('freehand')}
          >
            Freehand
          </button>
          <button
            className={tool === 'line' ? 'active' : ''}
            onClick={() => setTool('line')}
          >
            Line
          </button>
          <button onClick={handleClear}>Clear</button>
          <div className="toolbar-divider" />
          <button
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            Undo
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z / Ctrl+Y)"
          >
            Redo
          </button>
        </div>
      </header>
      <main className="app-main">
        <DrawingCanvas
          elements={elements}
          tool={tool}
          onCommit={handleCommit}
        />
      </main>
    </div>
  );
}

export default App;