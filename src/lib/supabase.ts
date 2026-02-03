import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/baseline"; // Import Database type from baseline.ts

// Ensure these environment variables are set after Supabase integration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Throwing an error here prevents the app from crashing later if the client is used without keys
  throw new Error("Supabase environment variables VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set.");
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Define the database schema types for better type safety
// NOTE: The Database type definition has been moved to src/types/baseline.ts for better organization.