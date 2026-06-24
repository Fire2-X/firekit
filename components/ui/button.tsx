import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative z-10 inline-flex items-center justify-center border border-transparent font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "rounded-full bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "rounded-full border-border bg-background text-foreground hover:bg-primary hover:text-primary-foreground hover:shadow-xl",
        secondary:
          "rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "rounded-full hover:bg-muted hover:text-foreground",
        destructive:
          "rounded-full bg-destructive text-primary-foreground hover:bg-destructive/90",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "px-3 py-1.5 h-[32px] text-xs",
        md: "px-4 py-2 h-[40px] text-sm md:text-sm",
        lg: "px-6 py-3 h-[48px] text-base",
        icon: "size-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

type ButtonElement = React.ElementType;

type ButtonOwnProps<T extends ButtonElement> = {
  children?: React.ReactNode;
  className?: string;
  as?: T;
  asChild?: boolean;
} & Omit<VariantProps<typeof buttonVariants>, "variant" | "size"> & {
    variant?: NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
    size?: NonNullable<VariantProps<typeof buttonVariants>["size"]>;
  };

type ButtonProps<T extends ButtonElement> = ButtonOwnProps<T> &
  Omit<React.ComponentPropsWithoutRef<T>, keyof ButtonOwnProps<T>>;

function Button<T extends ButtonElement = "button">({
  children,
  className,
  variant = "primary",
  size = "md",
  as,
  asChild = false,
  ...props
}: ButtonProps<T>) {
  const Comp = asChild ? Slot.Root : (as ?? "button");

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {children ?? "Get Started"}
    </Comp>
  );
}

export { Button, buttonVariants };
