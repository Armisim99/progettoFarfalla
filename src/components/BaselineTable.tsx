import React, { useState, useMemo, useEffect } from "react";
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
import { Pencil, Trash2, ArrowUpDown, Search } from "lucide-react";
import { useDeleteBaseline } from "@/api/baseline";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface BaselineTableProps {
  data: Baseline[];
  isLoading: boolean;
  onEdit: (baseline: Baseline) => void;
  selectedIds: Set<string>;
  onSelectChange: (selectedIds: Set<string>) => void;
  // Nuovo prop per notificare il genitore sui dati visualizzati
  onDataViewChange: (visibleData: Baseline[]) => void;
}

type SortDirection = "asc" | "desc" | null;
type BaselineKey = keyof Omit<Baseline, 'id' | 'created_at'>;

interface ColumnConfig {
  key: BaselineKey;
  label: string;
}

const columnsConfig: ColumnConfig[] = [
  { key: "company", label: "Company" },
  { key: "hostname", label: "Hostname" },
  { key: "service", label: "Service" },
  { key: "ip_address", label: "IP Address" },
  { key: "operating_system", label: "OS" },
  { key: "site", label: "Site" },
  { key: "env", label: "Env" },
  { key: "patch_owner", label: "Patch Owner" },
  { key: "patch_policy", label: "Policy" },
  { key: "patch_frequency", label: "Frequency" },
  { key: "patch_day", label: "Day" },
  { key: "patch_timeframe", label: "TimeFrame" },
  { key: "asset_id", label: "Asset ID" },
];

const BaselineTable: React.FC<BaselineTableProps> = ({ data, isLoading, onEdit, selectedIds, onSelectChange, onDataViewChange }) => {
  const deleteMutation = useDeleteBaseline();
  
  const [sorting, setSorting] = useState<{ key: BaselineKey; direction: SortDirection }>({ key: "hostname", direction: "asc" });
  const [filters, setFilters] = useState<Record<BaselineKey, string>>(() => 
    columnsConfig.reduce((acc, col) => ({ ...acc, [col.key]: "" }), {} as Record<BaselineKey, string>)
  );

  const handleDelete = (id: string) => {
    if (window.confirm("Sei sicuro di voler eliminare questo record?")) {
      deleteMutation.mutate(id);
    }
  };

  // --- Filtering Logic ---
  const filteredData = useMemo(() => {
    if (!data) return [];

    return data.filter(item => {
      return columnsConfig.every(col => {
        const filterValue = filters[col.key].toLowerCase().trim();
        if (!filterValue) return true;
        
        const itemValue = String(item[col.key] || "").toLowerCase();
        return itemValue.includes(filterValue);
      });
    });
  }, [data, filters]);

  // --- Sorting Logic ---
  const sortedData = useMemo(() => {
    if (!filteredData) return [];
    
    const { key, direction } = sorting;
    if (!key || !direction) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = String(a[key] || "").toLowerCase();
      const bValue = String(b[key] || "").toLowerCase();

      if (aValue < bValue) return direction === "asc" ? -1 : 1;
      if (aValue > bValue) return direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sorting]);

  // Notifica il genitore ogni volta che i dati visualizzati cambiano
  useEffect(() => {
    onDataViewChange(sortedData);
  }, [sortedData, onDataViewChange]);


  // --- Selection Handlers ---
  const handleSelectAll = (checked: boolean) => {
    const newSelection = new Set<string>();
    if (checked) {
        // Seleziona solo gli ID dei dati attualmente visualizzati (filtrati/ordinati)
        sortedData.forEach(item => newSelection.add(item.id));
    }
    onSelectChange(newSelection);
  };

  const handleSelectItem = (id: string, checked: boolean) => {
    const newSelection = new Set(selectedIds);
    if (checked) {
        newSelection.add(id);
    } else {
        newSelection.delete(id);
    }
    onSelectChange(newSelection);
  };

  // Calcola lo stato di selezione basato solo sui dati VISUALIZZATI
  const visibleIds = new Set(sortedData.map(d => d.id));
  const selectedVisibleCount = sortedData.filter(item => selectedIds.has(item.id)).length;
  
  const isAllSelected = sortedData.length > 0 && selectedVisibleCount === sortedData.length;
  const isIndeterminate = selectedVisibleCount > 0 && selectedVisibleCount < sortedData.length;


  // --- Handlers ---

  const handleSort = (key: BaselineKey) => {
    setSorting(prev => {
      let newDirection: SortDirection = "asc";
      if (prev.key === key) {
        if (prev.direction === "asc") newDirection = "desc";
        else if (prev.direction === "desc") newDirection = null; // Cicla tra asc, desc, nessuno
        else newDirection = "asc";
      }
      return { key, direction: newDirection };
    });
  };

  const handleFilterChange = (key: BaselineKey, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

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
          {/* Row 1: Column Headers (Sortable) */}
          <TableRow>
            {/* Selection Header */}
            <TableHead className="w-12 p-2">
                <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleSelectAll}
                    aria-label="Select all"
                    className={cn(isIndeterminate && "data-[state=checked]:bg-indigo-600")}
                />
            </TableHead>
            {columnsConfig.map((col) => (
              <TableHead key={col.key} className="font-bold text-indigo-800 dark:text-indigo-200 whitespace-nowrap p-2">
                <Button
                  variant="ghost"
                  onClick={() => handleSort(col.key)}
                  className="p-0 h-auto hover:bg-transparent text-left font-bold text-indigo-800 dark:text-indigo-200"
                >
                  {col.label}
                  <ArrowUpDown className={cn("ml-2 h-4 w-4 transition-opacity", 
                    sorting.key === col.key ? "opacity-100" : "opacity-40"
                  )} />
                </Button>
              </TableHead>
            ))}
            {/* Actions Column Header (Non-sortable) */}
            <TableHead className="font-bold text-indigo-800 dark:text-indigo-200 whitespace-nowrap p-2">
              Actions
            </TableHead>
          </TableRow>
          
          {/* Row 2: Filter Inputs */}
          <TableRow className="hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border-b-2 border-indigo-200 dark:border-indigo-800">
            {/* Empty cell for Selection column */}
            <TableHead className="p-2"></TableHead>
            {columnsConfig.map((col) => (
              <TableHead key={`filter-${col.key}`} className="p-2">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={`Cerca ${col.label}...`}
                    value={filters[col.key]}
                    onChange={(e) => handleFilterChange(col.key, e.target.value)}
                    className="h-8 pl-8 text-xs rounded-md bg-white dark:bg-gray-800 border-indigo-300 dark:border-indigo-700 focus:ring-indigo-500"
                  />
                </div>
              </TableHead>
            ))}
            {/* Empty cell for Actions column */}
            <TableHead className="p-2"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedData.map((item) => {
            const isSelected = selectedIds.has(item.id);
            return (
              <TableRow 
                key={item.id} 
                className={cn(
                    "hover:bg-indigo-50/50 dark:hover:bg-gray-800 transition-colors",
                    isSelected && "bg-indigo-50 dark:bg-indigo-900/30"
                )}
              >
                {/* Selection Cell */}
                <TableCell className="w-12 p-2">
                    <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => handleSelectItem(item.id, !!checked)}
                    />
                </TableCell>
                <TableCell className="font-medium whitespace-nowrap">{item.company}</TableCell>
                <TableCell className="whitespace-nowrap">{item.hostname}</TableCell>
                <TableCell className="whitespace-nowrap">{item.service}</TableCell>
                <TableCell className="whitespace-nowrap">{item.ip_address}</TableCell>
                <TableCell className="whitespace-nowrap">{item.operating_system}</TableCell>
                <TableCell className="whitespace-nowrap">{item.site}</TableCell>
                <TableCell className="whitespace-nowrap">{item.env}</TableCell>
                <TableCell className="whitespace-nowrap">{item.patch_owner}</TableCell>
                <TableCell className="whitespace-nowrap">{item.patch_policy}</TableCell>
                <TableCell className="whitespace-nowrap">{item.patch_frequency}</TableCell>
                <TableCell className="whitespace-nowrap">{item.patch_day}</TableCell>
                <TableCell className="whitespace-nowrap">{item.patch_timeframe}</TableCell>
                <TableCell className="whitespace-nowrap">{item.asset_id}</TableCell>
                <TableCell className="flex space-x-2 whitespace-nowrap">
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
            );
          })}
          {sortedData.length === 0 && !isLoading && (
             <TableRow>
                <TableCell colSpan={columnsConfig.length + 2} className="h-24 text-center text-muted-foreground">
                  Nessun risultato trovato per i filtri correnti.
                </TableCell>
             </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default BaselineTable;