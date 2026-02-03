import React from "react";
import { Baseline } from "@/types/baseline";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useDeleteBaseline } from "@/api/baseline";
import { Skeleton } from "@/components/ui/skeleton";

interface BaselineTableProps {
  data: Baseline[];
  isLoading: boolean;
  onEdit: (baseline: Baseline) => void;
}

const BaselineTable: React.FC<BaselineTableProps> = ({ data, isLoading, onEdit }) => {
  const deleteMutation = useDeleteBaseline();

  const handleDelete = (id: string) => {
    if (window.confirm("Sei sicuro di voler eliminare questo record?")) {
      deleteMutation.mutate(id);
    }
  };

  const columns = [
    "Company", "Hostname", "Service", "IP Address", "OS", "Site", "Env",
    "Patch Owner", "Policy", "Frequency", "Day", "TimeFrame", "Asset ID", "Actions"
  ];

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center p-10 text-muted-foreground">
        Nessun baseline trovato. Aggiungine uno per iniziare.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-indigo-100 dark:bg-indigo-900/50">
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col} className="font-bold text-indigo-800 dark:text-indigo-200 whitespace-nowrap">
                {col}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id} className="hover:bg-indigo-50/50 dark:hover:bg-gray-800 transition-colors">
              <TableCell className="font-medium">{item.company}</TableCell>
              <TableCell>{item.hostname}</TableCell>
              <TableCell>{item.service}</TableCell>
              <TableCell>{item.ip_address}</TableCell>
              <TableCell>{item.operating_system}</TableCell>
              <TableCell>{item.site}</TableCell>
              <TableCell>{item.env}</TableCell>
              <TableCell>{item.patch_owner}</TableCell>
              <TableCell>{item.patch_policy}</TableCell>
              <TableCell>{item.patch_frequency}</TableCell>
              <TableCell>{item.patch_day}</TableCell>
              <TableCell>{item.patch_timeframe}</TableCell>
              <TableCell>{item.asset_id}</TableCell>
              <TableCell className="flex space-x-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(item)}
                  className="text-blue-600 hover:bg-blue-100 rounded-full"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(item.id)}
                  disabled={deleteMutation.isPending}
                  className="text-red-600 hover:bg-red-100 rounded-full"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default BaselineTable;