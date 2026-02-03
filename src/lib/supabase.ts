import { createClient } from "@supabase/supabase-js";

// Ensure these environment variables are set after Supabase integration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase environment variables are not set.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Define the database schema types for better type safety
export type Database = {
  public: {
    Tables: {
      baseline: {
        Row: Baseline;
        Insert: Omit<Baseline, 'id'>;
        Update: Partial<Omit<Baseline, 'id'>>;
      };
    };
  };
};