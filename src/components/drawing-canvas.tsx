import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  Circle,
  Eraser,
  Minus,
  Moon,
  PenLine,
  Square,
  Sun,
  Trash2
} from "lucide-react";

import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const TOOL_OPTIONS = [
  { value: "pen", label: "Pen", icon: PenLine },
  { value: "line", label: "Line", icon: Minus },
  { value: "rectangle", label: "Rectangle", icon: Square },
  { value: "ellipse", label: "Ellipse", icon: Circle },
  { value: "eraser", label: "Eraser", icon: Eraser }
] as const;

const COLOR_SWATCHES = [
  "#2563eb",
  "#0ea5e9",
  "#16a34a",
  "#f97316",
  "#ef4444",
  "#111827",
  "#f8fafc"
];

type Tool = (typeof TOOL_OPTIONS)[number]["value"];

type Point = {
  x: number;
  y: number;
};

export function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const isDrawingRef = useRef(false);
  const startPointRef = useRef<Point | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);

  const [tool, setTool] = useState<Tool>("pen");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [isDarkBoard, setIsDarkBoard] = useState(false);
  const [lightBoardColor, setLightBoardColor] = useState("#2563eb");
  const [darkBoardColor, setDarkBoardColor] = useState("#f8fafc");
  const [strokeColor, setStrokeColor] = useState("#2563eb");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.imageSmoothingEnabled = true;

    contextRef.current = context;
  }, []);

  useEffect(() => {
    setStrokeColor(isDarkBoard ? darkBoardColor : lightBoardColor);
  }, [darkBoardColor, isDarkBoard, lightBoardColor]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) {
      return;
    }
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.restore();
  }, []);

  const getPointerPosition = useCallback((event: ReactPointerEvent<HTMLCanvasElement>): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }, []);

  const captureSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) {
      snapshotRef.current = null;
      return;
    }
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    snapshotRef.current = context.getImageData(0, 0, canvas.width, canvas.height);
    context.restore();
  }, []);

  const restoreSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    const snapshot = snapshotRef.current;
    if (!canvas || !context || !snapshot) {
      return;
    }
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.putImageData(snapshot, 0, 0);
    context.restore();
  }, []);

  const drawShape = useCallback(
    (end: Point, activeTool: Tool) => {
      const context = contextRef.current;
      const start = startPointRef.current;
      if (!context || !start) {
        return;
      }
      const width = end.x - start.x;
      const height = end.y - start.y;
      const originX = Math.min(start.x, end.x);
      const originY = Math.min(start.y, end.y);

      context.strokeStyle = strokeColor;
      context.lineWidth = strokeWidth;
      context.globalCompositeOperation = "source-over";

      if (activeTool === "line") {
        context.beginPath();
        context.moveTo(start.x, start.y);
        context.lineTo(end.x, end.y);
        context.stroke();
        return;
      }

      if (activeTool === "rectangle") {
        context.beginPath();
        context.strokeRect(originX, originY, Math.abs(width), Math.abs(height));
        return;
      }

      if (activeTool === "ellipse") {
        context.beginPath();
        context.ellipse(
          originX + Math.abs(width) / 2,
          originY + Math.abs(height) / 2,
          Math.abs(width) / 2,
          Math.abs(height) / 2,
          0,
          0,
          Math.PI * 2
        );
        context.stroke();
      }
    },
    [strokeColor, strokeWidth]
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) {
      return;
    }
    const point = getPointerPosition(event);
    if (!point) {
      return;
    }

    canvas.setPointerCapture(event.pointerId);
    isDrawingRef.current = true;
    startPointRef.current = point;

    if (tool === "pen") {
      context.globalCompositeOperation = "source-over";
      context.strokeStyle = strokeColor;
      context.lineWidth = strokeWidth;
      context.beginPath();
      context.moveTo(point.x, point.y);
    } else if (tool === "eraser") {
      context.globalCompositeOperation = "destination-out";
      context.lineWidth = strokeWidth * 1.5;
      context.beginPath();
      context.moveTo(point.x, point.y);
    } else {
      captureSnapshot();
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) {
      return;
    }
    event.preventDefault();
    const context = contextRef.current;
    if (!context) {
      return;
    }
    const point = getPointerPosition(event);
    if (!point) {
      return;
    }

    if (tool === "pen") {
      context.lineTo(point.x, point.y);
      context.strokeStyle = strokeColor;
      context.lineWidth = strokeWidth;
      context.stroke();
      context.beginPath();
      context.moveTo(point.x, point.y);
      return;
    }

    if (tool === "eraser") {
      context.lineTo(point.x, point.y);
      context.lineWidth = strokeWidth * 1.5;
      context.stroke();
      context.beginPath();
      context.moveTo(point.x, point.y);
      return;
    }

    restoreSnapshot();
    drawShape(point, tool);
  };

  const stopDrawing = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) {
      return;
    }
    event.preventDefault();
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) {
      return;
    }

    if (tool === "eraser") {
      context.globalCompositeOperation = "source-over";
    }

    if (tool !== "pen" && tool !== "eraser") {
      const point = getPointerPosition(event);
      if (point) {
        restoreSnapshot();
        drawShape(point, tool);
      }
      snapshotRef.current = null;
    }

    context.beginPath();
    isDrawingRef.current = false;
    startPointRef.current = null;

    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  };

  const handleColorChange = (value: string) => {
    if (isDarkBoard) {
      setDarkBoardColor(value);
    } else {
      setLightBoardColor(value);
    }
    setStrokeColor(value);
  };

  const toggleBoardTheme = () => {
    setIsDarkBoard((previous) => !previous);
  };

  const boardBackgroundClass = isDarkBoard
    ? "border-slate-800 bg-slate-900"
    : "border-border bg-white";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {TOOL_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isActive = tool === option.value;
            return (
              <Button
                key={option.value}
                type="button"
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "h-9 gap-2 px-3",
                  !isActive && "text-muted-foreground"
                )}
                aria-pressed={isActive}
                onClick={() => setTool(option.value)}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{option.label}</span>
              </Button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            {COLOR_SWATCHES.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Select ${color} ink`}
                className={cn(
                  "h-7 w-7 rounded-full border transition-opacity",
                  strokeColor === color ? "border-primary ring-2 ring-primary/30" : "border-border opacity-80 hover:opacity-100"
                )}
                style={{ backgroundColor: color }}
                onClick={() => handleColorChange(color)}
              />
            ))}
            <Input
              type="color"
              value={strokeColor}
              aria-label="Pick a custom colour"
              className="h-9 w-10 cursor-pointer border-none bg-transparent p-0"
              onChange={(event) => handleColorChange(event.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <label className="hidden lg:inline" htmlFor="stroke-width">
              Width
            </label>
            <input
              id="stroke-width"
              type="range"
              min={1}
              max={24}
              value={strokeWidth}
              onChange={(event) => setStrokeWidth(Number(event.target.value))}
              className="h-1 w-32 cursor-pointer"
            />
            <span className="w-6 text-right tabular-nums">{strokeWidth}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={toggleBoardTheme}
            className="h-9 w-9"
            aria-label={isDarkBoard ? "Switch to whiteboard" : "Switch to blackboard"}
          >
            {isDarkBoard ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={clearCanvas}
            className="gap-2"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
        </div>
      </div>
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border",
          boardBackgroundClass
        )}
      >
        <canvas
          ref={canvasRef}
          className="h-[420px] w-full touch-none"
          role="img"
          aria-label="Drawing canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrawing}
          onPointerLeave={stopDrawing}
          onPointerCancel={stopDrawing}
          onContextMenu={(event) => event.preventDefault()}
        />
      </div>
    </div>
  );
}


