import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Separator } from "../ui/separator";

type StatsCardProps = {
  number: string | number;
  label: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  forNumberOnly?: boolean;
};

const StatsCard = ({
  number,
  label,
  icon,
  children,
  className,
  forNumberOnly = false,
}: StatsCardProps) => {
  if (forNumberOnly)
    return (
      <Card>
        <CardHeader className="p-3">
          <CardTitle className={cn("flex items-center gap-2")}>
            {icon}
            <div className="flex flex-col gap-1">
              <h1 className="max-w-28 font-medium">{label}</h1>
              <Separator />
              <span className="text-lg font-semibold">{number}</span>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>
    );
  return (
    <Card>
      <CardHeader>
        <CardTitle className={cn("flex items-center space-x-2")}>
          {icon}
          <h3 className="text-2xl font-medium flex gap-1 flex-wrap">
            <span>{label}</span>
            {" : "}
            <span>{number}</span>
          </h3>
        </CardTitle>
      </CardHeader>
      <CardContent className={cn(className)}>{children}</CardContent>
    </Card>
  );
};

export default StatsCard;
