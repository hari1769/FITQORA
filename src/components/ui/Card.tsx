import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#FFF5E8]/10 bg-[#29232A] p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}
