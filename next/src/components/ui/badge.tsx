import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

function PriorityBadge({
  priority,
}: {
  priority: "Urgent" | "Prioritaire" | "Secondaire" | "Facultatif";
}) {
  switch (priority) {
    case "Urgent":
      return (
        <Badge className="bg-red-500 text-white hover:bg-red-600">Urgent</Badge>
      );
    case "Prioritaire":
      return (
        <Badge className="bg-orange-400 text-white hover:bg-orange-500">
          Prioritaire
        </Badge>
      );
    case "Secondaire":
      return (
        <Badge className="bg-yellow-300 text-black hover:bg-yellow-400">
          Secondaire
        </Badge>
      );
    case "Facultatif":
      return (
        <Badge className="bg-lime-400 text-black hover:bg-lime-500">
          Facultatif
        </Badge>
      );
    default:
      return (
        <Badge className="bg-lime-400 text-black hover:bg-lime-500">
          facultatif
        </Badge>
      );
  }
}

export { Badge, badgeVariants, PriorityBadge };
