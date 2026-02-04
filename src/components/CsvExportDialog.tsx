import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Baseline } from "@/types/baseline";
import { convertToCsv, downloadCsv, Separator } from "@/utils/csv";

interface CsvExportDialogProps {
  children: React.ReactNode;
  baselines: Baseline[] | undefined;
  isLoading: boolean;
}

// Definisce le colonne per l'esportazione CSV (escludendo id e created_at)
const exportColumns: (keyof Omit<Baseline, 'id' | 'created_at'>)[] = [
  "company", "hostname", "service", "ip_address", "operating_system", 
  "site", "env", "patch_owner", "patch_policy", "patch_frequency", 
  "patch_day", "patch_timeframe", "asset_id"
];

const CsvExportDialog: React.FC<CsvExportDialogProps> = ({ children, baselines, isLoading }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [exportSeparator, setExportSeparator] = useState<Separator>(',');
  const [isExporting, setIsExporting] = useState(false); // Local state for export loading

  const handleExport = () => {
    if (!baselines || baselines.length === 0) {
      alert("Nessun dato da esportare.");
      return;
    }
    
    setIsExporting(true);
    
    try {
        const csvString = convertToCsv(baselines, exportColumns, exportSeparator);
        downloadCsv(csvString, `baseline_export_${new Date().toISOString().split('T')[0]}.csv`);
        setIsOpen(false);
    } catch (error) {
        console.error("Export failed:", error);
        alert("Errore durante l'esportazione del file CSV.");
    } finally {
        setIsExporting(false);
    }
  };

  const totalRecords = baselines?.length || 0;
  const canExport = totalRecords > 0 && !isLoading && !isExporting;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-indigo-600">
            Esporta Baseline in CSV
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <p className="text-sm text-muted-foreground">
            Seleziona il separatore desiderato per il file CSV. Verranno esportati {totalRecords} record.
          </p>
          
          <div className="space-y-2">
            <Label htmlFor="csv-separator">Separatore CSV</Label>
            <Select 
              value={exportSeparator} 
              onValueChange={(value: Separator) => setExportSeparator(value)}
            >
              <SelectTrigger id="csv-separator" className="w-full rounded-lg">
                <SelectValue placeholder="Seleziona separatore" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=",">Virgola (,)</SelectItem>
                <SelectItem value=";">Punto e Virgola (;)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button 
            onClick={handleExport} 
            disabled={!canExport}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
          >
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Preparazione...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Conferma Esportazione
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CsvExportDialog;