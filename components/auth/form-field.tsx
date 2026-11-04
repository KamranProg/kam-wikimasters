"use client";

import { useId, useState, type ReactNode } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Show a field's error only after it was blurred or a submit was attempted. */
export function fieldErrors(field: AnyFieldApi, submissionAttempts: number): string[] {
  const { isBlurred, errors } = field.state.meta;
  if (!isBlurred && submissionAttempts === 0) return [];
  // Zod issues arrive as Standard Schema issue objects ({ message }).
  return [
    ...new Set(errors.map((e) => (typeof e === "string" ? e : e?.message)).filter(Boolean)),
  ] as string[];
}

type Props = {
  field: AnyFieldApi;
  label: string;
  submissionAttempts: number;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Rendered on the right of the label row / under the input (e.g. forgot-password link). */
  hint?: ReactNode;
  onValueChange?: () => void;
};

export function FormField({
  field,
  label,
  submissionAttempts,
  type = "text",
  autoComplete,
  placeholder,
  disabled,
  hint,
  onValueChange,
}: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  const errors = fieldErrors(field, submissionAttempts);
  const invalid = errors.length > 0;
  const isPassword = type === "password";

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={field.name}
          type={isPassword && visible ? "text" : type}
          value={field.state.value as string}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          className={isPassword ? "pr-10" : undefined}
          onBlur={field.handleBlur}
          onChange={(e) => {
            field.handleChange(e.target.value);
            onValueChange?.();
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {invalid && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {errors[0]}
        </p>
      )}
      {hint}
    </div>
  );
}
