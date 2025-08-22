import { cn } from "@/lib/utils";
import {
  AlignHorizontalJustifyEnd,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PaginationArrow({
  href,
  direction,
  isDisabled,
  useButtonElement,
}: {
  href: string | (() => void);
  direction: "left" | "right";
  isDisabled?: boolean;
  useButtonElement?: boolean;
}) {
  const className = cn(
    "flex h-10 w-10 items-center justify-center rounded-md border",
    isDisabled
      ? "pointer-events-none text-gray-300"
      : "hover:bg-gray-100 hover:text-slate-800",
    direction === "left" ? "mr-2 md:mr-4" : "ml-2 md:ml-4"
  );

  const icon =
    direction === "left" ? (
      <ArrowLeftIcon className="w-4" />
    ) : (
      <ArrowRightIcon className="w-4" />
    );

  if (useButtonElement) {
    return (
      <Button
        variant={"ghost"}
        className={className}
        disabled={isDisabled}
        onClick={href as () => void}
      >
        {icon}
      </Button>
    );
  }

  return isDisabled ? (
    <div className={className}>{icon}</div>
  ) : (
    <Link className={className} href={href as string}>
      {icon}
    </Link>
  );
}

export function PaginationNumber({
  page,
  href,
  isActive,
  position,
  useButtonElement,
}: {
  page: number | string;
  href: string | (() => void);
  position?: "first" | "last" | "middle" | "single";
  isActive: boolean;
  useButtonElement?: boolean;
}) {
  const className = cn(
    "flex h-10 w-10 items-center justify-center text-sm border",
    position === "first" || (position === "single" && "rounded-l-md"),
    position === "last" || (position === "single" && "rounded-r-md"),
    isActive && "z-10 bg-blue-600 border-blue-600 text-white",
    !isActive && position !== "middle"
      ? "hover:bg-gray-100 hover:text-slate-800"
      : "",
    position === "middle" ? "text-gray-300" : ""
  );

  if (useButtonElement) {
    if (!isActive || position === "middle") {
      <div className={className}>{page}</div>;
    }
    return (
      <Button
        variant={"outline"}
        className={className}
        onClick={href as () => void}
      >
        {page}
      </Button>
    );
  }
  return isActive || position === "middle" ? (
    <div className={className}>{page}</div>
  ) : (
    <Link href={href as string} className={className}>
      {page}
    </Link>
  );
}

export function PageSizeSelector({
  size,
  onSelect,
}: {
  size: number;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="flex items-center">
      <label htmlFor="pageSize" className="mr-2 text-sm font-medium">
        Records per page:
      </label>
      <Select defaultValue={size.toString()} onValueChange={onSelect}>
        <SelectTrigger className="w-fit">
          <SelectValue placeholder="Sélectionner le nombre de lignes" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Lignes</SelectLabel>
            {[5, 10, 15, 20, 30, 50].map((size) => (
              <SelectItem key={size} value={size.toString()}>
                {size}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
