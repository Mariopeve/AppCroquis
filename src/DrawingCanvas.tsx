import { Fragment, useRef, useState, useEffect, useLayoutEffect, useImperativeHandle, forwardRef } from 'react';
import { Stage, Layer, Line, Path, Group, Rect, Text, Image as KonvaImage, Transformer } from 'react-konva';
import Konva from 'konva';
import { VehicleType, VehicleElement, ScenarioElement, StrokeElement, SketchElement } from './assets/vehiclePaths';
import { ScenarioType, scenarioPathsMap } from './assets/scenarioPaths';
import { vehiclePathsMap, vehicleDefaultDimensions, vehiclePreviewsMap, VehiclePreviewData, VEHICLE_MIN_SCALE, VEHICLE_MAX_SCALE, SCENARIO_MIN_SCALE, SCENARIO_MAX_SCALE, SCENARIO_DEFAULT_WIDTH, SCENARIO_DEFAULT_HEIGHT } from './assets/vehiclePaths';
import { strokeHitBySegment } from './utils/geometry';
import './DrawingCanvas.css';

// Supersampling: el Stage se escala con CSS, así que se dibuja con más resolución.
Konva.pixelRatio = Math.max(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 800;

export type Tool = 'freehand' | 'line' | 'vehicle' | 'scenario';

export type { VehicleType, ScenarioType, VehicleElement, ScenarioElement, StrokeElement, SketchElement, VehiclePreviewData };
export { vehiclePathsMap, vehicleDefaultDimensions, scenarioPathsMap, vehiclePreviewsMap };

interface DrawingCanvasProps {
  elements: SketchElement[];
  tool: Tool;
  selectedVehicleType: VehicleType | null;
  selectedScenarioType: ScenarioType | null;
  selectedVehicleId: string | null;
  onSelectVehicle: (id: string | null) => void;
  onCommit: (element: SketchElement | ((prev: SketchElement[]) => SketchElement[])) => void;
  strokeColor: string;
  strokeWidth: number;
  isEraserMode: boolean;
  onExitEraserMode: () => void;
}

// Add Stage to the ref type for export
export interface DrawingCanvasRef {
  getStage: () => Konva.Stage | null;
  getContainer: () => HTMLDivElement | null;
}

const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(({
  elements,
  tool,
  selectedVehicleType,
  selectedScenarioType,
  selectedVehicleId,
  onSelectVehicle,
  onCommit,
  strokeColor,
  strokeWidth,
  isEraserMode,
  onExitEraserMode,
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  // Espacio de trabajo adaptable:
  //  - Siempre se ve como mínimo el área base de 1200x800 (escala "contain").
  //  - El espacio sobrante (en horizontal o vertical) se convierte en más lienzo, sin deformar.
  //  - Las coordenadas lógicas no cambian: el origen sigue en la esquina superior izquierda.
  // La escala se calcula antes del primer pintado (useLayoutEffect) para evitar animaciones.
  const [fit, setFit] = useState<{ scale: number; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      const scale = Math.min(width / CANVAS_WIDTH, height / CANVAS_HEIGHT);
      setFit({ scale, width: Math.round(width / scale), height: Math.round(height / scale) });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  const fitScale = fit?.scale ?? 1;
  const stageWidth = fit?.width ?? CANVAS_WIDTH;
  const stageHeight = fit?.height ?? CANVAS_HEIGHT;
  const [inProgressPoints, setInProgressPoints] = useState<number[]>([]);
  const eraserActive = useRef(false);
  const [scenarioImages, setScenarioImages] = useState<Record<string, HTMLImageElement>>({});
  const transformerRef = useRef<Konva.Transformer>(null);
  const nodeMap = useRef<Map<string, Konva.Group | Konva.Image>>(new Map());
  const eraserStartPos = useRef<{ x: number; y: number } | null>(null);
  const eraserGestureErasedIds = useRef<Set<string>>(new Set());
  const eraserLastPos = useRef<{ x: number; y: number } | null>(null);
  // Elementos marcados durante el gesto (se atenúan y se borran al soltar, en una sola entrada del historial)
  const [pendingErase, setPendingErase] = useState<Set<string>>(new Set());
  const ERASER_RADIUS = 8; // px lógicos
  // Expose stage and container for export
  useImperativeHandle(ref, () => ({
    getStage: () => stageRef.current,
    getContainer: () => containerRef.current,
  }));

  // Track last deleted element to prevent duplicate deletions during continuous hover
  const lastDeletedId = useRef<string | null>(null);

  // Reset lastDeletedId when eraser mode is disabled
  useEffect(() => {
    if (!isEraserMode) {
      lastDeletedId.current = null;
    }
  }, [isEraserMode]);

  // Load scenario SVG images
  useEffect(() => {
    const images: Record<string, HTMLImageElement> = {};
    let loadedCount = 0;
    const types = Object.keys(scenarioPathsMap) as Array<keyof typeof scenarioPathsMap>;

    types.forEach((type) => {
      const img = new window.Image();
      img.src = scenarioPathsMap[type].url;
      img.onload = () => {
        images[type] = img;
        loadedCount++;
        if (loadedCount === types.length) {
          setScenarioImages(images);
        }
      };
    });
  }, []);

  const isDrawing = useRef(false);
  const currentPoints = useRef<number[]>([]);
  const startId = useRef<string>('');

  // Drag state for native Konva dragging
  const draggingVehicleId = useRef<string | null>(null);
  const originalPosition = useRef<{ x: number; y: number } | null>(null);
  const dragCancelled = useRef(false);

  // Live drag positions for button synchronization
  const dragPositionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const [liveDrag, setLiveDrag] = useState<{ id: string; x: number; y: number } | null>(null);

  // Wheel gesture state machine
  const wheelStateRef = useRef<'idle' | 'accumulating' | 'locked'>('idle');
  const wheelAccumulatorRef = useRef<number>(0);
  const wheelGestureTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Constants
  const ROTATION_STEP = Math.PI / 2; // 90° in radians
  const BUTTON_SIZE = 28;
  const BUTTON_GAP = 6;
  const BUTTON_OFFSET = 8;
  const SCENARIO_BUTTON_OFFSET = 14; // Slightly larger gap for scenarios
  const WHEEL_THRESHOLD = 80;
  const GESTURE_TIMEOUT = 300;



  // Marca (acumulando, nunca sobrescribiendo) los elementos cruzados por el tramo p0-p1.
  // Los trazos se detectan geométricamente (robusto ante movimientos rápidos);
  // vehículos y escenarios solo si hay arrastre real y el puntero está sobre ellos.
  const markErasedAlong = (
    p0: { x: number; y: number },
    p1: { x: number; y: number },
    includeObjects: boolean
  ) => {
    const acc = eraserGestureErasedIds.current;
    const before = acc.size;

    for (const el of elements) {
      if ((el.type === 'freehand' || el.type === 'line') && !acc.has(el.id)) {
        if (strokeHitBySegment(el.points, p0, p1, ERASER_RADIUS + el.strokeWidth / 2)) acc.add(el.id);
      }
    }

    if (includeObjects) {
      const stage = stageRef.current;
      const pointer = stage?.getPointerPosition();
      const target = pointer ? stage?.getIntersection(pointer) : null;
      let node: Konva.Node | undefined = target ?? undefined;
      while (node) {
        const id = node.id();
        if (id && elements.some((el) => (el.type === 'vehicle' || el.type === 'scenario') && el.id === id)) {
          acc.add(id);
          break;
        }
        node = node.getParent() ?? undefined;
      }
    }

    if (acc.size !== before) setPendingErase(new Set(acc));
  };

  const finishGesture = () => {
    if (!isDrawing.current) return;
    if (isEraserMode && eraserActive.current) {
      const erased = eraserGestureErasedIds.current;
      if (erased.size > 0) {
        onCommit((prev) => prev.filter((el) => !erased.has(el.id)));
      }
      eraserGestureErasedIds.current = new Set();
      eraserLastPos.current = null;
      eraserActive.current = false;
      isDrawing.current = false;
      currentPoints.current = [];
      startId.current = '';
      setPendingErase(new Set());
    } else {
      commitDrawing();
    }
  };
  // Siempre apunta a la versión más reciente (props/estado actuales)
  const finishGestureRef = useRef<() => void>(() => {});
  finishGestureRef.current = finishGesture;

  // Si se suelta el botón fuera del Stage, el gesto también debe terminar
  useEffect(() => {
    const onWindowPointerUp = () => finishGestureRef.current();
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    return () => {
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
  }, []);

  const commitDrawing = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;

    if (currentPoints.current.length >= 4) {
      const element: StrokeElement = {
        id: startId.current,
        type: tool as 'freehand' | 'line',
        points: currentPoints.current,
        stroke: strokeColor,
        strokeWidth: strokeWidth,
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
    // Initialize live position
    dragPositionsRef.current.set(vehicleId, { x: node.x(), y: node.y() });
    onSelectVehicle(vehicleId);
  };

  const handleDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    const node = e.target;
    const vehicleId = node.id();
    dragPositionsRef.current.set(vehicleId, { x: node.x(), y: node.y() });
    // Estado (no solo ref) para que los botones de rotación se redibujen y acompañen al objeto
    setLiveDrag({ id: vehicleId, x: node.x(), y: node.y() });
  };


  const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target;
    const id = node.id();
    const el = elements.find(element => element.id === id);
    if (!el || (el.type !== 'vehicle' && el.type !== 'scenario')) return;

    const scaleX = node.scaleX();
    const newWidth = el.width * scaleX;
    
    // Calculate defaults and limits
    let defaultWidth, defaultHeight, minScale, maxScale;
    if (el.type === 'vehicle') {
      const defaults = vehicleDefaultDimensions[el.vehicleType];
      defaultWidth = defaults.width;
      defaultHeight = defaults.height;
      minScale = VEHICLE_MIN_SCALE;
      maxScale = VEHICLE_MAX_SCALE;
    } else {
      defaultWidth = SCENARIO_DEFAULT_WIDTH;
      defaultHeight = SCENARIO_DEFAULT_HEIGHT;
      minScale = SCENARIO_MIN_SCALE;
      maxScale = SCENARIO_MAX_SCALE;
    }

    const ratio = defaultHeight / defaultWidth;
    
    // Clamp width and height
    const clampedWidth = Math.max(defaultWidth * minScale, Math.min(defaultWidth * maxScale, newWidth));
    const clampedHeight = clampedWidth * ratio;

    // Reset scale on node
    node.setAttrs({
      scaleX: 1,
      scaleY: 1,
    });

    onCommit((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, x: node.x(), y: node.y(), width: clampedWidth, height: clampedHeight } as any
          : item
      )
    );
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
            ? { ...el, x: finalX, y: finalY } as any
            : el
        )
      );
    }

    // Clean up drag state - keep selection active
    setLiveDrag(null);
    dragPositionsRef.current.delete(draggingVehicleId.current);
    draggingVehicleId.current = null;
    originalPosition.current = null;
    dragCancelled.current = false;
  };

  const cancelDrag = () => {
    if (!draggingVehicleId.current || !originalPosition.current) return;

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

    setLiveDrag(null);
    dragPositionsRef.current.delete(draggingVehicleId.current);
    dragCancelled.current = true;
    draggingVehicleId.current = null;
    originalPosition.current = null;
  };

  // Wheel gesture helpers
  const clearGestureTimeout = () => {
    if (wheelGestureTimeoutRef.current) {
      clearTimeout(wheelGestureTimeoutRef.current);
      wheelGestureTimeoutRef.current = null;
    }
  };

  const resetWheelState = () => {
    clearGestureTimeout();
    wheelStateRef.current = 'idle';
    wheelAccumulatorRef.current = 0;
  };

  const checkThresholdAndFire = (id: string, direction: number) => {
    rotateObject(id, direction * ROTATION_STEP);
    wheelStateRef.current = 'locked';
    wheelAccumulatorRef.current = 0;
    clearGestureTimeout();
    wheelGestureTimeoutRef.current = setTimeout(() => {
      resetWheelState();
    }, GESTURE_TIMEOUT);
  };

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    // Ignore during drag
    if (draggingVehicleId.current) return;

    // No object selected -> allow normal scroll
    if (!selectedVehicleId) return;

    const nativeEvent = e.evt;

    // Always preventDefault when object selected + pointer over canvas
    nativeEvent.preventDefault();

    switch (wheelStateRef.current) {
      case 'idle': {
        wheelStateRef.current = 'accumulating';
        wheelAccumulatorRef.current = nativeEvent.deltaY;

        clearGestureTimeout();
        wheelGestureTimeoutRef.current = setTimeout(() => {
          resetWheelState();
        }, GESTURE_TIMEOUT);

        // Check threshold immediately for conventional mouse wheels
        if (Math.abs(wheelAccumulatorRef.current) >= WHEEL_THRESHOLD) {
          const direction = wheelAccumulatorRef.current < 0 ? 1 : -1;
          checkThresholdAndFire(selectedVehicleId, direction);
        }
        break;
      }

      case 'accumulating': {
        wheelAccumulatorRef.current += nativeEvent.deltaY;

        clearGestureTimeout();
        wheelGestureTimeoutRef.current = setTimeout(() => {
          resetWheelState();
        }, GESTURE_TIMEOUT);

        if (Math.abs(wheelAccumulatorRef.current) >= WHEEL_THRESHOLD) {
          const direction = wheelAccumulatorRef.current < 0 ? 1 : -1;
          checkThresholdAndFire(selectedVehicleId, direction);
        }
        break;
      }

      case 'locked': {
        clearGestureTimeout();
        wheelGestureTimeoutRef.current = setTimeout(() => {
          resetWheelState();
        }, GESTURE_TIMEOUT);
        break;
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => clearGestureTimeout();
  }, []);

  // Rotation helpers
  const normalizeAngle = (rad: number): number => {
    const twoPi = 2 * Math.PI;
    let normalized = ((rad % twoPi) + twoPi) % twoPi;
    const step = Math.PI / 2;
    const snapped = Math.round(normalized / step) * step;
    if (Math.abs(normalized - snapped) < 0.001) {
      normalized = snapped;
    }
    return normalized;
  };

  const getNormalizedOrientation = (rad: number): 0 | 1 | 2 | 3 => {
    const twoPi = 2 * Math.PI;
    let normalized = ((rad % twoPi) + twoPi) % twoPi;
    const step = Math.PI / 2;
    const snapped = Math.round(normalized / step) * step;
    normalized = Math.abs(normalized - snapped) < 0.001 ? snapped : normalized;
    return (Math.round(normalized / step) % 4) as 0 | 1 | 2 | 3;
  };

  const isVerticalOrientation = (rad: number): boolean => {
    const quad = getNormalizedOrientation(rad);
    return quad === 0 || quad === 2; // 0° or 180°
  };

  const getObjectCenter = (el: VehicleElement | ScenarioElement): { x: number; y: number } => {
    if (liveDrag && liveDrag.id === el.id) return { x: liveDrag.x, y: liveDrag.y };
    return { x: el.x, y: el.y };
  };

  const getButtonPositions = (
    centerX: number,
    centerY: number,
    height: number,
    rotation: number,
    buttonOffset: number = BUTTON_OFFSET
  ) => {
    const vertical = isVerticalOrientation(rotation);
    const halfExtent = 0.475 * height; // 95% of height / 2

    if (vertical) {
      // Horizontal layout ABOVE selection rect
      const buttonCenterY = centerY - halfExtent - BUTTON_SIZE / 2 - buttonOffset;
      const horizOffset = BUTTON_SIZE / 2 + BUTTON_GAP / 2;

      return {
        layout: 'horizontal' as const,
        ccw: { x: centerX - horizOffset, y: buttonCenterY },
        cw: { x: centerX + horizOffset, y: buttonCenterY },
      };
    } else {
      // Vertical layout to the RIGHT of selection rect
      const halfWidthExtent = 0.475 * height; // visual horizontal extent uses height at 90°/270°
      const buttonCenterX = centerX + halfWidthExtent + BUTTON_SIZE / 2 + buttonOffset;
      const vertOffset = BUTTON_SIZE / 2 + BUTTON_GAP / 2;

      return {
        layout: 'vertical' as const,
        ccw: { x: buttonCenterX, y: centerY - vertOffset },
        cw: { x: buttonCenterX, y: centerY + vertOffset },
      };
    }
  };

  const rotateObject = (id: string, delta: number) => {
    onCommit((prev) =>
      prev.map((el) =>
        el.id === id && (el.type === 'vehicle' || el.type === 'scenario')
          ? { ...el, rotation: normalizeAngle(el.rotation + delta) } as any
          : el
      )
    );
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isDrawing.current) {
          cancelDrawing();
        } else if (draggingVehicleId.current) {
          cancelDrag();
        } else if (isEraserMode) {
          onExitEraserMode();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawing.current, draggingVehicleId.current, isEraserMode, onExitEraserMode]);

  const cancelDrawing = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    currentPoints.current = [];
    startId.current = '';
    setInProgressPoints([]);
  };

  const handlePointerDown = (e: Konva.KonvaEventObject<PointerEvent>) => {
    const stage = e.target.getStage();
    const pos = stage?.getRelativePointerPosition();
    if (!pos || !stage) return;

    // Modo borrador: inicia el gesto y marca lo que haya bajo el puntero
    if (isEraserMode) {
      eraserStartPos.current = { x: pos.x, y: pos.y };
      eraserLastPos.current = { x: pos.x, y: pos.y };
      eraserActive.current = true;
      isDrawing.current = true;
      currentPoints.current = [pos.x, pos.y];
      eraserGestureErasedIds.current = new Set();
      markErasedAlong(pos, pos, false);
      return;
    }

    // Normal modes - check for vehicle/scenario selection
    // First, check if click hit a vehicle (via hit area)
    // This works regardless of active tool
    const pointer = stage.getPointerPosition();
    const target = pointer ? stage.getIntersection(pointer) : null;
    let vehicleId: string | null = null;

    if (target) {
      // Walk up the ancestor chain to find a Group with a vehicle ID
      let node: Konva.Node | undefined = target;
      while (node) {
        const nodeId = node.id();
        if (nodeId && elements.some((el) => (el.type === 'vehicle' || el.type === 'scenario') && el.id === nodeId)) {
          vehicleId = nodeId;
          break;
        }
        const parent = node.getParent();
        node = parent ?? undefined;
      }
    }

    if (vehicleId) {
      // Clicked an object: select it (native dragging will handle movement)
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

    if (tool === 'scenario' && selectedScenarioType) {
      // Place scenario at click position
      const scenarioElement: ScenarioElement = {
        id: crypto.randomUUID(),
        type: 'scenario',
        scenarioType: selectedScenarioType,
        x: pos.x,
        y: pos.y,
        width: 420,
        height: 315,
        rotation: 0,
      };
      onCommit(scenarioElement);
      return;
    }

    // Freehand or line drawing
    isDrawing.current = true;
    currentPoints.current = [pos.x, pos.y];
    setInProgressPoints([pos.x, pos.y]);
    startId.current = crypto.randomUUID();
  };

  const handlePointerMove = (e: Konva.KonvaEventObject<PointerEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getRelativePointerPosition()!;

    // Modo borrador: con el botón pulsado, marca todo lo que cruza el tramo recorrido
    if (isEraserMode && !draggingVehicleId.current) {
      if (eraserActive.current && ((e.evt as PointerEvent).buttons & 1) === 1) {
        const last = eraserLastPos.current ?? pos;
        const start = eraserStartPos.current ?? pos;
        const hasMoved = Math.abs(pos.x - start.x) > 5 || Math.abs(pos.y - start.y) > 5;
        markErasedAlong(last, pos, hasMoved);
        eraserLastPos.current = { x: pos.x, y: pos.y };
      }
      return;
    }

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

  const handlePointerUp = (_e?: Konva.KonvaEventObject<PointerEvent>) => finishGestureRef.current();

  const handleMouseLeave = () => {
    // When mouse leaves the stage during drawing, do NOT auto-commit.
    // The global mouseup handler will handle commit when the button is released.
  };

  // Render committed elements
  const committedElements = elements.map((el) => {
    if (el.type === 'freehand' || el.type === 'line') {
      return (
        <Line
          id={el.id}
          key={el.id}
          points={el.points}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          tension={el.type === 'freehand' ? 0.5 : 0}
          lineCap="round"
          lineJoin="round"
          opacity={pendingErase.has(el.id) ? 0.2 : 1}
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

      // 95% selection rectangle dimensions
      const selWidth = el.width * 0.95;
      const selHeight = el.height * 0.95;

      // Vehicle Group with selection rect and drag handlers
      const vehicleGroup = (
        <Group
          key={el.id}
          id={el.id}
          ref={(node) => {
            if (node) nodeMap.current.set(el.id, node);
            else nodeMap.current.delete(el.id);
          }}
          x={el.x}
          y={el.y}
          opacity={pendingErase.has(el.id) ? 0.2 : 1}
          rotation={el.rotation * (180 / Math.PI)}
          offsetX={0}
          offsetY={0}
          draggable={!isEraserMode}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
          onClick={(e) => {
            e.cancelBubble = true;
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
          {/* 95% selection rectangle - only when selected */}
          {isSelected && (
            <Rect
              x={-selWidth / 2}
              y={-selHeight / 2}
              width={selWidth}
              height={selHeight}
              stroke="#D57340"
              strokeWidth={2}
              strokeDash={[6, 4]}
              fillEnabled={false}
              hitTestFill={false}
              hitStrokeWidth={0}
            />
          )}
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

      // Rotation buttons - rendered as siblings when selected
      const rotationButtons = isSelected ? (() => {
        const center = getObjectCenter(el);
        const positions = getButtonPositions(center.x, center.y, el.height, el.rotation);

        const stopPropagation = (e: any) => {
          e.cancelBubble = true;
        };

        const handleButtonClick = (delta: number) => (e: any) => {
          e.cancelBubble = true;
          rotateObject(el.id, delta);
        };

        return (
          <>
            {/* CCW button */}
            <Group
              name="rotate-button"
              x={positions.ccw.x}
              y={positions.ccw.y}
              onMouseDown={stopPropagation}
              onMouseUp={stopPropagation}
              onPointerDown={stopPropagation}
              onPointerUp={stopPropagation}
              onTouchStart={stopPropagation}
              onTouchEnd={stopPropagation}
              onPointerClick={handleButtonClick(-ROTATION_STEP)}
            >
              <Rect
                x={-BUTTON_SIZE / 2}
                y={-BUTTON_SIZE / 2}
                width={BUTTON_SIZE}
                height={BUTTON_SIZE}
                fill="white"
                stroke="#D57340"
                strokeWidth={2}
                cornerRadius={4}
                hitStrokeWidth={0}
              />
              <Path
                data="M 5.5 -5.5 A 7.8 7.8 0 1 0 5.5 5.5 M 5.5 5.5 L 1.5 5.5 M 5.5 5.5 L 5.5 1.5"
                stroke="#D57340"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Text
                text="90°"
                x={-BUTTON_SIZE / 2}
                y={-5}
                width={BUTTON_SIZE}
                align="center"
                fontSize={7}
                fontStyle="bold"
                fill="#D57340"
                listening={false}
              />
            </Group>
            {/* CW button */}
            <Group
              name="rotate-button"
              x={positions.cw.x}
              y={positions.cw.y}
              onMouseDown={stopPropagation}
              onMouseUp={stopPropagation}
              onPointerDown={stopPropagation}
              onPointerUp={stopPropagation}
              onTouchStart={stopPropagation}
              onTouchEnd={stopPropagation}
              onPointerClick={handleButtonClick(ROTATION_STEP)}
            >
              <Rect
                x={-BUTTON_SIZE / 2}
                y={-BUTTON_SIZE / 2}
                width={BUTTON_SIZE}
                height={BUTTON_SIZE}
                fill="white"
                stroke="#D57340"
                strokeWidth={2}
                cornerRadius={4}
                hitStrokeWidth={0}
              />
              <Path
                data="M -5.5 -5.5 A 7.8 7.8 0 1 1 -5.5 5.5 M -5.5 5.5 L -1.5 5.5 M -5.5 5.5 L -5.5 1.5"
                stroke="#D57340"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Text
                text="90°"
                x={-BUTTON_SIZE / 2}
                y={-5}
                width={BUTTON_SIZE}
                align="center"
                fontSize={7}
                fontStyle="bold"
                fill="#D57340"
                listening={false}
              />
            </Group>
          </>
        );
      })() : null;

      return (
        <Fragment key={el.id}>
          {vehicleGroup}
          {rotationButtons}
        </Fragment>
      );
    }

    if (el.type === 'scenario') {
      const img = scenarioImages[el.scenarioType];
      if (!img) return null;

      const isSelected = el.id === selectedVehicleId;
      const rotationDeg = el.rotation * (180 / Math.PI);

      // Scenario Group with selection rect and drag handlers
      const scenarioGroup = (
        <Group
          key={el.id}
          id={el.id}
          ref={(node) => {
            if (node) nodeMap.current.set(el.id, node);
            else nodeMap.current.delete(el.id);
          }}
          x={el.x}
          y={el.y}
          opacity={pendingErase.has(el.id) ? 0.2 : 1}
          rotation={rotationDeg}
          draggable={!isEraserMode}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
          onClick={(e) => e.cancelBubble = true}
        >
          <KonvaImage
            image={img}
            width={el.width}
            height={el.height}
            offsetX={el.width / 2}
            offsetY={el.height / 2}
          />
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
              hitStrokeWidth={0}
            />
          )}
        </Group>
      );

      // Rotation buttons - rendered as siblings when selected (same as vehicles)
      const rotationButtons = isSelected ? (() => {
        const center = getObjectCenter(el);
        const positions = getButtonPositions(center.x, center.y, el.height, el.rotation, SCENARIO_BUTTON_OFFSET);

        const stopPropagation = (e: any) => {
          e.cancelBubble = true;
        };

        const handleButtonClick = (delta: number) => (e: any) => {
          e.cancelBubble = true;
          rotateObject(el.id, delta);
        };

        return (
          <>
            {/* CCW button */}
            <Group
              name="rotate-button"
              x={positions.ccw.x}
              y={positions.ccw.y}
              onMouseDown={stopPropagation}
              onMouseUp={stopPropagation}
              onPointerDown={stopPropagation}
              onPointerUp={stopPropagation}
              onTouchStart={stopPropagation}
              onTouchEnd={stopPropagation}
              onPointerClick={handleButtonClick(-ROTATION_STEP)}
            >
              <Rect
                x={-BUTTON_SIZE / 2}
                y={-BUTTON_SIZE / 2}
                width={BUTTON_SIZE}
                height={BUTTON_SIZE}
                fill="white"
                stroke="#D57340"
                strokeWidth={2}
                cornerRadius={4}
                hitStrokeWidth={0}
              />
              <Path
                data="M 5.5 -5.5 A 7.8 7.8 0 1 0 5.5 5.5 M 5.5 5.5 L 1.5 5.5 M 5.5 5.5 L 5.5 1.5"
                stroke="#D57340"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Text
                text="90°"
                x={-BUTTON_SIZE / 2}
                y={-5}
                width={BUTTON_SIZE}
                align="center"
                fontSize={7}
                fontStyle="bold"
                fill="#D57340"
                listening={false}
              />
            </Group>
            {/* CW button */}
            <Group
              name="rotate-button"
              x={positions.cw.x}
              y={positions.cw.y}
              onMouseDown={stopPropagation}
              onMouseUp={stopPropagation}
              onPointerDown={stopPropagation}
              onPointerUp={stopPropagation}
              onTouchStart={stopPropagation}
              onTouchEnd={stopPropagation}
              onPointerClick={handleButtonClick(ROTATION_STEP)}
            >
              <Rect
                x={-BUTTON_SIZE / 2}
                y={-BUTTON_SIZE / 2}
                width={BUTTON_SIZE}
                height={BUTTON_SIZE}
                fill="white"
                stroke="#D57340"
                strokeWidth={2}
                cornerRadius={4}
                hitStrokeWidth={0}
              />
              <Path
                data="M -5.5 -5.5 A 7.8 7.8 0 1 1 -5.5 5.5 M -5.5 5.5 L -1.5 5.5 M -5.5 5.5 L -5.5 1.5"
                stroke="#D57340"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Text
                text="90°"
                x={-BUTTON_SIZE / 2}
                y={-5}
                width={BUTTON_SIZE}
                align="center"
                fontSize={7}
                fontStyle="bold"
                fill="#D57340"
                listening={false}
              />
            </Group>
          </>
        );
      })() : null;

      return (
        <Fragment key={el.id}>
          {scenarioGroup}
          {rotationButtons}
        </Fragment>
      );
    }

    return null;
  });

  // Show preview for freehand/line drawing
  const minCoords = tool === 'freehand' ? 2 : 4;
  const inProgressLine = isDrawing.current && inProgressPoints.length >= minCoords ? (
    <Line
      points={inProgressPoints}
      stroke={strokeColor}
      strokeWidth={strokeWidth}
      tension={tool === 'freehand' ? 0.5 : 0}
      lineCap="round"
      lineJoin="round"
      opacity={0.8}
    />
  ) : null;

  return (
    <div className="canvas-container" ref={containerRef}>
      <div
        className="canvas-fit"
        style={{
          width: stageWidth * fitScale,
          height: stageHeight * fitScale,
          visibility: fit === null ? 'hidden' : 'visible',
        }}
      >
        <Stage
          ref={stageRef}
          width={stageWidth}
          height={stageHeight}
          className="konva-stage"
          style={{ transform: `scale(${fitScale})`, transformOrigin: 'top left' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handleMouseLeave}
          onMouseLeave={handleMouseLeave}
          onWheel={handleWheel}
        >
          <Layer>
            {committedElements}
            {inProgressLine}
          </Layer>
          <Layer name="ui-layer">
            {!isEraserMode && (
              <Transformer
                ref={transformerRef}
                enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
                rotateEnabled={false}
                keepRatio={true}
                flipEnabled={false}
                ignoreStroke={true}
                boundBoxFunc={(oldBox, newBox) => {
                  // Find selected element
                  const id = transformerRef.current?.nodes()[0]?.id();
                  const el = elements.find(item => item.id === id);
                  if (!el || (el.type !== 'vehicle' && el.type !== 'scenario')) return oldBox;

                  let defaultWidth, defaultHeight, minScale, maxScale;
                  if (el.type === 'vehicle') {
                    const defaults = vehicleDefaultDimensions[el.vehicleType];
                    defaultWidth = defaults.width;
                    defaultHeight = defaults.height;
                    minScale = VEHICLE_MIN_SCALE;
                    maxScale = VEHICLE_MAX_SCALE;
                  } else {
                    defaultWidth = SCENARIO_DEFAULT_WIDTH;
                    defaultHeight = SCENARIO_DEFAULT_HEIGHT;
                    minScale = SCENARIO_MIN_SCALE;
                    maxScale = SCENARIO_MAX_SCALE;
                  }

                  const minW = defaultWidth * minScale;
                  const maxW = defaultWidth * maxScale;
                  const ratio = defaultHeight / defaultWidth;

                  if (newBox.width < minW || newBox.width > maxW) {
                    return oldBox;
                  }

                  // Enforce aspect ratio
                  newBox.height = newBox.width * ratio;
                  return newBox;
                }}
                onTransformEnd={handleTransformEnd}
              />
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
});

export default DrawingCanvas;