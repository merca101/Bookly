export type Database = {
  public: {
    Tables: {
      businesses: {
        Row: {
          id: string;
          slug: string;
          name: string;
          phone: string | null;
          slot_minutes: number;
          created_at: string;
        };
        Insert: {
          id: string;
          slug: string;
          name: string;
          phone?: string | null;
          slot_minutes?: number;
        };
        Update: Partial<{
          slug: string;
          name: string;
          phone: string | null;
          slot_minutes: number;
        }>;
        Relationships: [];
      };
      business_hours: {
        Row: {
          id: string;
          business_id: string;
          weekday: number;
          is_closed: boolean;
          open_hour: number;
          close_hour: number;
        };
        Insert: {
          id?: string;
          business_id: string;
          weekday: number;
          is_closed?: boolean;
          open_hour?: number;
          close_hour?: number;
        };
        Update: Partial<{
          is_closed: boolean;
          open_hour: number;
          close_hour: number;
        }>;
        Relationships: [
          {
            foreignKeyName: "business_hours_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      staff: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          bio: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          bio?: string | null;
          avatar_url?: string | null;
        };
        Update: Partial<{
          name: string;
          bio: string | null;
          avatar_url: string | null;
        }>;
        Relationships: [
          {
            foreignKeyName: "staff_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      services: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          duration_minutes: number;
          price_cents: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          duration_minutes?: number;
          price_cents?: number;
        };
        Update: Partial<{
          name: string;
          duration_minutes: number;
          price_cents: number;
        }>;
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      bookings: {
        Row: {
          id: string;
          business_id: string;
          service_id: string;
          staff_id: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string | null;
          starts_at: string;
          ends_at: string;
          status: "confirmed" | "cancelled";
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          service_id: string;
          staff_id?: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone?: string | null;
          starts_at: string;
          ends_at: string;
          status?: "confirmed" | "cancelled";
        };
        Update: Partial<{
          status: "confirmed" | "cancelled";
        }>;
        Relationships: [
          {
            foreignKeyName: "bookings_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_staff_id_fkey";
            columns: ["staff_id"];
            isOneToOne: false;
            referencedRelation: "staff";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_booking_slots: {
        Args: {
          p_business_id: string;
          p_window_start: string;
          p_window_end: string;
          p_staff_id?: string | null;
        };
        Returns: {
          starts_at: string;
          ends_at: string;
          staff_id: string | null;
        }[];
      };
      count_recent_bookings_by_email: {
        Args: {
          p_business_id: string;
          p_email: string;
          p_since: string;
        };
        Returns: number;
      };
    };
  };
};

export type Business = Database["public"]["Tables"]["businesses"]["Row"];
export type BusinessHours = Database["public"]["Tables"]["business_hours"]["Row"];
export type Staff = Database["public"]["Tables"]["staff"]["Row"];
export type Service = Database["public"]["Tables"]["services"]["Row"];
export type Booking = Database["public"]["Tables"]["bookings"]["Row"];
export type BookingSlot =
  Database["public"]["Functions"]["get_booking_slots"]["Returns"][number];
