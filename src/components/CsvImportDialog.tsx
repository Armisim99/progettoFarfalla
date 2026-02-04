import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Loader2, FileInput } from "lucide-react";
import { Input } from "@/components/ui/input";
import { parseCsv, Separator } from "@/utils/csv";
import { useBulkAddBaselines } from "@/api/baseline";
import { showError } from "@/utils/toast";
import { BaselineInsert } from "@/types/baseline";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface CsvImportDialogProps {
  children: React.ReactNode;
}

const CsvImportDialog: React.FC<CsvImportDialogProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedDataCount, setParsedDataCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [importSeparator, setImportSeparator] = useState<Separator>(',');

  const bulkAddMutation = useBulkAddBaselines();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile);
      setError(null);
      setParsedDataCount(0);
    } else {
      setFile(null);
      setError("Seleziona un file CSV valido.");
    }
  };

  const handleImport = () => {
    if (!file) {
      setError("Nessun file selezionato.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csvString = e.target?.result as string;
        // Pass the selected separator to parseCsv
        const dataToInsert: BaselineInsert[] = parseCsv(csvString, importSeparator);
        
        if (dataToInsert.length === 0) {
            setError("Il file CSV è vuoto o non contiene dati validi.");
            return;
        }

        setParsedDataCount(dataToInsert.length);
        setError(null);

        bulkAddMutation.mutate(dataToInsert, {
          onSuccess: () => {
            setIsOpen(false);
            setFile(null);
            setParsedDataCount(0);
          },
          onError: (err) => {
            setError(err.message);
            showError("Importazione fallita. Controlla i dettagli nell'alert.");
          }
        });

      } catch (e) {
        const errorMessage = e instanceof Error ? e.message : "Errore sconosciuto durante il parsing del CSV.";
        setError(errorMessage);
        showError("Errore di parsing del CSV.");
      }
    };
    reader.readAsText(file);
  };

  const isPending = bulkAddMutation.isPending;
  const canImport = file && !isPending;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-indigo-600">
            Importa Baseline da CSV
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <p className="text-sm text-muted-foreground">
            Carica un file CSV. Assicurati che le colonne corrispondano a: company, hostname, service, ip_address, operating_system, site, env, patch_owner, patch_policy, patch_frequency, patch_day, patch_timeframe, asset_id.
          </p>
          
          <div className="space-y-2">
            <Label htmlFor="csv-separator">Separatore CSV</Label>
            <Select 
              value={importSeparator} 
              onValueChange={(value: Separator) => setImportSeparator(value)}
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

          {/* Nuovo layout per il selettore di file */}
          <div className="space-y-2">
            <Label htmlFor="csv-file" className="block">Seleziona File CSV</Label>
            <div className="relative">
              <Input 
                id="csv-file" 
                type="file" 
                accept=".csv" 
                onChange={handleFileChange} 
                className="absolute inset-0 opacity-0 cursor-pointer h-full"
              />
              <div className={cn(
                "flex items-center justify-between p-3 border-2 border-dashed rounded-lg transition-colors",
                "text-muted-foreground hover:bg-gray-50 dark:hover:bg-gray-800",
                file ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" : "border-gray-300 dark:border-gray-700"
              )}>
                <span className="truncate pr-4">
                  {file ? file.name : "Nessun file selezionato (.csv)"}
                </span>
                <FileInput className="h-5 w-5 flex-shrink-0" />
              </div>
            </div>
          </div>

          {file && (
            <Alert className="bg-indigo-50 border-indigo-200 text-indigo-800">
              <FileText className="h-4 w-4" />
              <AlertTitle>File Selezionato</AlertTitle>
              <AlertDescription>
                {file.name} ({Math.round(file.size / 1024)} KB). Pronto per l'importazione.
                {parsedDataCount > 0 && (
                    <span className="block mt-1 font-medium">{parsedDataCount} righe da inserire.</span>
                )}
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Errore di Importazione</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
        <div className="flex justify-end">
          <Button 
            onClick={handleImport} 
            disabled={!canImport}
            className="bg-green-600 hover:bg-green-700 text-white rounded-lg"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Importazione...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Avvia Importazione
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CsvImportDialog;