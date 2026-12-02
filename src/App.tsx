import { useState } from 'react';
import DrawingCanvas from './DrawingCanvas';
import './App.css';

function App() {
  const [tool, setTool] = useState<'freehand' | 'line'>('freehand');
  const [clearCanvas, setClearCanvas] = useState<(() => void)>(() => {});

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
          <button onClick={clearCanvas}>Clear</button>
        </div>
      </header>
      <main className="app-main">
        <DrawingCanvas tool={tool} onClear={setClearCanvas} />
      </main>
    </div>
  )
}

export default App