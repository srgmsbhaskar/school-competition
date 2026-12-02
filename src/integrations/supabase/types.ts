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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          id: string
          key: string
          updated_at: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string | null
          value?: string | null
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string | null
          value?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: string | null
          id: string
          ip_address: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      class_sections: {
        Row: {
          academic_year: string
          class: number
          created_at: string
          id: string
          section: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          class: number
          created_at?: string
          id?: string
          section: string
        }
        Update: {
          academic_year?: string
          class?: number
          created_at?: string
          id?: string
          section?: string
        }
        Relationships: []
      }
      competition_prizes: {
        Row: {
          awarded_by: string | null
          competition_id: string
          created_at: string
          id: string
          prize: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          awarded_by?: string | null
          competition_id: string
          created_at?: string
          id?: string
          prize: string
          student_id: string
          updated_at?: string
        }
        Update: {
          awarded_by?: string | null
          competition_id?: string
          created_at?: string
          id?: string
          prize?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "competition_prizes_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_prizes_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      competitions: {
        Row: {
          certificate_template_url: string | null
          competition_date: string
          created_at: string | null
          created_by: string | null
          department: Database["public"]["Enums"]["competition_department"]
          id: string
          is_completed: boolean | null
          is_frozen: boolean
          name: string
          overall_status: string | null
          updated_at: string | null
          venue: string
        }
        ComputedFields: never
        Insert: {
          certificate_template_url?: string | null
          competition_date: string
          created_at?: string | null
          created_by?: string | null
          department?: Database["public"]["Enums"]["competition_department"]
          id?: string
          is_completed?: boolean | null
          is_frozen?: boolean
          name: string
          overall_status?: string | null
          updated_at?: string | null
          venue: string
        }
        Update: {
          certificate_template_url?: string | null
          competition_date?: string
          created_at?: string | null
          created_by?: string | null
          department?: Database["public"]["Enums"]["competition_department"]
          id?: string
          is_completed?: boolean | null
          is_frozen?: boolean
          name?: string
          overall_status?: string | null
          updated_at?: string | null
          venue?: string
        }
        Relationships: []
      }
      department_assignments: {
        Row: {
          created_at: string | null
          department: Database["public"]["Enums"]["competition_department"]
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          department: Database["public"]["Enums"]["competition_department"]
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          department?: Database["public"]["Enums"]["competition_department"]
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      event_classes: {
        Row: {
          class: number
          created_at: string | null
          event_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          class: number
          created_at?: string | null
          event_id: string
          id?: string
        }
        Update: {
          class?: number
          created_at?: string | null
          event_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_classes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_prize_points: {
        Row: {
          created_at: string
          event_id: string
          id: string
          points: number
          prize: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          points?: number
          prize: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          points?: number
          prize?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_prize_points_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          category_id: string | null
          competition_id: string
          created_at: string | null
          event_type: Database["public"]["Enums"]["event_type"]
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          competition_id: string
          created_at?: string | null
          event_type?: Database["public"]["Enums"]["event_type"]
          id?: string
          name: string
        }
        Update: {
          category_id?: string | null
          competition_id?: string
          created_at?: string | null
          event_type?: Database["public"]["Enums"]["event_type"]
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string
          full_name: string
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          full_name: string
          id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      student_participations: {
        Row: {
          certificate_url: string | null
          competition_id: string
          created_at: string | null
          event_id: string
          group_number: number | null
          house: string | null
          id: string
          prize: Database["public"]["Enums"]["prize_type"] | null
          selected_by: string | null
          student_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          certificate_url?: string | null
          competition_id: string
          created_at?: string | null
          event_id: string
          group_number?: number | null
          house?: string | null
          id?: string
          prize?: Database["public"]["Enums"]["prize_type"] | null
          selected_by?: string | null
          student_id: string
          updated_at?: string | null
        }
        Update: {
          certificate_url?: string | null
          competition_id?: string
          created_at?: string | null
          event_id?: string
          group_number?: number | null
          house?: string | null
          id?: string
          prize?: Database["public"]["Enums"]["prize_type"] | null
          selected_by?: string | null
          student_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_participations_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_participations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_participations_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          academic_year: string
          admission_no: string
          class: number
          created_at: string | null
          dob: string
          id: string
          name: string
          s_no: number
          section: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          admission_no: string
          class: number
          created_at?: string | null
          dob: string
          id?: string
          name: string
          s_no: number
          section: string
          updated_at?: string | null
        }
        Update: {
          academic_year?: string
          admission_no?: string
          class?: number
          created_at?: string | null
          dob?: string
          id?: string
          name?: string
          s_no?: number
          section?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      teacher_assignments: {
        Row: {
          class: number
          competition_id: string
          created_at: string | null
          id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          class: number
          competition_id: string
          created_at?: string | null
          id?: string
          teacher_id: string
        }
        Update: {
          class?: number
          competition_id?: string
          created_at?: string | null
          id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignments_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage_certificate_path: { Args: { _name: string }; Returns: boolean }
      can_view_competition: {
        Args: { _competition_id: string }
        Returns: boolean
      }
      competition_academic_year: { Args: { _date: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin_or_coordinator: { Args: { _user_id: string }; Returns: boolean }
      is_competition_write_blocked: {
        Args: { _competition_id: string }
        Returns: boolean
      }
      is_department_incharge: {
        Args: {
          _department: Database["public"]["Enums"]["competition_department"]
          _user_id: string
        }
        Returns: boolean
      }
      is_year_frozen: { Args: { _year: string }; Returns: boolean }
      log_audit: {
        Args: { _action: string; _details?: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "coordinator" | "teacher" | "department_incharge"
      competition_department: "external" | "internal" | "sports" | "other"
      event_type: "solo" | "group"
      prize_type:
        | "participation"
        | "first"
        | "second"
        | "runner_up_1"
        | "runner_up_2"
        | "third"
        | "consolation"
        | "champion"
        | "other"
        | "fourth"
        | "fifth"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "coordinator", "teacher", "department_incharge"],
      competition_department: ["external", "internal", "sports", "other"],
      event_type: ["solo", "group"],
      prize_type: [
        "participation",
        "first",
        "second",
        "runner_up_1",
        "runner_up_2",
        "third",
        "consolation",
        "champion",
        "other",
        "fourth",
        "fifth",
      ],
    },
  },
} as const
