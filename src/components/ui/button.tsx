import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "@/lib/utils";

/**
 * The one button style for the whole app. Colours come from the --btn-* tokens in styles.css.
 * There is deliberately no hover style and no transition: hovered and resting look identical.
 */
const buttonVariants = (options?: { className?: string | undefined }) =>
  cn(
    "inline-flex w-fit min-h-11 items-center justify-center gap-2 whitespace-nowrap cursor-pointer",
    "rounded-(--story-button-radius) px-5 py-3 font-display text-xs font-bold",
    "border-x border-t border-b-4 border-solid border-(--btn-border) bg-(--btn-bg) text-(--btn-fg)",
    "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--btn-ring-inner),0_0_0_4px_var(--btn-ring-outer)]",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    options?.className,
  );

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp data-slot="button" className={buttonVariants({ className })} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
