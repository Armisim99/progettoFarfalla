import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import BaselineTable from "@/components/BaselineTable";
import BaselineForm from "@/components/BaselineForm";
import { useBaselines } from "@/api/baseline";
import { Baseline } from "@/types/baseline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MadeWithDyad } from "@/components/made-with-dyad";

const Index: React.FC = () => {
  const { data: baselines, isLoading } = useBaselines();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBaseline, setEditingBaseline] = useState<Baseline | undefined>(undefined);

  const handleOpenDialog = (baseline?: Baseline) => {
    setEditingBaseline(baseline);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingBaseline(undefined);
  };

  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-8 min-h-screen bg-background">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-indigo-700 dark:text-indigo-300 text-center sm:text-left">
          Gestione Baseline Patching
        </h1>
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
          />
        </CardContent>
      </Card>
      <MadeWithDyad />
    </div>
  );
};

export default Index;