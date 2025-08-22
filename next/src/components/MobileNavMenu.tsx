"use client";
import { useEffect, useRef, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { navItems, NavProps } from "./NavMenu";
import Image from "next/image";

function MobileNavMenu({ isAuthenticated }: NavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleKeyPress = (event: globalThis.KeyboardEvent) => {
      if (event.ctrlKey && event.key === "b") {
        event.preventDefault();

        if (
          menuTriggerRef.current &&
          window.getComputedStyle(menuTriggerRef.current).display !== "none"
        ) {
          setOpen((prev) => !prev);
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          size={"icon"}
          ref={menuTriggerRef}
          variant="ghost"
          className="sm:hidden"
        >
          <MenuIcon />
        </Button>
      </SheetTrigger>

      <SheetContent side="left">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex flex-col items-start mt-8">
          {navItems.map(({ href, name, src }) => {
            if (!src && !isAuthenticated) {
              return null;
            }
            const isActive = pathname == href;
            return (
              <Link
                key={href}
                onClick={() => {
                  setOpen(false);
                }}
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "w-full flex justify-start pl-1.5",
                  isActive && "bg-accent"
                )}
                href={href}
              >
                {src ? (
                  <Image src={src} alt={name} height={60} width={60} />
                ) : (
                  name
                )}
              </Link>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default MobileNavMenu;
