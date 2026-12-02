import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { Stage, Layer, Line, Path, Group } from 'react-konva';
import Konva from 'konva';
import {
  VehicleType,
  VehicleElement,
  StrokeElement,
  SketchElement,
  vehiclePathsMap,
  vehicleDefaultDimensions,
} from './assets/vehiclePaths';
import './DrawingCanvas.css';

export type Tool = 'freehand' | 'line' | 'vehicle';

export type { VehicleType, VehicleElement, StrokeElement, SketchElement };
export { vehiclePathsMap, vehicleDefaultDimensions };

interface DrawingCanvasProps {
  elements: SketchElement[];
  tool: Tool;
  selectedVehicleType: VehicleType | null;
  onCommit: (element: SketchElement) => void;
}

const DrawingCanvas = ({ elements, tool, selectedVehicleType, onCommit }: DrawingCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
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

  const commitDrawing = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;

    if (currentPoints.current.length >= 4) {
      const element: StrokeElement = {
        id: startId.current,
        type: tool as 'freehand' | 'line',
        points: currentPoints.current,
      };
      onCommit(element);
    }

    currentPoints.current = [];
    startId.current = '';
    setInProgressPoints([]);
    detachGlobalMouseUp();
  };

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

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // Only start drawing on the stage background, not on existing shapes
    if (e.target !== e.target.getStage()) return;

    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    if (!pos) return;

    if (tool === 'vehicle' && selectedVehicleType) {
      // Place vehicle at click position
      const defaults = vehicleDefaultDimensions[selectedVehicleType];
      const vehicleElement: VehicleElement = {
        id: crypto.randomUUID(),
        type: 'vehicle',
        vehicleType: selectedVehicleType,
        x: pos.x,
        y: pos.y,
        width: defaults.width,
        height: defaults.height,
        rotation: 0,
      };
      onCommit(vehicleElement);
      return;
    }

    // Freehand or line drawing
    isDrawing.current = true;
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
      currentPoints.current = [
        currentPoints.current[0],
        currentPoints.current[1],
        pos.x,
        pos.y,
      ];
      setInProgressPoints(currentPoints.current);
    }
  };

  const handleMouseUp = (_e: Konva.KonvaEventObject<MouseEvent>) => {
    commitDrawing();
  };

  const handleMouseLeave = () => {
    // When mouse leaves the stage, do NOT auto-commit.
    // The global mouseup handler will handle commit when the button is released.
  };

  // Render committed elements
  const committedElements = elements.map((el) => {
    if (el.type === 'freehand' || el.type === 'line') {
      return (
        <Line
          key={el.id}
          points={el.points}
          stroke="#000000"
          strokeWidth={2}
          tension={el.type === 'freehand' ? 0.5 : 0}
          lineCap="round"
          lineJoin="round"
        />
      );
    }

    if (el.type === 'vehicle') {
      const pathData = vehiclePathsMap[el.vehicleType];
      if (!pathData) return null;

      const { paths, viewBox } = pathData;
      const scaleX = el.width / viewBox.width;
      const scaleY = el.height / viewBox.height;

      // SVG coordinates: origin at top-left, Y down
      // Vehicle element: x,y is center, rotation 0 = pointing up (negative Y)
      // We need to center the SVG at (0,0) then apply scale, rotation, and translation
      const svgCenterX = viewBox.width / 2;
      const svgCenterY = viewBox.height / 2;

      return (
        <Group
          key={el.id}
          x={el.x}
          y={el.y}
          rotation={el.rotation * (180 / Math.PI)}
          offsetX={0}
          offsetY={0}
        >
          {paths.map((pathD: string, index: number) => (
            <Path
              key={index}
              data={pathD}
              stroke="#000000"
              strokeWidth={2}
              fillEnabled={false}
              lineCap="round"
              lineJoin="round"
              scaleX={scaleX}
              scaleY={scaleY}
              offsetX={svgCenterX}
              offsetY={svgCenterY}
            />
          ))}
        </Group>
      );
    }

    return null;
  });

  // Show preview for freehand/line drawing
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
            {committedElements}
            {inProgressLine}
          </Layer>
        </Stage>
      )}
    </div>
  );
};

export default DrawingCanvas;