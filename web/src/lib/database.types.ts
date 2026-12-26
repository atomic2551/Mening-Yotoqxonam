
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "applications": {
                  Row: {
                    "admin_note": string | null,"created_at": string,"decided_at": string | null,"decided_by": string | null,"dormitory_id": string,"id": string,"note": string | null,"room_id": string | null,"status": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_note"?: string | null,"created_at"?: string,"decided_at"?: string | null,"decided_by"?: string | null,"dormitory_id": string,"id"?: string,"note"?: string | null,"room_id"?: string | null,"status"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "admin_note"?: string | null,"created_at"?: string,"decided_at"?: string | null,"decided_by"?: string | null,"dormitory_id"?: string,"id"?: string,"note"?: string | null,"room_id"?: string | null,"status"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "applications_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "applications_room_id_fkey"
      columns: ["room_id"]
isOneToOne: false
      referencedRelation: "rooms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "applications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"attendance": {
                  Row: {
                    "checked_at": string,"date": string,"distance_m": number | null,"dormitory_id": string | null,"id": string,"is_inside": boolean,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checked_at"?: string,"date": string,"distance_m"?: number | null,"dormitory_id"?: string | null,"id"?: string,"is_inside": boolean,"user_id": string
                  }
                  Update: {
                    "checked_at"?: string,"date"?: string,"distance_m"?: number | null,"dormitory_id"?: string | null,"id"?: string,"is_inside"?: boolean,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "attendance_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attendance_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"dormitories": {
                  Row: {
                    "address": string | null,"amenities": NonNullable<Json>,"available_spots": number,"checkin_end": string,"checkin_start": string,"created_at": string,"description": string | null,"gender": string,"geofence_radius_m": number,"id": string,"image_url": string | null,"is_active": boolean,"latitude": number,"longitude": number,"name": string,"price_max": number | null,"price_min": number | null,"rating": number | null,"total_capacity": number,"university": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"amenities"?: NonNullable<Json>,"available_spots"?: number,"checkin_end"?: string,"checkin_start"?: string,"created_at"?: string,"description"?: string | null,"gender"?: string,"geofence_radius_m"?: number,"id"?: string,"image_url"?: string | null,"is_active"?: boolean,"latitude": number,"longitude": number,"name": string,"price_max"?: number | null,"price_min"?: number | null,"rating"?: number | null,"total_capacity"?: number,"university"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"amenities"?: NonNullable<Json>,"available_spots"?: number,"checkin_end"?: string,"checkin_start"?: string,"created_at"?: string,"description"?: string | null,"gender"?: string,"geofence_radius_m"?: number,"id"?: string,"image_url"?: string | null,"is_active"?: boolean,"latitude"?: number,"longitude"?: number,"name"?: string,"price_max"?: number | null,"price_min"?: number | null,"rating"?: number | null,"total_capacity"?: number,"university"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"email": string | null,"full_name": string | null,"gender": string | null,"id": string,"phone": string | null,"role": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email"?: string | null,"full_name"?: string | null,"gender"?: string | null,"id": string,"phone"?: string | null,"role"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string | null,"full_name"?: string | null,"gender"?: string | null,"id"?: string,"phone"?: string | null,"role"?: string
                  }
                  Relationships: [
                    
                  ]
                },"requests": {
                  Row: {
                    "admin_note": string | null,"body": string,"category": string,"created_at": string,"dormitory_id": string,"handled_by": string | null,"id": string,"room_id": string | null,"status": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_note"?: string | null,"body": string,"category": string,"created_at"?: string,"dormitory_id": string,"handled_by"?: string | null,"id"?: string,"room_id"?: string | null,"status"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "admin_note"?: string | null,"body"?: string,"category"?: string,"created_at"?: string,"dormitory_id"?: string,"handled_by"?: string | null,"id"?: string,"room_id"?: string | null,"status"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "requests_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "requests_room_id_fkey"
      columns: ["room_id"]
isOneToOne: false
      referencedRelation: "rooms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "requests_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"residencies": {
                  Row: {
                    "application_id": string | null,"created_at": string,"dormitory_id": string,"end_date": string | null,"id": string,"room_id": string,"start_date": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id"?: string | null,"created_at"?: string,"dormitory_id": string,"end_date"?: string | null,"id"?: string,"room_id": string,"start_date": string,"user_id": string
                  }
                  Update: {
                    "application_id"?: string | null,"created_at"?: string,"dormitory_id"?: string,"end_date"?: string | null,"id"?: string,"room_id"?: string,"start_date"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "residencies_application_id_fkey"
      columns: ["application_id"]
isOneToOne: false
      referencedRelation: "applications"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "residencies_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "residencies_room_id_fkey"
      columns: ["room_id"]
isOneToOne: false
      referencedRelation: "rooms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "residencies_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"rooms": {
                  Row: {
                    "capacity": number,"created_at": string,"dormitory_id": string,"id": string,"occupied": number,"offline_occupied": number,"price": number | null,"room_number": string
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity": number,"created_at"?: string,"dormitory_id": string,"id"?: string,"occupied"?: number,"offline_occupied"?: number,"price"?: number | null,"room_number": string
                  }
                  Update: {
                    "capacity"?: number,"created_at"?: string,"dormitory_id"?: string,"id"?: string,"occupied"?: number,"offline_occupied"?: number,"price"?: number | null,"room_number"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "rooms_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "approve_application":
{ Args: { "p_admin_note"?: string,"p_application_id": string,"p_room_id": string }; Returns: string
                           },
"assert_admin":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"attendance_report":
{ Args: { "p_date": string,"p_dormitory_id": string }; Returns: {
              "checked_at": string,"distance_m": number,"full_name": string,"phone": string,"room_number": string,"status": string,"user_id": string
            }[]
                           },
"cancel_application":
{ Args: { "p_application_id": string }; Returns: undefined
                           },
"check_in":
{ Args: { "p_accuracy_m": number,"p_is_mock"?: boolean,"p_latitude": number,"p_longitude": number }; Returns: Json
                           },
"handle_request":
{ Args: { "p_admin_note"?: string,"p_request_id": string,"p_status": string }; Returns: undefined
                           },
"is_admin":
{ Args: { "uid": string }; Returns: boolean
                           },
"local_now":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"move_out":
{ Args: { "p_residency_id": string }; Returns: undefined
                           },
"reject_application":
{ Args: { "p_admin_note": string,"p_application_id": string }; Returns: undefined
                           },
"set_role_by_email":
{ Args: { "p_email": string,"p_role": string }; Returns: undefined
                           },
"submit_application":
{ Args: { "p_dormitory_id": string,"p_note"?: string,"p_room_id"?: string }; Returns: string
                           },
"submit_request":
{ Args: { "p_body": string,"p_category": string }; Returns: string
                           },
"transfer_resident":
{ Args: { "p_residency_id": string,"p_room_id": string }; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
