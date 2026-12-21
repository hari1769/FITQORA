"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "light";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#FF8A00] text-[#080B16] font-semibold hover:bg-[#FF9D16] shadow-[0_8px_22px_rgba(255,138,0,0.24)]",
  secondary:
    "bg-[#29232A] text-[#FFF5E8] border border-[#FFF5E8]/15 font-medium hover:border-[#FF8A00]/60 hover:bg-[#392F30]",
  ghost:
    "bg-transparent text-[#B8B0A8] hover:text-[#FFF5E8] hover:bg-[#29232A]",
  danger:
    "bg-[#3b1512] text-[#fca5a5] border border-[#6e241f] font-medium hover:bg-[#4e1b17]",
  light:
    "bg-[#FFF5E8] text-[#080B16] font-semibold hover:bg-white",
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3.5 py-2 text-xs rounded-lg",
  md: "px-4 py-2.5 text-sm rounded-lg",
  lg: "px-5 py-3 text-sm rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  children,
  className = "",
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
