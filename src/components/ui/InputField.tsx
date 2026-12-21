"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  hint?: string;
}

export function InputField({
  label,
  error,
  hint,
  type = "text",
  id,
  className = "",
  ...rest
}: InputFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
  const fieldId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={fieldId}
        className="block text-xs font-medium text-[#FFF5E8]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={fieldId}
          type={resolvedType}
          className={`w-full rounded-lg border bg-[#392F30]/90 px-3.5 py-2.5 text-sm text-[#FFF5E8] placeholder-[#B8B0A8]/60 outline-none transition-colors focus:border-[#FF8A00] ${
            error ? "border-rose-500/70" : "border-[#FFF5E8]/12"
          } ${isPassword ? "pr-10" : ""} ${className}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B8B0A8] hover:text-[#FFF5E8]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-rose-400">{error}</p>}
      {!error && hint && <p className="text-[11px] text-[#B8B0A8]">{hint}</p>}
    </div>
  );
}
