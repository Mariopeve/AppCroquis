import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { Stage, Layer, Line, Path, Group, Rect } from 'react-konva';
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
  selectedVehicleId: string | null;
  onSelectVehicle: (id: string | null) => void;
  onCommit: (element: SketchElement | ((prev: SketchElement[]) => SketchElement[])) => void;
}

const DrawingCanvas = ({
  elements,
  tool,
  selectedVehicleType,
  selectedVehicleId,
  onSelectVehicle,
  onCommit,
}: DrawingCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [inProgressPoints, setInProgressPoints] = useState<number[]>([]);
  const isDrawing = useRef(false);
  const currentPoints = useRef<number[]>([]);
  const startId = useRef<string>('');

  // Drag state for native Konva dragging
  const draggingVehicleId = useRef<string | null>(null);
  const originalPosition = useRef<{ x: number; y: number } | null>(null);
  const dragCancelled = useRef(false);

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
  };

  const handleDragStart = (e: Konva.KonvaEventObject<DragEvent>) => {
    const node = e.target;
    const vehicleId = node.id();
    draggingVehicleId.current = vehicleId;
    dragCancelled.current = false;
    originalPosition.current = { x: node.x(), y: node.y() };
    onSelectVehicle(vehicleId);
  };

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (!draggingVehicleId.current || !originalPosition.current || dragCancelled.current) {
      draggingVehicleId.current = null;
      originalPosition.current = null;
      dragCancelled.current = false;
      return;
    }

    const node = e.target;
    const finalX = node.x();
    const finalY = node.y();
    const originalX = originalPosition.current.x;
    const originalY = originalPosition.current.y;

    // Only create history if position actually changed
    if (finalX !== originalX || finalY !== originalY) {
      onCommit((prev) =>
        prev.map((el: SketchElement) =>
          el.id === draggingVehicleId.current
            ? { ...el as VehicleElement, x: finalX, y: finalY }
            : el
        )
      );
    }

    // Clean up drag state - keep selection active
    draggingVehicleId.current = null;
    originalPosition.current = null;
    dragCancelled.current = false;
  };

  const cancelDrag = () => {
    if (!draggingVehicleId.current || !originalPosition.current) return;

    // Find the vehicle node through the stage
    const container = containerRef.current;
    if (container) {
      const stage = container.querySelector('.konva-stage');
      if (stage && (stage as any).__konvaStage) {
        const konvaStage = (stage as any).__konvaStage;
        const node = konvaStage.findOne(`#${draggingVehicleId.current}`);
        if (node) {
          node.stopDrag();
          node.x(originalPosition.current.x);
          node.y(originalPosition.current.y);
          node.getLayer()?.batchDraw();
        }
      }
    }

    dragCancelled.current = true;
    draggingVehicleId.current = null;
    originalPosition.current = null;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isDrawing.current) {
          cancelDrawing();
        } else if (draggingVehicleId.current) {
          cancelDrag();
        }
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
  };

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (!pos || !stage) return;

    // First, check if click hit a vehicle (via hit area)
    // This works regardless of active tool
    const target = stage.getIntersection(pos);
    let vehicleId: string | null = null;

    if (target) {
      // Walk up the ancestor chain to find a Group with a vehicle ID
      let node: Konva.Node | undefined = target;
      while (node) {
        const nodeId = node.id();
        if (nodeId && elements.some((el) => el.type === 'vehicle' && el.id === nodeId)) {
          vehicleId = nodeId;
          break;
        }
        const parent = node.getParent();
        node = parent ?? undefined;
      }
    }

    if (vehicleId) {
      // Clicked a vehicle: select it (native dragging will handle movement)
      onSelectVehicle(vehicleId);
      return;
    }

    // Clicked empty canvas: clear selection, then proceed with tool behavior
    onSelectVehicle(null);

    // Only start drawing/placement on the stage background, not on existing shapes
    if (e.target !== e.target.getStage()) return;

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
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Handle drawing (only if not dragging a vehicle)
    if (draggingVehicleId.current) return;
    if (!isDrawing.current) return;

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
    if (!isDrawing.current) return;
    commitDrawing();
  };

  const handleMouseLeave = () => {
    // When mouse leaves the stage during drawing, do NOT auto-commit.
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
      const isSelected = el.id === selectedVehicleId;

      // Hit area: ~25% larger on each side (1.5x total width/height)
      const hitWidth = el.width * 1.5;
      const hitHeight = el.height * 1.5;

      return (
        <Group
          key={el.id}
          id={el.id}
          x={el.x}
          y={el.y}
          rotation={el.rotation * (180 / Math.PI)}
          offsetX={0}
          offsetY={0}
          draggable={true}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onClick={(e) => {
            e.cancelBubble = true; // Prevent Stage onMouseDown from seeing this
          }}
        >
          {/* Invisible hit area - larger than visual bounds for easier selection */}
          <Rect
            x={-hitWidth / 2}
            y={-hitHeight / 2}
            width={hitWidth}
            height={hitHeight}
            fill="transparent"
            hitStrokeWidth={0}
            perfectDrawEnabled={false}
          />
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
          {isSelected && (
            <Rect
              x={-el.width / 2}
              y={-el.height / 2}
              width={el.width}
              height={el.height}
              stroke="#D57340"
              strokeWidth={2}
              strokeDash={[6, 4]}
              fillEnabled={false}
              hitTestFill={false}
            />
          )}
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