import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { Stage, Layer, Line } from 'react-konva';
import Konva from 'konva';
import './DrawingCanvas.css';

export type Tool = 'freehand' | 'line';

export interface SketchElement {
  id: string;
  type: Tool;
  points: number[];
}

interface DrawingCanvasProps {
  elements: SketchElement[];
  tool: Tool;
  onCommit: (element: SketchElement) => void;
}

const DrawingCanvas = ({ elements, tool, onCommit }: DrawingCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  // Local state for in-progress preview - triggers re-renders during drawing
  const [inProgressPoints, setInProgressPoints] = useState<number[]>([]);
  const isDrawing = useRef(false);
  const currentPoints = useRef<number[]>([]);
  const startId = useRef<string>('');
  const globalMouseUpRef = useRef<((e: MouseEvent) => void) | null>(null);

  useLayoutEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        const height = containerRef.current.offsetHeight;
        setDimensions((prev) => {
          if (prev.width === width && prev.height === height) {
            return prev;
          }
          return { width, height };
        });
      }
    };
    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Internal commit logic - shared by Konva mouseup and global mouseup
  const commitDrawing = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;

    // Only commit if we have a valid stroke (at least 2 points = 4 coordinates)
    if (currentPoints.current.length >= 4) {
      const element: SketchElement = {
        id: startId.current,
        type: tool,
        points: currentPoints.current,
      };
      onCommit(element);
    }

    currentPoints.current = [];
    startId.current = '';
    setInProgressPoints([]);
    detachGlobalMouseUp();
  };

  // Global mouseup handler to commit when mouse is released anywhere while drawing
  const attachGlobalMouseUp = () => {
    if (globalMouseUpRef.current) return;
    const handler = () => {
      if (isDrawing.current) {
        commitDrawing();
      }
    };
    window.addEventListener('mouseup', handler);
    globalMouseUpRef.current = handler;
  };

  const detachGlobalMouseUp = () => {
    if (globalMouseUpRef.current) {
      window.removeEventListener('mouseup', globalMouseUpRef.current);
      globalMouseUpRef.current = null;
    }
  };

  // Escape key to cancel drawing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawing.current) {
        cancelDrawing();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const cancelDrawing = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    currentPoints.current = [];
    startId.current = '';
    setInProgressPoints([]);
    detachGlobalMouseUp();
  };

  const handleMouseDown = (_e: Konva.KonvaEventObject<MouseEvent>) => {
    // Only start drawing on the stage background, not on existing shapes
    if (_e.target !== _e.target.getStage()) return;

    isDrawing.current = true;
    const stage = _e.target.getStage();
    const pos = stage.getPointerPosition();
    if (!pos) return;

    currentPoints.current = [pos.x, pos.y];
    setInProgressPoints([pos.x, pos.y]);
    startId.current = crypto.randomUUID();
    attachGlobalMouseUp();
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing.current) return;

    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    if (tool === 'freehand') {
      currentPoints.current = [...currentPoints.current, pos.x, pos.y];
      setInProgressPoints(currentPoints.current);
    } else if (tool === 'line') {
      // For lines, keep only start point and current point
      currentPoints.current = [
        currentPoints.current[0],
        currentPoints.current[1],
        pos.x,
        pos.y,
      ];
      setInProgressPoints(currentPoints.current);
    }
    // State update above triggers re-render for live preview
  };

  const handleMouseUp = (_e: Konva.KonvaEventObject<MouseEvent>) => {
    commitDrawing();
  };

  const handleMouseLeave = () => {
    // When mouse leaves the stage, do NOT auto-commit.
    // The global mouseup handler will handle commit when the button is released.
    // We just stop receiving mousemove events until mouse re-enters.
  };

  // Render committed elements + in-progress stroke
  const committedLines = elements.map((el) => (
    <Line
      key={el.id}
      points={el.points}
      stroke="#000000"
      strokeWidth={2}
      tension={el.type === 'freehand' ? 0.5 : 0}
      lineCap="round"
      lineJoin="round"
    />
  ));

  // Show preview from first valid movement for freehand (2 coords = 1 point),
  // and from first movement for line (4 coords = 2 points)
  const minCoords = tool === 'freehand' ? 2 : 4;
  const inProgressLine = isDrawing.current && inProgressPoints.length >= minCoords ? (
    <Line
      points={inProgressPoints}
      stroke="#000000"
      strokeWidth={2}
      tension={tool === 'freehand' ? 0.5 : 0}
      lineCap="round"
      lineJoin="round"
      opacity={0.8}
    />
  ) : null;

  return (
    <div className="canvas-container" ref={containerRef}>
      {dimensions.width > 0 && dimensions.height > 0 && (
        <Stage
          width={dimensions.width}
          height={dimensions.height}
          className="konva-stage"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          <Layer>
            {committedLines}
            {inProgressLine}
          </Layer>
        </Stage>
      )}
    </div>
  );
};

export default DrawingCanvas;