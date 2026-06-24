import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type InputIcon = LucideIcon | React.ReactNode;

type InputProps = Omit<React.ComponentProps<"input">, "size"> & {
  size?: "sm" | "md";
  icon?: InputIcon;
  startIcon?: InputIcon;
  endIcon?: InputIcon;
  iconClassName?: string;
}

function renderInputIcon(icon: InputIcon, className: string) {
  if (React.isValidElement(icon)) {
    return icon;
  }

  if (
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && "$$typeof" in icon)
  ) {
    return React.createElement(icon as LucideIcon, { className });
  }

  return icon;
}

function Input({
  className,
  type,
  size = "md",
  icon,
  startIcon,
  endIcon,
  iconClassName,
  ...props
}: InputProps) {
  const sizeClassName = {
    sm: "h-[32px]",
    md: "h-[40px]",
  }[size]
  const leadingIcon = startIcon ?? icon;
  const iconBaseClassName = cn("size-4 text-muted-foreground", iconClassName);
  const input = (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:mr-3 file:inline-flex file:h-full file:items-center file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:bg-input/30",
        sizeClassName,
        leadingIcon && "pl-9",
        endIcon && "pr-9",
        className
      )}
      {...props}
    />
  );

  if (!leadingIcon && !endIcon) {
    return input;
  }

  return (
    <div className="relative w-full" data-slot="input-wrapper">
      {leadingIcon ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
          {renderInputIcon(leadingIcon, iconBaseClassName)}
        </span>
      ) : null}
      {input}
      {endIcon ? (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
          {renderInputIcon(endIcon, iconBaseClassName)}
        </span>
      ) : null}
    </div>
  )
}

export { Input, type InputProps }
