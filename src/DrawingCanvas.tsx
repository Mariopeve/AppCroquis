import { useRef, useLayoutEffect, useState } from 'react';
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
  const isDrawing = useRef(false);
  const currentPoints = useRef<number[]>([]);
  const startId = useRef<string>('');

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

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // Only start drawing on the stage background, not on existing shapes
    if (e.target !== e.target.getStage()) return;

    isDrawing.current = true;
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    if (!pos) return;

    currentPoints.current = [pos.x, pos.y];
    startId.current = crypto.randomUUID();
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing.current) return;

    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    if (tool === 'freehand') {
      currentPoints.current = [...currentPoints.current, pos.x, pos.y];
    } else if (tool === 'line') {
      // For lines, keep only start point and current point
      currentPoints.current = [
        currentPoints.current[0],
        currentPoints.current[1],
        pos.x,
        pos.y,
      ];
    }
    // Force re-render to show the in-progress stroke
    // We don't update parent state here - only local ref
  };

  const handleMouseUp = () => {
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
  };

  const handleMouseLeave = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // Only end stroke if mouse leaves the stage entirely
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos || pos.x < 0 || pos.y < 0 || pos.x > stage.width() || pos.y > stage.height()) {
      handleMouseUp();
    }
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

  const inProgressLine = isDrawing.current && currentPoints.current.length >= 4 ? (
    <Line
      points={currentPoints.current}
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