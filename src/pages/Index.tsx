import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle, Download, Upload, Trash2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BaselineTable from "@/components/BaselineTable";
import BaselineForm from "@/components/BaselineForm";
import CsvImportDialog from "@/components/CsvImportDialog";
import { useBaselines, useBulkDeleteBaselines } from "@/api/baseline";
import { Baseline } from "@/types/baseline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { convertToCsv, downloadCsv, Separator } from "@/utils/csv";
import { Label } from "@/components/ui/label";

const Index: React.FC = () => {
  const { data: baselines, isLoading } = useBaselines();
  const bulkDeleteMutation = useBulkDeleteBaselines();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBaseline, setEditingBaseline] = useState<Baseline | undefined>(undefined);
  const [selectedBaselineIds, setSelectedBaselineIds] = useState<Set<string>>(new Set());
  const [exportSeparator, setExportSeparator] = useState<Separator>(',');

  const handleOpenDialog = (baseline?: Baseline) => {
    setEditingBaseline(baseline);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingBaseline(undefined);
  };

  const handleSelectChange = (newSelection: Set<string>) => {
    setSelectedBaselineIds(newSelection);
  };

  const handleBulkDelete = () => {
    if (selectedBaselineIds.size === 0) return;
    
    const idsToDelete = Array.from(selectedBaselineIds);

    if (window.confirm(`Sei sicuro di voler eliminare ${idsToDelete.length} record selezionati? Questa azione è irreversibile.`)) {
        bulkDeleteMutation.mutate(idsToDelete, {
            onSuccess: () => {
                setSelectedBaselineIds(new Set()); // Clear selection on success
            }
        });
    }
  };

  // Definisce le colonne per l'esportazione CSV (escludendo id e created_at)
  const exportColumns: (keyof Omit<Baseline, 'id' | 'created_at'>)[] = [
    "company", "hostname", "service", "ip_address", "operating_system", 
    "site", "env", "patch_owner", "patch_policy", "patch_frequency", 
    "patch_day", "patch_timeframe", "asset_id"
  ];

  const handleExport = () => {
    if (!baselines || baselines.length === 0) {
      alert("Nessun dato da esportare.");
      return;
    }
    
    // Pass the selected separator to convertToCsv
    const csvString = convertToCsv(baselines, exportColumns, exportSeparator);
    downloadCsv(csvString, `baseline_export_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const isBulkDeletePending = bulkDeleteMutation.isPending;
  const isAnySelected = selectedBaselineIds.size > 0;

  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-8 min-h-screen bg-background">
      <header className="flex flex-col justify-between items-start mb-6 gap-4">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-indigo-700 dark:text-indigo-300 text-center sm:text-left">
          Gestione Baseline Patching
        </h1>
        <div className="flex flex-wrap gap-3 w-full justify-end">
          
          {/* Bulk Delete Button */}
          {isAnySelected && (
            <Button
              variant="destructive"
              onClick={handleBulkDelete}
              disabled={isBulkDeletePending}
              className="w-full sm:w-auto rounded-xl shadow-lg transition-transform duration-200 ease-in-out transform hover:scale-[1.02] px-6 py-3"
            >
              {isBulkDeletePending ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-5 w-5" />
              )}
              Elimina Selezionati ({selectedBaselineIds.size})
            </Button>
          )}

          {/* Import Button */}
          <CsvImportDialog>
            <Button
              variant="outline"
              className="w-full sm:w-auto border-green-500 text-green-600 hover:bg-green-50 rounded-xl shadow-md transition-transform duration-200 ease-in-out transform hover:scale-[1.02] px-6 py-3"
            >
              <Upload className="mr-2 h-5 w-5" /> Importa CSV
            </Button>
          </CsvImportDialog>

          {/* Export Controls */}
          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center w-full sm:w-auto">
            <div className="w-full sm:w-[150px]">
                <Label htmlFor="export-separator" className="sr-only">Separatore</Label>
                <Select 
                  value={exportSeparator} 
                  onValueChange={(value: Separator) => setExportSeparator(value)}
                >
                  <SelectTrigger id="export-separator" className="h-11 rounded-xl border-indigo-300 dark:border-indigo-700">
                    <SelectValue placeholder="Separatore" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=",">Virgola (,)</SelectItem>
                    <SelectItem value=";">Punto e Virgola (;)</SelectItem>
                  </SelectContent>
                </Select>
            </div>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isLoading || !baselines || baselines.length === 0}
              className="w-full sm:w-auto border-indigo-500 text-indigo-600 hover:bg-indigo-50 rounded-xl shadow-md transition-transform duration-200 ease-in-out transform hover:scale-[1.02] px-6 py-3"
            >
              <Download className="mr-2 h-5 w-5" /> Esporta
            </Button>
          </div>

          {/* Add Baseline Button (Existing) */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg transition-transform duration-200 ease-in-out transform hover:scale-[1.02] px-6 py-3"
                onClick={() => handleOpenDialog()}
              >
                <PlusCircle className="mr-2 h-5 w-5" /> Aggiungi Baseline
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[95vw] md:max-w-[800px] p-6 rounded-xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-indigo-600">
                  {editingBaseline ? "Modifica Baseline" : "Nuovo Baseline"}
                </DialogTitle>
              </DialogHeader>
              <BaselineForm
                initialData={editingBaseline}
                onClose={handleCloseDialog}
              />
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <Card className="border-2 border-indigo-100 shadow-2xl rounded-xl">
        <CardHeader className="bg-indigo-50 dark:bg-gray-900 rounded-t-xl">
          <CardTitle className="text-xl font-semibold text-indigo-800 dark:text-indigo-200">
            Elenco Asset
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <BaselineTable
            data={baselines || []}
            isLoading={isLoading}
            onEdit={handleOpenDialog}
            selectedIds={selectedBaselineIds}
            onSelectChange={handleSelectChange}
          />
        </CardContent>
      </Card>
      <MadeWithDyad />
    </div>
  );
};

export default Index;