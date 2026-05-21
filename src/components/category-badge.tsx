import { Badge } from "@/components/ui/badge";

export function CategoryBadge({
  name,
  color,
}: {
  name: string;
  color: string;
}) {
  // Expand `#RRGGBB` into a soft tinted badge using alpha hex suffixes.
  const isHex = /^#[0-9a-fA-F]{6}$/.test(color);
  const style = isHex
    ? {
        backgroundColor: `${color}1a`,
        borderColor: `${color}66`,
        color,
      }
    : undefined;

  return (
    <Badge variant="outline" className="font-normal" style={style}>
      {name}
    </Badge>
  );
}
