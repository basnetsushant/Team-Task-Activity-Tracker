import { Badge } from "@/components/ui/badge";
import { STATUS_COLORS } from "@/lib/constants";

interface StatusBadgeProps {
  status: "TODO" | "IN_PROGRESS" | "DONE";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.TODO;
  return (
    <Badge variant="outline" className={`${colors.border} ${colors.text}`}>
      {status}
    </Badge>
  );
}
