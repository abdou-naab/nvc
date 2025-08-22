import { Loader2 } from "lucide-react";

const Loading = ({ text = "Loading...", size = 10, color = "blue-500" }) => {
  return (
    <div className="flex gap-2 items-center justify-center h-full w-full">
      <p className="text-sm">{text}</p>
      <Loader2
        className={`w-${size} h-${size} text-${color} animate-spin`}
        style={{ animationDuration: "1s" }}
      />
    </div>
  );
};

export default Loading;
