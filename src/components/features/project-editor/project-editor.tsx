"use client";

import { useMemo, useState } from "react";

import {
  Eraser,
  Eye,
  Flame,
  Paintbrush,
  Save,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { beadColorById, beadColors } from "@/lib/beads/palette";
import {
  calculateColorUsage,
  createDefaultInventory,
  type ColorUsage,
  type ProjectCell,
} from "@/lib/beads/usage";
import { patch } from "@/lib/request";
import { cn } from "@/lib/utils";

interface ProjectEditorProps {
  canvasHeight: number;
  canvasWidth: number;
  initialCells: ProjectCell[];
  initialInventory: Record<string, number>;
  projectName: string;
  projectId: string;
}

interface SaveResponse {
  usage: ColorUsage[];
}

const defaultCellSize = 8;
const maxCellSize = 24;
const minCellSize = 4;

const createEmptyCells = (width: number, height: number): ProjectCell[] => {
  return Array.from({ length: width * height }).map((_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);

    return { colorId: null, x, y };
  });
};

export function ProjectEditor({
  canvasHeight,
  canvasWidth,
  initialCells,
  initialInventory,
  projectId,
  projectName,
}: ProjectEditorProps) {
  const [cells, setCells] = useState<ProjectCell[]>(
    initialCells.length > 0
      ? initialCells
      : createEmptyCells(canvasWidth, canvasHeight),
  );
  const [selectedColor, setSelectedColor] = useState("px006");
  const [selectedCell, setSelectedCell] = useState<ProjectCell | null>(null);
  const [cellSize, setCellSize] = useState(defaultCellSize);
  const [tool, setTool] = useState<"inspect" | "paint" | "erase">("inspect");
  const [meltedPreview, setMeltedPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const inventory = useMemo(
    () => ({
      ...createDefaultInventory(0),
      ...initialInventory,
    }),
    [initialInventory],
  );
  const usage = useMemo(
    () => calculateColorUsage(cells, inventory),
    [cells, inventory],
  );
  const selected = beadColorById.get(selectedColor);
  const selectedCellColor = selectedCell?.colorId
    ? beadColorById.get(selectedCell.colorId)
    : null;

  const changeCellSize = (nextSize: number) => {
    setCellSize(Math.min(Math.max(nextSize, minCellSize), maxCellSize));
  };

  const handleCellClick = (target: ProjectCell) => {
    if (tool === "inspect") {
      setSelectedCell(target);

      return;
    }

    const nextColorId = tool === "erase" ? null : selectedColor;
    const nextCell = { ...target, colorId: nextColorId };

    setSelectedCell(nextCell);
    setCells((current) =>
      current.map((cell) =>
        cell.x === target.x && cell.y === target.y ? nextCell : cell,
      ),
    );
  };

  const saveCells = async () => {
    setSaving(true);

    try {
      await patch<SaveResponse, { cells: ProjectCell[] }>(
        `/api/projects/${projectId}/cells`,
        {
          cells,
        },
      );
      toast.success("方案已保存，用量已同步");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="grid gap-4">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase text-leaf">Editor</p>
            <h1 className="mt-2 text-3xl font-black">{projectName}</h1>
            <p className="mt-2 text-sm text-ink-soft">
              {canvasWidth} x {canvasHeight}{" "}
              画布，单格调整会立即重算颜色用量和库存缺口。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setTool("inspect")}
              variant={tool === "inspect" ? "primary" : "secondary"}
            >
              <Eye className="size-4" aria-hidden />
              查看
            </Button>
            <Button
              onClick={() => setTool("paint")}
              variant={tool === "paint" ? "primary" : "secondary"}
            >
              <Paintbrush className="size-4" aria-hidden />
              画笔
            </Button>
            <Button
              onClick={() => setTool("erase")}
              variant={tool === "erase" ? "primary" : "secondary"}
            >
              <Eraser className="size-4" aria-hidden />
              清空
            </Button>
            <Button
              onClick={() => setMeltedPreview((current) => !current)}
              variant={meltedPreview ? "primary" : "secondary"}
            >
              <Flame className="size-4" aria-hidden />
              烫后预览
            </Button>
            <Button isLoading={saving} onClick={saveCells}>
              <Save className="size-4" aria-hidden />
              保存
            </Button>
          </div>
        </header>
        <Card className="grid gap-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button
                aria-label="缩小画布"
                onClick={() => changeCellSize(cellSize - 2)}
                variant="secondary"
              >
                <ZoomOut className="size-4" aria-hidden />
              </Button>
              <label className="flex min-w-56 items-center gap-3 text-sm font-semibold text-foreground">
                缩放
                <input
                  aria-label="画布缩放"
                  className="w-36 accent-leaf"
                  max={maxCellSize}
                  min={minCellSize}
                  onChange={(event) =>
                    changeCellSize(Number(event.target.value))
                  }
                  step={1}
                  type="range"
                  value={cellSize}
                />
                <span className="w-10 tabular-nums">{cellSize}px</span>
              </label>
              <Button
                aria-label="放大画布"
                onClick={() => changeCellSize(cellSize + 2)}
                variant="secondary"
              >
                <ZoomIn className="size-4" aria-hidden />
              </Button>
            </div>
            <div className="min-h-11 rounded-md border border-line bg-background px-3 py-2 text-sm">
              {selectedCell ? (
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-black tabular-nums">
                    X {selectedCell.x + 1} / Y {selectedCell.y + 1}
                  </span>
                  <span
                    className="bead-shadow size-5 rounded-full"
                    style={{
                      backgroundColor: selectedCellColor?.hex || "transparent",
                    }}
                  />
                  <span>
                    {selectedCellColor
                      ? `${selectedCellColor.name} ${selectedCellColor.code} ${selectedCellColor.hex}`
                      : "空格"}
                  </span>
                </span>
              ) : (
                <span className="text-ink-soft">点击豆子查看坐标和颜色</span>
              )}
            </div>
          </div>
          <div className="overflow-auto rounded-md border border-line bg-background p-4">
            <div
              className={cn(
                "grid rounded-lg bg-line p-1",
                meltedPreview ? "gap-0" : "gap-px",
              )}
              style={{
                gridAutoRows: `${cellSize}px`,
                gridTemplateColumns: `repeat(${canvasWidth}, ${cellSize}px)`,
                width: meltedPreview
                  ? canvasWidth * cellSize + 8
                  : canvasWidth * cellSize + canvasWidth - 1 + 8,
              }}
            >
              {cells.map((cell) => {
                const color = cell.colorId
                  ? beadColorById.get(cell.colorId)
                  : null;

                return (
                  <button
                    key={`${cell.x}-${cell.y}`}
                    aria-label={`第 ${cell.x + 1} 列第 ${cell.y + 1} 行`}
                    className={cn(
                      "rounded-[3px] transition-transform hover:scale-125",
                      meltedPreview ? "rounded-full bead-shadow" : "",
                      selectedCell?.x === cell.x && selectedCell.y === cell.y
                        ? "ring-2 ring-berry ring-offset-1 ring-offset-background"
                        : "",
                    )}
                    onClick={() => handleCellClick(cell)}
                    style={{ backgroundColor: color?.hex || "transparent" }}
                    title={color?.name || "空"}
                  />
                );
              })}
            </div>
          </div>
        </Card>
      </section>
      <aside className="grid content-start gap-4">
        <Card className="p-4">
          <h2 className="text-lg font-black">颜色</h2>
          <div className="mt-3 grid grid-cols-8 gap-2">
            {beadColors.map((color) => (
              <button
                key={color.id}
                aria-label={color.name}
                className={cn(
                  "bead-shadow aspect-square rounded-full border-2",
                  selectedColor === color.id
                    ? "border-foreground"
                    : "border-transparent",
                )}
                onClick={() => {
                  setSelectedColor(color.id);
                  setTool("paint");
                }}
                style={{ backgroundColor: color.hex }}
                title={color.name}
              />
            ))}
          </div>
          {selected ? (
            <p className="mt-3 text-sm text-ink-soft">
              当前：<strong className="text-foreground">{selected.name}</strong>{" "}
              {selected.code}
            </p>
          ) : null}
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-black">库存缺口</h2>
            <Badge>{usage.length} 色</Badge>
          </div>
          <div className="mt-3 grid max-h-[520px] gap-2 overflow-auto pr-1">
            {usage.map((row) => (
              <div
                key={row.colorId}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-md bg-background p-2 text-sm"
              >
                <span
                  className="bead-shadow size-6 rounded-full"
                  style={{ backgroundColor: row.hex }}
                />
                <span className="min-w-0">
                  <span className="block truncate font-bold">{row.name}</span>
                  <span className="text-xs text-ink-soft">
                    {row.colorId.toUpperCase()} / {row.hex} / 需要 {row.needed}{" "}
                    / 库存 {row.available}
                  </span>
                </span>
                <span
                  className={cn(
                    "font-black tabular-nums",
                    row.missing > 0 ? "text-berry" : "text-leaf",
                  )}
                >
                  {row.missing > 0 ? `缺 ${row.missing}` : "够"}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </aside>
    </div>
  );
}
