import React from "react";
import { cn } from "@/lib/utils";

type SidebarItemProps = {
  label: string;
  isActive: boolean;
  onClick: () => void;
};

const SidebarItem = ({ label, isActive, onClick }: SidebarItemProps) => (
  <li
    className={cn(
      "border-l-2 py-3 px-4 cursor-pointer hover:bg-accent transition-colors",
      isActive ? "border-l-sky-500 font-semibold" : "border-l-transparent"
    )}
    onClick={onClick}
  >
    <span className={cn(isActive && "text-sky-600/80")}>{label}</span>
  </li>
);

type AvailableTabs = "overview" | "contributions";

type InsightsSidebarProps = {
  activeTab: AvailableTabs;
  onTabChange: (tab: AvailableTabs) => void;
  className?: string;
};

const InsightsSidebar = ({
  activeTab,
  onTabChange,
  className,
}: InsightsSidebarProps) => {
  const sidebarItems: Array<{
    id: AvailableTabs;
    label: string;
  }> = [
    { id: "overview", label: "Overview" },
    { id: "contributions", label: "Contributions" },
  ];

  return (
    <nav className={cn("w-full bg-secondary h-fit rounded-md", className)}>
      <ul>
        {sidebarItems.map((item) => (
          <SidebarItem
            key={item.id}
            label={item.label}
            isActive={activeTab === item.id}
            onClick={() => onTabChange(item.id)}
          />
        ))}
      </ul>
    </nav>
  );
};

export default InsightsSidebar;
