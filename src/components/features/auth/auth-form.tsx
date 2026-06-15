"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

import { Leaf } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { beadColors } from "@/lib/beads/palette";
import { createDefaultInventory } from "@/lib/beads/usage";
import { post } from "@/lib/request";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { hasSupabaseBrowserEnv } from "@/lib/supabase/env";

interface AuthFormProps {
  mode: "login" | "register";
}

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inventory, setInventory] = useState(createDefaultInventory());
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";
  const configured = hasSupabaseBrowserEnv();

  const passwordError = useMemo(() => {
    if (!isRegister || password.length === 0) return "";

    return passwordPattern.test(password)
      ? ""
      : "至少 8 位，并包含大写、小写和符号";
  }, [isRegister, password]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!configured) {
      toast.error("请先配置 Supabase 环境变量");

      return;
    }

    if (isRegister && !passwordPattern.test(password)) {
      toast.error("密码需要包含大写、小写和符号");

      return;
    }

    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const result = isRegister
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

      if (result.error) {
        throw result.error;
      }

      if (isRegister) {
        if (!result.data.session) {
          toast.success("注册成功，请检查邮箱完成验证后登录");
          router.push("/login");

          return;
        }

        await post("/api/auth/session", { inventory });
      }

      toast.success(isRegister ? "库存已初始化" : "欢迎回来");
      router.push(next);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <Card className="w-full max-w-5xl overflow-hidden">
        <div className="grid lg:grid-cols-[0.92fr_1.08fr]">
          <section className="bg-leaf-strong p-8 text-white sm:p-10">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-lg bg-sun text-leaf-strong">
                <Leaf className="size-6" aria-hidden />
              </span>
              <div>
                <h1 className="text-2xl font-black">拼小豆</h1>
                <p className="text-sm text-white/72">
                  把照片变成可执行的拼豆方案
                </p>
              </div>
            </div>
            <div className="mt-12 space-y-6">
              <p className="max-w-sm text-4xl font-black leading-tight text-balance">
                上传图片，拆成豆子，提前知道缺哪几种颜色。
              </p>
              <div className="grid grid-cols-5 gap-2">
                {beadColors.slice(0, 20).map((color) => (
                  <span
                    key={color.id}
                    className="bead-shadow aspect-square rounded-full"
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          </section>
          <section className="p-6 sm:p-10">
            <div className="mb-8">
              <h2 className="text-3xl font-black">
                {isRegister ? "创建账号" : "登录工作台"}
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {isRegister
                  ? "先录入一份豆子库存，后续项目会自动比对缺口。"
                  : "继续管理你的拼豆项目和库存。"}
              </p>
            </div>
            <form className="grid gap-5" onSubmit={handleSubmit}>
              <Input
                autoComplete="email"
                inputMode="email"
                label="邮箱"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com…"
                required
                spellCheck={false}
                type="email"
                value={email}
              />
              <Input
                autoComplete={isRegister ? "new-password" : "current-password"}
                error={passwordError}
                label="密码"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Aa! 至少 8 位…"
                required
                type="password"
                value={password}
              />
              {isRegister ? (
                <div className="rounded-lg border border-line bg-background/70 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-sm font-black">初始库存</span>
                    <span className="text-xs text-ink-soft">
                      按颜色录入，默认 0
                    </span>
                  </div>
                  <div className="grid max-h-64 gap-2 overflow-auto pr-1 sm:grid-cols-2">
                    {beadColors.map((color) => (
                      <label
                        key={color.id}
                        className="flex items-center gap-2 text-sm"
                      >
                        <span
                          className="bead-shadow size-5 shrink-0 rounded-full"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {color.name}
                        </span>
                        <input
                          aria-label={`${color.name}库存`}
                          className="h-9 w-20 rounded-md border border-line bg-panel px-2 text-right text-base tabular-nums sm:text-sm"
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
                </div>
              ) : null}
              <Button className="w-full" isLoading={loading} type="submit">
                {isRegister ? "注册并进入工作台" : "登录"}
              </Button>
              <p className="text-center text-sm text-ink-soft">
                {isRegister ? "已经有账号？" : "还没有账号？"}{" "}
                <Link
                  className="font-bold text-leaf-strong underline-offset-4 hover:underline"
                  href={isRegister ? "/login" : "/register"}
                >
                  {isRegister ? "去登录" : "去注册"}
                </Link>
              </p>
            </form>
          </section>
        </div>
      </Card>
    </div>
  );
}
