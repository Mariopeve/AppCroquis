import { useState, useLayoutEffect, useRef } from 'react';
import { Stage, Layer, Line } from 'react-konva';
import './DrawingCanvas.css';

type Tool = 'freehand' | 'line';
type Element = {
  id: number;
  type: Tool;
  points: number[];
};

interface DrawingCanvasProps {
  tool: Tool;
  onClear: (clearFn: () => void) => void;
}

const DrawingCanvas = ({ tool, onClear }: DrawingCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [elements, setElements] = useState<Element[]>([]);
  const isDrawing = useRef(false);

  useLayoutEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  onClear(() => setElements([]));

  const handleMouseDown = (e: any) => {
    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    setElements([...elements, { id: Date.now(), type: tool, points: [pos.x, pos.y] }]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current) return;
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    const lastElement = elements[elements.length - 1];

    if (tool === 'freehand') {
      lastElement.points = lastElement.points.concat([point.x, point.y]);
    } else if (tool === 'line') {
      lastElement.points = [lastElement.points[0], lastElement.points[1], point.x, point.y];
    }
    elements.splice(elements.length - 1, 1, lastElement);
    setElements([...elements]);
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };

  return (
    <div className="canvas-container" ref={containerRef}>
      {dimensions.width > 0 && dimensions.height > 0 && (
        <Stage
          width={dimensions.width}
          height={dimensions.height}
          className="konva-stage"
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <Layer>
            {elements.map((el) => (
              <Line
                key={el.id}
                points={el.points}
                stroke="#000000"
                strokeWidth={2}
                tension={el.type === 'freehand' ? 0.5 : 0}
                lineCap="round"
                lineJoin="round"
              />
            ))}
          </Layer>
        </Stage>
      )}
    </div>
  );
};

export default DrawingCanvas;
