import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CategoryBadge } from "@/components/category-badge";
import { StatusBadge } from "@/components/status-badge";
import { formatDate, daysSinceLabel } from "@/lib/date";
import { useAppStore } from "@/stores/useAppStore";
import type { ApplicationRow } from "@/lib/repositories/applications";

export function ApplicationsTable({
  applications,
}: {
  applications: ApplicationRow[];
}) {
  const select = useAppStore((s) => s.selectApplication);

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead>Position</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Applied</TableHead>
            <TableHead>Last update</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((a) => (
            <TableRow
              key={a.id}
              className="cursor-pointer"
              onClick={() => select(a.id)}
            >
              <TableCell className="font-medium">{a.company}</TableCell>
              <TableCell>{a.position}</TableCell>
              <TableCell>
                <CategoryBadge name={a.category_name} color={a.category_color} />
              </TableCell>
              <TableCell>
                <StatusBadge name={a.status_name} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(a.applied_date)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {daysSinceLabel(a.last_updated)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
