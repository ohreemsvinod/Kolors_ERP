export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      bom_components: {
        Row: {
          bom_id: string
          id: string
          item_id: string | null
          quantity: number
          wastage_pct: number
        }
        Insert: {
          bom_id: string
          id?: string
          item_id?: string | null
          quantity?: number
          wastage_pct?: number
        }
        Update: {
          bom_id?: string
          id?: string
          item_id?: string | null
          quantity?: number
          wastage_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "bom_components_bom_id_fkey"
            columns: ["bom_id"]
            isOneToOne: false
            referencedRelation: "boms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bom_components_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
        ]
      }
      boms: {
        Row: {
          code: string
          created_at: string
          id: string
          item_id: string | null
          notes: string | null
          output_quantity: number
          status: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          item_id?: string | null
          notes?: string | null
          output_quantity?: number
          status?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          item_id?: string | null
          notes?: string | null
          output_quantity?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "boms_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          city: string | null
          code: string
          contact_person: string | null
          created_at: string
          credit_limit: number
          email: string | null
          gstin: string | null
          id: string
          is_active: boolean
          name: string
          outstanding: number
          phone: string | null
          state: string | null
        }
        Insert: {
          city?: string | null
          code: string
          contact_person?: string | null
          created_at?: string
          credit_limit?: number
          email?: string | null
          gstin?: string | null
          id?: string
          is_active?: boolean
          name: string
          outstanding?: number
          phone?: string | null
          state?: string | null
        }
        Update: {
          city?: string | null
          code?: string
          contact_person?: string | null
          created_at?: string
          credit_limit?: number
          email?: string | null
          gstin?: string | null
          id?: string
          is_active?: boolean
          name?: string
          outstanding?: number
          phone?: string | null
          state?: string | null
        }
        Relationships: []
      }
      dispatches: {
        Row: {
          created_at: string
          dispatch_date: string
          dispatch_number: string
          id: string
          lr_number: string | null
          remarks: string | null
          sales_order_id: string | null
          status: string
          transporter: string | null
          vehicle_number: string | null
        }
        Insert: {
          created_at?: string
          dispatch_date?: string
          dispatch_number: string
          id?: string
          lr_number?: string | null
          remarks?: string | null
          sales_order_id?: string | null
          status?: string
          transporter?: string | null
          vehicle_number?: string | null
        }
        Update: {
          created_at?: string
          dispatch_date?: string
          dispatch_number?: string
          id?: string
          lr_number?: string | null
          remarks?: string | null
          sales_order_id?: string | null
          status?: string
          transporter?: string | null
          vehicle_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dispatches_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          created_at: string
          date_of_joining: string | null
          department: string | null
          designation: string | null
          email: string | null
          emp_code: string
          full_name: string
          id: string
          monthly_salary: number
          phone: string | null
          status: string
        }
        Insert: {
          created_at?: string
          date_of_joining?: string | null
          department?: string | null
          designation?: string | null
          email?: string | null
          emp_code: string
          full_name: string
          id?: string
          monthly_salary?: number
          phone?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          date_of_joining?: string | null
          department?: string | null
          designation?: string | null
          email?: string | null
          emp_code?: string
          full_name?: string
          id?: string
          monthly_salary?: number
          phone?: string | null
          status?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          expense_date: string
          id: string
          paid_to: string | null
          status: string
        }
        Insert: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          expense_date?: string
          id?: string
          paid_to?: string | null
          status?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          expense_date?: string
          id?: string
          paid_to?: string | null
          status?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount: number
          created_at: string
          customer_id: string | null
          due_date: string | null
          id: string
          invoice_date: string
          invoice_number: string
          paid_amount: number
          sales_order_id: string | null
          status: string
          tax_amount: number
          total_amount: number
        }
        Insert: {
          amount?: number
          created_at?: string
          customer_id?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          paid_amount?: number
          sales_order_id?: string | null
          status?: string
          tax_amount?: number
          total_amount?: number
        }
        Update: {
          amount?: number
          created_at?: string
          customer_id?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          paid_amount?: number
          sales_order_id?: string | null
          status?: string
          tax_amount?: number
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      items: {
        Row: {
          category: string
          code: string
          created_at: string
          current_stock: number
          hsn_code: string | null
          id: string
          is_active: boolean
          name: string
          rate: number
          reorder_level: number
          uom: string
        }
        Insert: {
          category?: string
          code: string
          created_at?: string
          current_stock?: number
          hsn_code?: string | null
          id?: string
          is_active?: boolean
          name: string
          rate?: number
          reorder_level?: number
          uom?: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          current_stock?: number
          hsn_code?: string | null
          id?: string
          is_active?: boolean
          name?: string
          rate?: number
          reorder_level?: number
          uom?: string
        }
        Relationships: []
      }
      leave_requests: {
        Row: {
          created_at: string
          days: number
          employee_id: string
          from_date: string
          id: string
          leave_type: string
          reason: string | null
          status: string
          to_date: string
        }
        Insert: {
          created_at?: string
          days?: number
          employee_id: string
          from_date: string
          id?: string
          leave_type?: string
          reason?: string | null
          status?: string
          to_date: string
        }
        Update: {
          created_at?: string
          days?: number
          employee_id?: string
          from_date?: string
          id?: string
          leave_type?: string
          reason?: string | null
          status?: string
          to_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          direction: string
          id: string
          invoice_id: string | null
          mode: string
          notes: string | null
          party_name: string
          payment_date: string
          payment_number: string
        }
        Insert: {
          amount?: number
          created_at?: string
          direction?: string
          id?: string
          invoice_id?: string | null
          mode?: string
          notes?: string | null
          party_name: string
          payment_date?: string
          payment_number: string
        }
        Update: {
          amount?: number
          created_at?: string
          direction?: string
          id?: string
          invoice_id?: string | null
          mode?: string
          notes?: string | null
          party_name?: string
          payment_date?: string
          payment_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          department: string | null
          designation: string | null
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
        }
        Insert: {
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          full_name?: string
          id: string
          is_active?: boolean
          phone?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
        }
        Relationships: []
      }
      purchase_order_items: {
        Row: {
          amount: number
          id: string
          item_id: string | null
          purchase_order_id: string
          quantity: number
          rate: number
        }
        Insert: {
          amount?: number
          id?: string
          item_id?: string | null
          purchase_order_id: string
          quantity?: number
          rate?: number
        }
        Update: {
          amount?: number
          id?: string
          item_id?: string | null
          purchase_order_id?: string
          quantity?: number
          rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string
          created_by: string | null
          expected_date: string | null
          id: string
          notes: string | null
          order_date: string
          po_number: string
          status: string
          supplier_id: string | null
          total_amount: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_date?: string
          po_number: string
          status?: string
          supplier_id?: string | null
          total_amount?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_date?: string
          po_number?: string
          status?: string
          supplier_id?: string | null
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      quality_inspections: {
        Row: {
          accepted_qty: number
          id: string
          inspected_on: string
          inspected_qty: number
          inspection_number: string
          inspection_type: string
          item_id: string | null
          rejected_qty: number
          remarks: string | null
          status: string
          work_order_id: string | null
        }
        Insert: {
          accepted_qty?: number
          id?: string
          inspected_on?: string
          inspected_qty?: number
          inspection_number: string
          inspection_type?: string
          item_id?: string | null
          rejected_qty?: number
          remarks?: string | null
          status?: string
          work_order_id?: string | null
        }
        Update: {
          accepted_qty?: number
          id?: string
          inspected_on?: string
          inspected_qty?: number
          inspection_number?: string
          inspection_type?: string
          item_id?: string | null
          rejected_qty?: number
          remarks?: string | null
          status?: string
          work_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quality_inspections_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quality_inspections_work_order_id_fkey"
            columns: ["work_order_id"]
            isOneToOne: false
            referencedRelation: "work_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_order_items: {
        Row: {
          amount: number
          id: string
          item_id: string | null
          quantity: number
          rate: number
          sales_order_id: string
        }
        Insert: {
          amount?: number
          id?: string
          item_id?: string | null
          quantity?: number
          rate?: number
          sales_order_id: string
        }
        Update: {
          amount?: number
          id?: string
          item_id?: string | null
          quantity?: number
          rate?: number
          sales_order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_order_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_items_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_orders: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string | null
          delivery_date: string | null
          id: string
          notes: string | null
          order_date: string
          so_number: string
          status: string
          total_amount: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          delivery_date?: string | null
          id?: string
          notes?: string | null
          order_date?: string
          so_number: string
          status?: string
          total_amount?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          delivery_date?: string | null
          id?: string
          notes?: string | null
          order_date?: string
          so_number?: string
          status?: string
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "sales_orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_by: string | null
          id: string
          item_id: string
          moved_at: string
          movement_type: string
          notes: string | null
          quantity: number
          reference: string | null
        }
        Insert: {
          created_by?: string | null
          id?: string
          item_id: string
          moved_at?: string
          movement_type?: string
          notes?: string | null
          quantity?: number
          reference?: string | null
        }
        Update: {
          created_by?: string | null
          id?: string
          item_id?: string
          moved_at?: string
          movement_type?: string
          notes?: string | null
          quantity?: number
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
        ]
      }
      store_addresses: {
        Row: {
          address_line: string
          city: string
          created_at: string
          full_name: string
          id: string
          is_default: boolean
          label: string
          phone: string
          pincode: string
          state: string
          updated_at: string
          user_id: string
        }
        Insert: {
          address_line: string
          city: string
          created_at?: string
          full_name: string
          id?: string
          is_default?: boolean
          label?: string
          phone: string
          pincode: string
          state: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address_line?: string
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          is_default?: boolean
          label?: string
          phone?: string
          pincode?: string
          state?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      store_order_items: {
        Row: {
          amount: number
          created_at: string
          id: string
          item_id: string | null
          quantity: number
          rate: number
          store_order_id: string
          store_product_id: string | null
          title: string
        }
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          item_id?: string | null
          quantity?: number
          rate?: number
          store_order_id: string
          store_product_id?: string | null
          title: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          item_id?: string | null
          quantity?: number
          rate?: number
          store_order_id?: string
          store_product_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_order_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_order_items_store_order_id_fkey"
            columns: ["store_order_id"]
            isOneToOne: false
            referencedRelation: "store_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_order_items_store_product_id_fkey"
            columns: ["store_product_id"]
            isOneToOne: false
            referencedRelation: "store_products"
            referencedColumns: ["id"]
          },
        ]
      }
      store_orders: {
        Row: {
          address_line: string
          city: string
          created_at: string
          customer_name: string
          email: string | null
          id: string
          notes: string | null
          order_number: string
          payment_method: string
          payment_reference: string | null
          payment_status: string
          phone: string
          pincode: string
          sales_order_id: string | null
          shipping: number
          state: string
          status: string
          subtotal: number
          total: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address_line: string
          city: string
          created_at?: string
          customer_name: string
          email?: string | null
          id?: string
          notes?: string | null
          order_number: string
          payment_method?: string
          payment_reference?: string | null
          payment_status?: string
          phone: string
          pincode: string
          sales_order_id?: string | null
          shipping?: number
          state: string
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address_line?: string
          city?: string
          created_at?: string
          customer_name?: string
          email?: string | null
          id?: string
          notes?: string | null
          order_number?: string
          payment_method?: string
          payment_reference?: string | null
          payment_status?: string
          phone?: string
          pincode?: string
          sales_order_id?: string | null
          shipping?: number
          state?: string
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "store_orders_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      store_products: {
        Row: {
          accent: string
          badge: string | null
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_featured: boolean
          item_id: string | null
          mrp: number
          price: number
          rating: number
          slug: string
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          accent?: string
          badge?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          item_id?: string | null
          mrp?: number
          price?: number
          rating?: number
          slug: string
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          accent?: string
          badge?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          item_id?: string | null
          mrp?: number
          price?: number
          rating?: number
          slug?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_products_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          city: string | null
          code: string
          contact_person: string | null
          created_at: string
          email: string | null
          gstin: string | null
          id: string
          is_active: boolean
          name: string
          payment_terms: string | null
          phone: string | null
          state: string | null
        }
        Insert: {
          city?: string | null
          code: string
          contact_person?: string | null
          created_at?: string
          email?: string | null
          gstin?: string | null
          id?: string
          is_active?: boolean
          name: string
          payment_terms?: string | null
          phone?: string | null
          state?: string | null
        }
        Update: {
          city?: string | null
          code?: string
          contact_person?: string | null
          created_at?: string
          email?: string | null
          gstin?: string | null
          id?: string
          is_active?: boolean
          name?: string
          payment_terms?: string | null
          phone?: string | null
          state?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      work_orders: {
        Row: {
          bom_id: string | null
          created_at: string
          end_date: string | null
          id: string
          item_id: string | null
          planned_quantity: number
          priority: string
          produced_quantity: number
          start_date: string | null
          status: string
          wo_number: string
        }
        Insert: {
          bom_id?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          item_id?: string | null
          planned_quantity?: number
          priority?: string
          produced_quantity?: number
          start_date?: string | null
          status?: string
          wo_number: string
        }
        Update: {
          bom_id?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          item_id?: string | null
          planned_quantity?: number
          priority?: string
          produced_quantity?: number
          start_date?: string | null
          status?: string
          wo_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_orders_bom_id_fkey"
            columns: ["bom_id"]
            isOneToOne: false
            referencedRelation: "boms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "admin"
        | "manager"
        | "sales"
        | "purchase"
        | "production"
        | "quality"
        | "store"
        | "hr"
        | "finance"
        | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "manager",
        "sales",
        "purchase",
        "production",
        "quality",
        "store",
        "hr",
        "finance",
        "viewer",
      ],
    },
  },
} as const
