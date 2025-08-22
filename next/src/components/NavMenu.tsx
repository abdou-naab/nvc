"use client";
import React from "react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import Link from "next/link";
import Image from "next/image";
import { cn } from "../lib/utils";

export const navItems = [
  { src: "/nvc-logo-tr.png", name: "NVC", href: "/" },
  { name: "Projects", href: "/projects" },
  { name: "Issues", href: "/issues" },
  { name: "Users", href: "/users" },
  { name: "Insights", href: "/insights" },
];

export interface NavProps {
  isAuthenticated: boolean;
}

function NavMenu({ isAuthenticated }: NavProps) {
  return (
    <NavigationMenu className="hidden sm:flex">
      <NavigationMenuList>
        {navItems.map(({ name, href, src }) => {
          if (!src && !isAuthenticated) {
            return null;
          }
          return (
            <NavigationMenuItem key={href}>
              <Link href={href!}>
                <NavigationMenuLink
                  className={cn(
                    navigationMenuTriggerStyle(),
                    src && "mr-6 hover:bg-background"
                  )}
                >
                  {src ? (
                    <Image
                      src={src}
                      alt={name}
                      height={60}
                      width={60}
                      className="absolute top-1/2 -translate-y-1/2 w-auto h-auto"
                    />
                  ) : (
                    name
                  )}
                </NavigationMenuLink>
              </Link>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export default NavMenu;
