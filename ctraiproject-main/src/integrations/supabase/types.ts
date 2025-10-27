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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          created_at: string
          end_time: string
          faculty_id: string | null
          faculty_name: string | null
          id: string
          location: string | null
          purpose: string | null
          start_time: string
          status: string | null
          student_id: string | null
          student_name: string | null
          updated_at: string
        }
        Insert: {
          appointment_date: string
          created_at?: string
          end_time: string
          faculty_id?: string | null
          faculty_name?: string | null
          id?: string
          location?: string | null
          purpose?: string | null
          start_time: string
          status?: string | null
          student_id?: string | null
          student_name?: string | null
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          created_at?: string
          end_time?: string
          faculty_id?: string | null
          faculty_name?: string | null
          id?: string
          location?: string | null
          purpose?: string | null
          start_time?: string
          status?: string | null
          student_id?: string | null
          student_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          confidence_score: number | null
          created_at: string | null
          id: string
          intent: string | null
          message: string
          role: string
          ticket_id: string | null
          user_id: string | null
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          intent?: string | null
          message: string
          role: string
          ticket_id?: string | null
          user_id?: string | null
        }
        Update: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          intent?: string | null
          message?: string
          role?: string
          ticket_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      devices: {
        Row: {
          block: string | null
          created_at: string
          device_id: string
          device_name: string
          device_type: string
          floor: number | null
          id: string
          last_seen: string | null
          last_value: Json | null
          location: string | null
          status: string | null
          threshold_values: Json | null
        }
        Insert: {
          block?: string | null
          created_at?: string
          device_id: string
          device_name: string
          device_type: string
          floor?: number | null
          id?: string
          last_seen?: string | null
          last_value?: Json | null
          location?: string | null
          status?: string | null
          threshold_values?: Json | null
        }
        Update: {
          block?: string | null
          created_at?: string
          device_id?: string
          device_name?: string
          device_type?: string
          floor?: number | null
          id?: string
          last_seen?: string | null
          last_value?: Json | null
          location?: string | null
          status?: string | null
          threshold_values?: Json | null
        }
        Relationships: []
      }
      faculty_schedule: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          faculty_id: string | null
          faculty_name: string
          id: string
          is_available: boolean | null
          location: string | null
          notes: string | null
          start_time: string
          subject: string | null
        }
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          faculty_id?: string | null
          faculty_name: string
          id?: string
          is_available?: boolean | null
          location?: string | null
          notes?: string | null
          start_time: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          faculty_id?: string | null
          faculty_name?: string
          id?: string
          is_available?: boolean | null
          location?: string | null
          notes?: string | null
          start_time?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "faculty_schedule_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_base: {
        Row: {
          block: string | null
          category: string | null
          created_at: string
          description: string | null
          entity_name: string
          entity_type: string
          floor: number | null
          id: string
          keywords: string[] | null
          room_number: string | null
          updated_at: string
        }
        Insert: {
          block?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          entity_name: string
          entity_type: string
          floor?: number | null
          id?: string
          keywords?: string[] | null
          room_number?: string | null
          updated_at?: string
        }
        Update: {
          block?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          entity_name?: string
          entity_type?: string
          floor?: number | null
          id?: string
          keywords?: string[] | null
          room_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          department: string | null
          email: string | null
          id: string
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          department?: string | null
          email?: string | null
          id: string
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          department?: string | null
          email?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      room_reservations: {
        Row: {
          created_at: string
          end_time: string
          id: string
          purpose: string | null
          reservation_date: string
          room_id: string | null
          start_time: string
          status: string | null
          student_id: string | null
          student_name: string | null
        }
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          purpose?: string | null
          reservation_date: string
          room_id?: string | null
          start_time: string
          status?: string | null
          student_id?: string | null
          student_name?: string | null
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          purpose?: string | null
          reservation_date?: string
          room_id?: string | null
          start_time?: string
          status?: string | null
          student_id?: string | null
          student_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "room_reservations_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_reservations_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          block: string
          capacity: number | null
          created_at: string
          current_occupancy: number | null
          facilities: Json | null
          floor: number
          id: string
          is_available: boolean | null
          is_smart: boolean | null
          last_updated: string | null
          room_name: string | null
          room_number: string
          sensor_id: string | null
        }
        Insert: {
          block: string
          capacity?: number | null
          created_at?: string
          current_occupancy?: number | null
          facilities?: Json | null
          floor: number
          id?: string
          is_available?: boolean | null
          is_smart?: boolean | null
          last_updated?: string | null
          room_name?: string | null
          room_number: string
          sensor_id?: string | null
        }
        Update: {
          block?: string
          capacity?: number | null
          created_at?: string
          current_occupancy?: number | null
          facilities?: Json | null
          floor?: number
          id?: string
          is_available?: boolean | null
          is_smart?: boolean | null
          last_updated?: string | null
          room_name?: string | null
          room_number?: string
          sensor_id?: string | null
        }
        Relationships: []
      }
      student_schedule: {
        Row: {
          block: string | null
          class_end_time: string
          class_start_time: string
          created_at: string
          day_of_week: number
          faculty_name: string | null
          floor: number | null
          id: string
          room_number: string | null
          student_id: string | null
          subject: string | null
        }
        Insert: {
          block?: string | null
          class_end_time: string
          class_start_time: string
          created_at?: string
          day_of_week: number
          faculty_name?: string | null
          floor?: number | null
          id?: string
          room_number?: string | null
          student_id?: string | null
          subject?: string | null
        }
        Update: {
          block?: string | null
          class_end_time?: string
          class_start_time?: string
          created_at?: string
          day_of_week?: number
          faculty_name?: string | null
          floor?: number | null
          id?: string
          room_number?: string | null
          student_id?: string | null
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_schedule_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          acknowledged_at: string | null
          assigned_to: string | null
          auto_created: boolean | null
          category: Database["public"]["Enums"]["ticket_category"]
          confidence_score: number | null
          created_at: string | null
          description: string
          floor: number | null
          id: string
          location: string | null
          needs_manual_review: boolean | null
          parsed_entities: Json | null
          priority: Database["public"]["Enums"]["priority_level"] | null
          resolved_at: string | null
          sla_deadline: string | null
          status: Database["public"]["Enums"]["ticket_status"] | null
          student_email: string | null
          student_id: string | null
          student_name: string | null
          ticket_number: string
          updated_at: string | null
        }
        Insert: {
          acknowledged_at?: string | null
          assigned_to?: string | null
          auto_created?: boolean | null
          category: Database["public"]["Enums"]["ticket_category"]
          confidence_score?: number | null
          created_at?: string | null
          description: string
          floor?: number | null
          id?: string
          location?: string | null
          needs_manual_review?: boolean | null
          parsed_entities?: Json | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
          resolved_at?: string | null
          sla_deadline?: string | null
          status?: Database["public"]["Enums"]["ticket_status"] | null
          student_email?: string | null
          student_id?: string | null
          student_name?: string | null
          ticket_number: string
          updated_at?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          assigned_to?: string | null
          auto_created?: boolean | null
          category?: Database["public"]["Enums"]["ticket_category"]
          confidence_score?: number | null
          created_at?: string | null
          description?: string
          floor?: number | null
          id?: string
          location?: string | null
          needs_manual_review?: boolean | null
          parsed_entities?: Json | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
          resolved_at?: string | null
          sla_deadline?: string | null
          status?: Database["public"]["Enums"]["ticket_status"] | null
          student_email?: string | null
          student_id?: string | null
          student_name?: string | null
          ticket_number?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_ticket_number: { Args: never; Returns: string }
    }
    Enums: {
      priority_level: "low" | "medium" | "high" | "critical"
      ticket_category:
        | "facility_maintenance"
        | "supply_request"
        | "resource_availability"
        | "appointment_booking"
        | "general_query"
        | "emergency"
      ticket_status:
        | "open"
        | "acknowledged"
        | "in_progress"
        | "resolved"
        | "closed"
      user_role: "student" | "faculty" | "staff" | "admin"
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
      priority_level: ["low", "medium", "high", "critical"],
      ticket_category: [
        "facility_maintenance",
        "supply_request",
        "resource_availability",
        "appointment_booking",
        "general_query",
        "emergency",
      ],
      ticket_status: [
        "open",
        "acknowledged",
        "in_progress",
        "resolved",
        "closed",
      ],
      user_role: ["student", "faculty", "staff", "admin"],
    },
  },
} as const
