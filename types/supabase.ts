export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      tenant: {
        Row: {
          id: string
          created_at: string
          name: string
          slug: string
        }
        Insert: {
          id?: string
          created_at?: string
          name: string
          slug: string
        }
        Update: {
          id?: string
          created_at?: string
          name?: string
          slug?: string
        }
      }
      user_tenant: {
        Row: {
          id: string
          user_id: string
          tenant_id: string
          role: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tenant_id: string
          role?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tenant_id?: string
          role?: string
          created_at?: string
        }
      }
    }
  }
}
