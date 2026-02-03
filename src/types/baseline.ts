export interface Baseline {
  id: string;
  company: string;
  hostname: string;
  service: string;
  ip_address: string;
  operating_system: string;
  site: string;
  env: string;
  patch_owner: string;
  patch_policy: string;
  patch_frequency: string;
  patch_day: string;
  patch_timeframe: string;
  asset_id: string;
  created_at: string;
}

export type BaselineInsert = Omit<Baseline, 'id' | 'created_at'>;

// Define the database schema types for better type safety
export type Database = {
  public: {
    Tables: {
      baseline: {
        Row: Baseline;
        Insert: BaselineInsert;
        Update: Partial<BaselineInsert>;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};