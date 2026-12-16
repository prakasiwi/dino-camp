import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
// shadcn/ui Button composition, with game-specific variants.
const styles = cva(
  "inline-flex items-center justify-center cursor-pointer focus-visible:outline-4 disabled:pointer-events-none",
  {
    variants: { variant: { gold: "gold", wood: "wood" } },
    defaultVariants: { variant: "wood" },
  },
);
export function Button({
  asChild = false,
  variant,
  className,
  ...props
}: ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "gold" | "wood";
}) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={styles({ variant, className })}
      {...props}
    />
  );
}
