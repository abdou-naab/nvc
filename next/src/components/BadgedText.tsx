import { Badge } from "@/components/ui/badge";

type ColorMap = {
  [key: string]: string;
};

const _colorMap = {
  g: "bg-green-500/5 hover:bg-green-500/10 text-green-500 border-green-500/20",
  r: "bg-red-500/5 hover:bg-red-500/10 text-red-500 border-red-500/20",
  b: " bg-black-500/5 hover:bg-black-500/10 text-black-500 border-black-500/20 text-foreground",
  m: "bg-magenta-500/5 hover:bg-magenta-500/10 text-magenta-500 border-magenta-500/20",
  y: "bg-yellow-500/5 hover:bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  o: "bg-orange-500/5 hover:bg-orange-500/10 text-orange-500 border-orange-500/20",
  bl: "bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 border-blue-500/20",
};

type BadgeProps = React.ComponentProps<typeof Badge>;

interface BadgeTextProps extends BadgeProps {
  colorMap?: ColorMap;
  text: string;
}

const BadgedText: React.FC<BadgeTextProps> = ({
  colorMap,
  text,
  ...badgeProps
}) => {
  const regex = /\$c\[(\w+)\](.*?)\[\1\]/g;
  const parts = [];
  let lastIndex = 0;
  colorMap = { ..._colorMap, ...colorMap };

  let match;
  while ((match = regex.exec(text)) !== null) {
    let [fullMatch, color, badgeText] = match;
    if (!colorMap[color]) color = "b";

    const before = text.slice(lastIndex, match.index);
    parts.push(before);
    parts.push(
      <Badge
        key={fullMatch}
        variant="outline"
        className={`px-1 cursor-default ${colorMap[color]}`}
        {...badgeProps}
      >
        {badgeText}
      </Badge>
    );
    lastIndex = regex.lastIndex;
  }

  parts.push(text.slice(lastIndex));

  return (
    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
      {parts}
    </div>
  );
};

export default BadgedText;
