import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ className, error, id, label, ...props }: InputProps) {
  const inputId = id || props.name;

  return (
    <label
      className="grid gap-2 text-sm font-semibold text-foreground"
      htmlFor={inputId}
    >
      {label ? <span>{label}</span> : null}
      <input
        id={inputId}
        className={cn(
          "min-h-11 rounded-md border border-line bg-panel px-3 text-base text-foreground shadow-sm transition-colors placeholder:text-ink-soft/70 focus:border-leaf sm:text-sm",
          error ? "border-berry" : "",
          className,
        )}
        aria-invalid={Boolean(error)}
        aria-describedby={error && inputId ? `${inputId}-error` : undefined}
        {...props}
      />
      {error ? (
        <span
          id={inputId ? `${inputId}-error` : undefined}
          className="text-xs text-berry"
        >
          {error}
        </span>
      ) : null}
    </label>
  );
}
