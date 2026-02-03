import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Baseline, BaselineInsert } from "@/types/baseline";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAddBaseline, useUpdateBaseline } from "@/api/baseline";
import { DialogFooter } from "@/components/ui/dialog";

const BaselineSchema = z.object({
  company: z.string().min(1, "Campo obbligatorio"),
  hostname: z.string().min(1, "Campo obbligatorio"),
  service: z.string().min(1, "Campo obbligatorio"),
  ip_address: z.string().ip({ message: "Indirizzo IP non valido" }),
  operating_system: z.string().min(1, "Campo obbligatorio"),
  site: z.string().min(1, "Campo obbligatorio"),
  env: z.string().min(1, "Campo obbligatorio"),
  patch_owner: z.string().min(1, "Campo obbligatorio"),
  patch_policy: z.string().min(1, "Campo obbligatorio"),
  patch_frequency: z.string().min(1, "Campo obbligatorio"),
  patch_day: z.string().min(1, "Campo obbligatorio"),
  patch_timeframe: z.string().min(1, "Campo obbligatorio"),
  asset_id: z.string().min(1, "Campo obbligatorio"),
});

type BaselineFormData = z.infer<typeof BaselineSchema>;

interface BaselineFormProps {
  initialData?: Baseline;
  onClose: () => void;
}

const BaselineForm: React.FC<BaselineFormProps> = ({ initialData, onClose }) => {
  const isEdit = !!initialData;
  const addMutation = useAddBaseline();
  const updateMutation = useUpdateBaseline();

  const form = useForm<BaselineFormData>({
    resolver: zodResolver(BaselineSchema),
    defaultValues: {
      company: "",
      hostname: "",
      service: "",
      ip_address: "",
      operating_system: "",
      site: "",
      env: "",
      patch_owner: "",
      patch_policy: "",
      patch_frequency: "",
      patch_day: "",
      patch_timeframe: "",
      asset_id: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  const onSubmit = (data: BaselineFormData) => {
    if (isEdit) {
      updateMutation.mutate(
        { ...initialData, ...data } as Baseline,
        {
          onSuccess: onClose,
        }
      );
    } else {
      addMutation.mutate(data as BaselineInsert, {
        onSuccess: () => {
          form.reset();
          onClose();
        },
      });
    }
  };

  const isPending = addMutation.isPending || updateMutation.isPending;

  const fields: Array<{ name: keyof BaselineFormData; label: string }> = [
    { name: "company", label: "Company" },
    { name: "hostname", label: "Hostname" },
    { name: "service", label: "Service" },
    { name: "ip_address", label: "IP Address" },
    { name: "operating_system", label: "Operating System" },
    { name: "site", label: "Sito" },
    { name: "env", label: "Env" },
    { name: "patch_owner", label: "Patch Owner" },
    { name: "patch_policy", label: "Patch Policy" },
    { name: "patch_frequency", label: "Patch Frequency" },
    { name: "patch_day", label: "Patch Day" },
    { name: "patch_timeframe", label: "Patch TimeFrame" },
    { name: "asset_id", label: "Asset ID" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Modificato per essere 1 colonna su mobile e 2 su desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
          {fields.map((field) => (
            <FormField
              key={field.name}
              control={form.control}
              name={field.name}
              render={({ field: formField }) => (
                <FormItem>
                  <FormLabel>{field.label}</FormLabel>
                  <FormControl>
                    <Input {...formField} className="rounded-lg" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>
        <DialogFooter className="pt-4">
          <Button 
            type="submit" 
            disabled={isPending}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
          >
            {isEdit ? (isPending ? "Salvataggio..." : "Salva Modifiche") : (isPending ? "Aggiunta..." : "Aggiungi Baseline")}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

export default BaselineForm;