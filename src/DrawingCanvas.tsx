import { Fragment, useRef, useState, useEffect, useLayoutEffect, useImperativeHandle, forwardRef } from 'react';
import { Stage, Layer, Line, Path, Group, Rect, Text, Image as KonvaImage, Transformer, Circle } from 'react-konva';
import Konva from 'konva';
import { VehicleType, VehicleElement, ScenarioElement, StrokeElement, SketchElement, StrokeStyle } from './assets/vehiclePaths';
import { ScenarioType, scenarioPathsMap } from './assets/scenarioPaths';
import { vehiclePathsMap, vehicleDefaultDimensions, vehiclePreviewsMap, VehiclePreviewData, VEHICLE_MIN_SCALE, VEHICLE_MAX_SCALE, SCENARIO_MIN_SCALE, SCENARIO_MAX_SCALE, SCENARIO_DEFAULT_WIDTH, SCENARIO_DEFAULT_HEIGHT } from './assets/vehiclePaths';
import { strokeHitBySegment } from './utils/geometry';
import './DrawingCanvas.css';

// Supersampling: el Stage se escala con CSS, así que se dibuja con más resolución.
Konva.pixelRatio = Math.max(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 800;

export type Tool = 'freehand' | 'line' | 'vehicle' | 'scenario';

export type { VehicleType, ScenarioType, VehicleElement, ScenarioElement, StrokeElement, SketchElement, VehiclePreviewData, StrokeStyle };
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
  strokeStyle: StrokeStyle;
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
  strokeStyle,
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
        strokeStyle: strokeStyle,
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

  // Stroke style helpers
  // Calculate points along a path at regular intervals for decorative elements
  const getTotalPathLength = (points: number[]): number => {
    let length = 0;
    for (let i = 0; i < points.length - 2; i += 2) {
      const dx = points[i + 2] - points[i];
      const dy = points[i + 3] - points[i + 1];
      length += Math.hypot(dx, dy);
    }
    return length;
  };

  const getPointAtDistance = (points: number[], distance: number): { x: number; y: number; angle: number } | null => {
    if (points.length < 4) return null;
    let accumulated = 0;
    for (let i = 0; i < points.length - 2; i += 2) {
      const x1 = points[i];
      const y1 = points[i + 1];
      const x2 = points[i + 2];
      const y2 = points[i + 3];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const segmentLength = Math.hypot(dx, dy);
      if (segmentLength === 0) continue;
      if (accumulated + segmentLength >= distance) {
        const t = (distance - accumulated) / segmentLength;
        const x = x1 + dx * t;
        const y = y1 + dy * t;
        const angle = Math.atan2(dy, dx);
        return { x, y, angle };
      }
      accumulated += segmentLength;
    }
    // Return last point if distance exceeds total length
    const lastIdx = points.length - 2;
    const x1 = points[lastIdx - 2];
    const y1 = points[lastIdx - 1];
    const x2 = points[lastIdx];
    const y2 = points[lastIdx + 1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    return {
      x: x2,
      y: y2,
      angle: Math.atan2(dy, dx),
    };
  };

  // Generate explicit dashed segments along a path (replaces strokeDash for better visual control)
  const getDashedElements = (
    points: number[],
    strokeWidth: number,
    _strokeColor: string,
    _opacity: number = 1
  ): Array<{ x1: number; y1: number; x2: number; y2: number }> => {
    if (points.length < 4) return [];

    const totalLength = getTotalPathLength(points);
    const segmentLength = Math.max(12, strokeWidth * 9); // 18-22px at 2px, 36-44px at 4px
    const gapLength = Math.max(8, strokeWidth * 6); // 12-15px at 2px, 24-30px at 4px
    const step = segmentLength + gapLength;

    const elements: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    let distance = segmentLength / 2; // Start half a segment in

    while (distance < totalLength - segmentLength / 2) {
      const pt1 = getPointAtDistance(points, distance - segmentLength / 2);
      const pt2 = getPointAtDistance(points, distance + segmentLength / 2);
      if (!pt1 || !pt2) break;

      elements.push({
        x1: pt1.x,
        y1: pt1.y,
        x2: pt2.x,
        y2: pt2.y,
      });

      distance += step;
    }

    return elements;
  };

  const getStrokeDash = (_style: StrokeStyle | undefined, _strokeWidth: number = 2): number[] | undefined => {
    // Only used for 'solid' and 'arrow' styles now (dashed uses explicit geometry)
    return undefined;
  };

  // Open V-shaped arrowhead (larger, more visible) - increased by ~50%
  const getArrowheadPath = (strokeWidth: number): { path: string; size: number } => {
    const headSize = Math.max(14, strokeWidth * 7.5); // 28-36px at 2-4px width (was 20-24px)
    // Open V shape: M 0 0 L -size -size/2 M 0 0 L -size size/2
    const path = `M 0 0 L ${-headSize} ${-headSize / 2} M 0 0 L ${-headSize} ${headSize / 2}`;
    return { path, size: headSize };
  };

  // Generate multiple arrows along a path for arrow-dashed style
  // Larger, more elongated arrows with greater separation
  const getArrowDashedElements = (
    points: number[],
    strokeWidth: number,
    _strokeColor: string,
    _opacity: number = 1
  ): Array<{ path: string; x: number; y: number; rotation: number }> => {
    if (points.length < 4) return [];

    const totalLength = getTotalPathLength(points);
    const arrowBodyLength = Math.max(20, strokeWidth * 10); // Body 20-40px
    const arrowHeadSize = Math.max(8, strokeWidth * 4); // Head 12-16px
    const arrowTotalLength = arrowBodyLength + arrowHeadSize; // Total 35-45px
    const arrowGap = Math.max(20, strokeWidth * 12); // Gap 25-35px
    const step = arrowTotalLength + arrowGap;

    const elements: Array<{ path: string; x: number; y: number; rotation: number }> = [];
    let distance = arrowTotalLength / 2; // Start half an arrow length in

    while (distance < totalLength - arrowTotalLength / 2) {
      const pt = getPointAtDistance(points, distance);
      if (!pt) break;

      // Arrow: body line + open V tip at the end
      // Body goes from -arrowBodyLength to 0, tip at 0
      const path = `M ${-arrowBodyLength} 0 L 0 0 M 0 0 L ${-arrowHeadSize} ${-arrowHeadSize / 2} M 0 0 L ${-arrowHeadSize} ${arrowHeadSize / 2}`;

      elements.push({
        path,
        x: pt.x,
        y: pt.y,
        rotation: pt.angle * (180 / Math.PI),
      });

      distance += step;
    }

    return elements;
  };

  // Generate dots along a path for dots style
  const getDotElements = (
    points: number[],
    strokeWidth: number,
    _strokeColor: string,
    _opacity: number = 1
  ): Array<{ x: number; y: number; radius: number }> => {
    if (points.length < 4) return [];

    const totalLength = getTotalPathLength(points);
    const dotRadius = Math.max(1.5, strokeWidth * 1); // 3-4px diameter at 2-4px width
    const dotGap = Math.max(5, strokeWidth * 3); // Gap ~10-12px at 2-4px width
    const step = dotRadius * 2 + dotGap;

    const elements: Array<{ x: number; y: number; radius: number }> = [];
    let distance = dotRadius; // Start one radius in

    while (distance < totalLength - dotRadius) {
      const pt = getPointAtDistance(points, distance);
      if (!pt) break;

      elements.push({
        x: pt.x,
        y: pt.y,
        radius: dotRadius,
      });

      distance += step;
    }

    return elements;
  };

  // Render committed elements
  const committedElements = elements.map((el) => {
    if (el.type === 'freehand' || el.type === 'line') {
      const strokeStyle = el.strokeStyle || 'solid';
      const opacity = pendingErase.has(el.id) ? 0.2 : 1;
      const strokeDash = getStrokeDash(strokeStyle, el.strokeWidth);
      const isArrow = strokeStyle === 'arrow';
      const isArrowDashed = strokeStyle === 'arrow-dashed';
      const isDots = strokeStyle === 'dots';
      const isDashed = strokeStyle === 'dashed';

      // For arrow-dashed, dashed, and dots, we don't draw the base line
      const showBaseLine = !isArrowDashed && !isDots && !isDashed;

      // Arrowhead for solid arrow style
      const arrowHeadData = isArrow ? getArrowheadPath(el.strokeWidth) : null;

      // Arrow-dashed elements
      const arrowDashedElements = isArrowDashed
        ? getArrowDashedElements(el.points, el.strokeWidth, el.stroke, opacity)
        : [];

      // Dashed segments (explicit geometry)
      const dashedElements = isDashed
        ? getDashedElements(el.points, el.strokeWidth, el.stroke, opacity)
        : [];

      // Dot elements
      const dotElements = isDots
        ? getDotElements(el.points, el.strokeWidth, el.stroke, opacity)
        : [];

      return (
        <Fragment key={el.id}>
          {showBaseLine && (
            <Line
              id={el.id}
              points={el.points}
              stroke={el.stroke}
              strokeWidth={el.strokeWidth}
              tension={el.type === 'freehand' ? 0.5 : 0}
              lineCap="round"
              lineJoin="round"
              strokeDash={strokeDash}
              opacity={opacity}
            />
          )}
          {/* Explicit dashed segments */}
          {dashedElements.map((seg, idx) => (
            <Line
              key={idx}
              points={[seg.x1, seg.y1, seg.x2, seg.y2]}
              stroke={el.stroke}
              strokeWidth={el.strokeWidth}
              lineCap="round"
              opacity={opacity}
            />
          ))}
          {/* Arrowhead for solid arrow style */}
          {arrowHeadData && el.points.length >= 4 && (() => {
            const x1 = el.points[el.points.length - 4];
            const y1 = el.points[el.points.length - 3];
            const x2 = el.points[el.points.length - 2];
            const y2 = el.points[el.points.length - 1];
            const dx = x2 - x1;
            const dy = y2 - y1;
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            return (
              <Path
                data={arrowHeadData.path}
                x={x2}
                y={y2}
                stroke={el.stroke}
                strokeWidth={el.strokeWidth}
                fill="none"
                rotation={angle}
                opacity={opacity}
              />
            );
          })()}
          {/* Multiple arrows for arrow-dashed */}
          {arrowDashedElements.map((arrow, idx) => (
            <Path
              key={idx}
              data={arrow.path}
              x={arrow.x}
              y={arrow.y}
              stroke={el.stroke}
              strokeWidth={el.strokeWidth}
              fill="none"
              rotation={arrow.rotation}
              opacity={opacity}
            />
          ))}
          {/* Dots for dots style */}
          {dotElements.map((dot, idx) => (
            <Circle
              key={idx}
              x={dot.x}
              y={dot.y}
              radius={dot.radius}
              fill={el.stroke}
              opacity={opacity}
            />
          ))}
        </Fragment>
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
    <Fragment>
      {/* Base line for solid and arrow */}
      {(!['dashed', 'arrow-dashed', 'dots'].includes(strokeStyle)) && (
        <Line
          points={inProgressPoints}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          tension={tool === 'freehand' ? 0.5 : 0}
          lineCap="round"
          lineJoin="round"
          strokeDash={getStrokeDash(strokeStyle, strokeWidth)}
          opacity={0.8}
        />
      )}
      {/* Explicit dashed segments preview */}
      {strokeStyle === 'dashed' && inProgressPoints.length >= 4 && (
        <>
          {getDashedElements(inProgressPoints, strokeWidth, strokeColor, 0.8).map((seg, idx) => (
            <Line
              key={idx}
              points={[seg.x1, seg.y1, seg.x2, seg.y2]}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              lineCap="round"
              opacity={0.8}
            />
          ))}
        </>
      )}
      {/* Arrowhead for solid arrow style */}
      {strokeStyle === 'arrow' && inProgressPoints.length >= 4 && (() => {
        const arrowHeadData = getArrowheadPath(strokeWidth);
        const x1 = inProgressPoints[inProgressPoints.length - 4];
        const y1 = inProgressPoints[inProgressPoints.length - 3];
        const x2 = inProgressPoints[inProgressPoints.length - 2];
        const y2 = inProgressPoints[inProgressPoints.length - 1];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        return (
          <Path
            data={arrowHeadData.path}
            x={x2}
            y={y2}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="none"
            rotation={angle}
            opacity={0.8}
          />
        );
      })()}
      {/* Multiple small arrows for arrow-dashed preview */}
      {strokeStyle === 'arrow-dashed' && inProgressPoints.length >= 4 && (
        <>
          {getArrowDashedElements(inProgressPoints, strokeWidth, strokeColor, 0.8).map((arrow, idx) => (
            <Path
              key={idx}
              data={arrow.path}
              x={arrow.x}
              y={arrow.y}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              fill="none"
              rotation={arrow.rotation}
              opacity={0.8}
            />
          ))}
        </>
      )}
      {/* Dots for dots style preview */}
      {strokeStyle === 'dots' && inProgressPoints.length >= 4 && (
        <>
          {getDotElements(inProgressPoints, strokeWidth, strokeColor, 0.8).map((dot, idx) => (
            <Circle
              key={idx}
              x={dot.x}
              y={dot.y}
              radius={dot.radius}
              fill={strokeColor}
              opacity={0.8}
            />
          ))}
        </>
      )}
    </Fragment>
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