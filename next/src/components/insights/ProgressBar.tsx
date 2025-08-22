import { cn } from "@/lib/utils";

export const ProgressBar = ({
  progressBar,
}: {
  progressBar: {
    label: string;
    percentage: number;
    value: number;
    color: string;
  }[];
}) => {
  return (
    <div className="w-full p-4">
      <div className="flex w-full h-4 rounded-md overflow-hidden bg-gray-200">
        {progressBar.map((segment, index) => (
          <div
            key={index}
            className={cn("h-full", segment.color)}
            style={{ width: `${segment.percentage}%` }}
          />
        ))}
      </div>

      {/* Key Display */}
      <div className="flex flex-wrap gap-2 mt-3">
        {progressBar.map((segment, index) => (
          <div
            key={index}
            className={cn(
              "flex items-center",
              index != progressBar.length - 1 &&
                "pr-2 border-r-2 border-slate-600"
            )}
          >
            <span className={cn("h-4 w-4 rounded-md", segment.color)}></span>
            <span className="ml-2 text-sm">
              {segment.label} : {segment.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
