"use client";

import { useMemo, useState } from "react";

import { Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { beadColors } from "@/lib/beads/palette";
import { createDefaultInventory } from "@/lib/beads/usage";
import { post } from "@/lib/request";

export function InventoryManager() {
  const [inventory, setInventory] = useState(createDefaultInventory());
  const [saving, setSaving] = useState(false);
  const total = useMemo(
    () => Object.values(inventory).reduce((sum, quantity) => sum + quantity, 0),
    [inventory],
  );

  const saveInventory = async () => {
    setSaving(true);

    try {
      await post("/api/auth/session", { inventory });
      toast.success("库存已保存");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase text-leaf">Inventory</p>
          <h1 className="mt-2 text-3xl font-black">豆子库存</h1>
          <p className="mt-2 text-sm text-ink-soft">
            按内置色号维护库存，项目生成和编辑后会用这里的数据算缺口。
          </p>
        </div>
        <div className="rounded-lg border border-line bg-panel px-4 py-3 text-right">
          <p className="text-xs text-ink-soft">当前总数</p>
          <p className="text-2xl font-black tabular-nums">
            {total.toLocaleString("zh-CN")}
          </p>
        </div>
      </header>
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {beadColors.map((color) => (
            <label
              key={color.id}
              className="grid gap-2 rounded-md border border-line bg-background p-3 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="bead-shadow size-6 shrink-0 rounded-full"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="min-w-0 flex-1 truncate font-bold">
                  {color.name}
                </span>
                <span className="text-xs text-ink-soft">{color.code}</span>
              </span>
              <input
                className="h-10 rounded-md border border-line bg-panel px-3 text-right text-base tabular-nums sm:text-sm"
                min={0}
                onChange={(event) =>
                  setInventory((current) => ({
                    ...current,
                    [color.id]: Number(event.target.value) || 0,
                  }))
                }
                type="number"
                value={inventory[color.id] || 0}
              />
            </label>
          ))}
        </div>
        <div className="mt-5 flex justify-end">
          <Button isLoading={saving} onClick={saveInventory}>
            <Save className="size-4" aria-hidden />
            保存库存
          </Button>
        </div>
      </Card>
    </div>
  );
}
