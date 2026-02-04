import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Baseline, BaselineInsert } from "@/types/baseline";
import { showSuccess, showError } from "@/utils/toast";

const TABLE_NAME = "baseline";

// --- Fetch Operations ---

export const useBaselines = () => {
  return useQuery<Baseline[], Error>({
    queryKey: [TABLE_NAME],
    queryFn: async () => {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select("*")
        .order("hostname", { ascending: true });

      if (error) throw new Error(error.message);
      return data as Baseline[];
    },
  });
};

// --- Mutation Operations ---

export const useAddBaseline = () => {
  const queryClient = useQueryClient();
  return useMutation<Baseline, Error, BaselineInsert>({
    mutationFn: async (newBaseline) => {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .insert(newBaseline)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data as Baseline;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TABLE_NAME] });
      showSuccess("Baseline aggiunto con successo!");
    },
    onError: (error) => {
      showError(`Errore nell'aggiunta del baseline: ${error.message}`);
    },
  });
};

export const useBulkAddBaselines = () => {
  const queryClient = useQueryClient();
  return useMutation<Baseline[], Error, BaselineInsert[]>({
    mutationFn: async (newBaselines) => {
      if (newBaselines.length === 0) {
        throw new Error("Nessun dato da inserire.");
      }
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .insert(newBaselines)
        .select();

      if (error) throw new Error(error.message);
      return data as Baseline[];
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [TABLE_NAME] });
      showSuccess(`${data.length} baseline inseriti con successo!`);
    },
    onError: (error) => {
      showError(`Errore nell'inserimento massivo dei baseline: ${error.message}`);
    },
  });
};

export const useUpdateBaseline = () => {
  const queryClient = useQueryClient();
  return useMutation<Baseline, Error, Baseline>({
    mutationFn: async (updatedBaseline) => {
      const { id, ...updates } = updatedBaseline;
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data as Baseline;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TABLE_NAME] });
      showSuccess("Baseline aggiornato con successo!");
    },
    onError: (error) => {
      showError(`Errore nell'aggiornamento del baseline: ${error.message}`);
    },
  });
};

export const useDeleteBaseline = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq("id", id);

      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TABLE_NAME] });
      showSuccess("Baseline eliminato con successo!");
    },
    onError: (error) => {
      showError(`Errore nell'eliminazione del baseline: ${error.message}`);
    },
  });
};

export const useBulkDeleteBaselines = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string[]>({
    mutationFn: async (ids) => {
      if (ids.length === 0) {
        throw new Error("Nessun record selezionato per l'eliminazione.");
      }
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .in("id", ids);

      if (error) throw new Error(error.message);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [TABLE_NAME] });
      showSuccess(`${variables.length} baseline eliminati con successo!`);
    },
    onError: (error) => {
      showError(`Errore nell'eliminazione massiva dei baseline: ${error.message}`);
    },
  });
};