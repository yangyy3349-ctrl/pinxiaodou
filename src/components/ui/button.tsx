import type { ButtonHTMLAttributes } from "react";

import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: ButtonVariant;
}

const variantClassName: Record<ButtonVariant, string> = {
  danger: "bg-berry text-white hover:bg-[#9f303a]",
  ghost: "bg-transparent text-foreground hover:bg-leaf/10",
  primary: "bg-leaf text-white shadow-sm hover:bg-leaf-strong",
  secondary:
    "border border-line bg-panel text-foreground hover:bg-panel-strong",
};

export function Button({
  children,
  className,
  disabled,
  isLoading = false,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        variantClassName[variant],
        className,
      )}
      disabled={disabled || isLoading}
      type={type}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : null}
      <span>{children}</span>
    </button>
  );
}
