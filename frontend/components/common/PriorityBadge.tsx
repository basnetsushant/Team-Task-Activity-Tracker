import { Badge } from "@/components/ui/badge";
import { PRIORITY_COLORS } from "@/lib/constants";

interface PriorityBadgeProps {
  priority: "LOW" | "MEDIUM" | "HIGH";
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const colors = PRIORITY_COLORS[priority] || PRIORITY_COLORS.MEDIUM;
  return (
    <Badge variant="outline" className={`${colors.border} ${colors.text}`}>
      {priority}
    </Badge>
  );
}
