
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
                    "checked_at": string,"date": string,"distance_m": number | null,"dormitory_id": string | null,"excused": boolean,"id": string,"is_inside": boolean,"marked_by": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checked_at"?: string,"date": string,"distance_m"?: number | null,"dormitory_id"?: string | null,"excused"?: boolean,"id"?: string,"is_inside": boolean,"marked_by"?: string | null,"user_id": string
                  }
                  Update: {
                    "checked_at"?: string,"date"?: string,"distance_m"?: number | null,"dormitory_id"?: string | null,"excused"?: boolean,"id"?: string,"is_inside"?: boolean,"marked_by"?: string | null,"user_id"?: string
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
                },"cleanliness": {
                  Row: {
                    "comment": string | null,"date": string,"id": string,"photo": string | null,"room_id": string,"score": number,"scored_by": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comment"?: string | null,"date": string,"id"?: string,"photo"?: string | null,"room_id": string,"score": number,"scored_by"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "comment"?: string | null,"date"?: string,"id"?: string,"photo"?: string | null,"room_id"?: string,"score"?: number,"scored_by"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cleanliness_room_id_fkey"
      columns: ["room_id"]
isOneToOne: false
      referencedRelation: "rooms"
      referencedColumns: ["id"]
    }
                  ]
                },"dormitories": {
                  Row: {
                    "address": string | null,"amenities": NonNullable<Json>,"available_spots": number,"checkin_end": string,"checkin_start": string,"created_at": string,"description": string | null,"gender": string,"geofence_radius_m": number,"id": string,"image_url": string | null,"is_active": boolean,"latitude": number,"longitude": number,"name": string,"payments_from": string,"price_max": number | null,"price_min": number | null,"rating": number | null,"total_capacity": number,"university": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"amenities"?: NonNullable<Json>,"available_spots"?: number,"checkin_end"?: string,"checkin_start"?: string,"created_at"?: string,"description"?: string | null,"gender"?: string,"geofence_radius_m"?: number,"id"?: string,"image_url"?: string | null,"is_active"?: boolean,"latitude": number,"longitude": number,"name": string,"payments_from"?: string,"price_max"?: number | null,"price_min"?: number | null,"rating"?: number | null,"total_capacity"?: number,"university"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"amenities"?: NonNullable<Json>,"available_spots"?: number,"checkin_end"?: string,"checkin_start"?: string,"created_at"?: string,"description"?: string | null,"gender"?: string,"geofence_radius_m"?: number,"id"?: string,"image_url"?: string | null,"is_active"?: boolean,"latitude"?: number,"longitude"?: number,"name"?: string,"payments_from"?: string,"price_max"?: number | null,"price_min"?: number | null,"rating"?: number | null,"total_capacity"?: number,"university"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"duties": {
                  Row: {
                    "date": string,"dormitory_id": string,"floor": number,"id": string,"photo": string | null,"report": string | null,"reported_at": string | null,"reported_by": string | null,"room_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "date": string,"dormitory_id": string,"floor": number,"id"?: string,"photo"?: string | null,"report"?: string | null,"reported_at"?: string | null,"reported_by"?: string | null,"room_id": string
                  }
                  Update: {
                    "date"?: string,"dormitory_id"?: string,"floor"?: number,"id"?: string,"photo"?: string | null,"report"?: string | null,"reported_at"?: string | null,"reported_by"?: string | null,"room_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "duties_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "duties_reported_by_fkey"
      columns: ["reported_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "duties_room_id_fkey"
      columns: ["room_id"]
isOneToOne: false
      referencedRelation: "rooms"
      referencedColumns: ["id"]
    }
                  ]
                },"floor_leaders": {
                  Row: {
                    "assigned_by": string | null,"created_at": string,"dormitory_id": string,"floor": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_by"?: string | null,"created_at"?: string,"dormitory_id": string,"floor": number,"user_id": string
                  }
                  Update: {
                    "assigned_by"?: string | null,"created_at"?: string,"dormitory_id"?: string,"floor"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "floor_leaders_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "floor_leaders_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notification_reads": {
                  Row: {
                    "notification_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "notification_id": string,"user_id": string
                  }
                  Update: {
                    "notification_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_reads_notification_id_fkey"
      columns: ["notification_id"]
isOneToOne: false
      referencedRelation: "notifications"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notification_reads_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "audience": string,"created_at": string,"dormitory_id": string,"floor": number | null,"id": string,"message": string,"sent_by": string | null,"title": string,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audience": string,"created_at"?: string,"dormitory_id": string,"floor"?: number | null,"id"?: string,"message": string,"sent_by"?: string | null,"title": string,"type": string
                  }
                  Update: {
                    "audience"?: string,"created_at"?: string,"dormitory_id"?: string,"floor"?: number | null,"id"?: string,"message"?: string,"sent_by"?: string | null,"title"?: string,"type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount": number,"dormitory_id": string,"id": string,"marked_by": string | null,"month": string,"paid_at": string,"user_id": string,"voided_at": string | null,"voided_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"dormitory_id": string,"id"?: string,"marked_by"?: string | null,"month": string,"paid_at"?: string,"user_id": string,"voided_at"?: string | null,"voided_by"?: string | null
                  }
                  Update: {
                    "amount"?: number,"dormitory_id"?: string,"id"?: string,"marked_by"?: string | null,"month"?: string,"paid_at"?: string,"user_id"?: string,"voided_at"?: string | null,"voided_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_dormitory_id_fkey"
      columns: ["dormitory_id"]
isOneToOne: false
      referencedRelation: "dormitories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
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
                    "application_id": string | null,"bed": number | null,"created_at": string,"dormitory_id": string,"end_date": string | null,"id": string,"room_id": string,"start_date": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id"?: string | null,"bed"?: number | null,"created_at"?: string,"dormitory_id": string,"end_date"?: string | null,"id"?: string,"room_id": string,"start_date": string,"user_id": string
                  }
                  Update: {
                    "application_id"?: string | null,"bed"?: number | null,"created_at"?: string,"dormitory_id"?: string,"end_date"?: string | null,"id"?: string,"room_id"?: string,"start_date"?: string,"user_id"?: string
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
                    "capacity": number,"created_at": string,"dormitory_id": string,"floor": number,"id": string,"occupied": number,"offline_occupied": number,"price": number | null,"room_number": string
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity": number,"created_at"?: string,"dormitory_id": string,"floor"?: never,"id"?: string,"occupied"?: number,"offline_occupied"?: number,"price"?: number | null,"room_number": string
                  }
                  Update: {
                    "capacity"?: number,"created_at"?: string,"dormitory_id"?: string,"floor"?: never,"id"?: string,"occupied"?: number,"offline_occupied"?: number,"price"?: number | null,"room_number"?: string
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
            "app_charges":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"app_cleanliness":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"app_duties":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"app_home":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"app_notifications":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"app_overview":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"app_photo":
{ Args: { "p_dormitory_id"?: string,"p_id": string }; Returns: string
                           },
"app_requests":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"app_residents":
{ Args: { "p_dormitory_id"?: string }; Returns: Json
                           },
"approve_application":
{ Args: { "p_admin_note"?: string,"p_application_id": string,"p_room_id": string }; Returns: string
                           },
"assert_admin":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"assert_manager":
{ Args: { "s": Database["public"]['CompositeTypes']["app_scope"] }; Returns: undefined
                           },
"assert_photo":
{ Args: { "p_photo": string }; Returns: undefined
                           },
"attendance_report":
{ Args: { "p_date": string,"p_dormitory_id": string }; Returns: {
              "checked_at": string,"distance_m": number,"full_name": string,"is_manual": boolean,"phone": string,"room_number": string,"status": string,"user_id": string
            }[]
                           },
"cancel_application":
{ Args: { "p_application_id": string }; Returns: undefined
                           },
"charge_rows":
{ Args: { "p_dormitory_id": string,"p_user_id": string }; Returns: {
              "amount": number,"dormitory_id": string,"floor": number,"month": string,"paid_at": string,"room_number": string,"user_id": string
            }[]
                           },
"check_in":
{ Args: { "p_accuracy_m": number,"p_is_mock"?: boolean,"p_latitude": number,"p_longitude": number }; Returns: Json
                           },
"ensure_duties":
{ Args: { "p_dormitory_id": string }; Returns: undefined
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
"mark_attendance":
{ Args: { "p_dormitory_id"?: string,"p_items": Json }; Returns: undefined
                           },
"move_out":
{ Args: { "p_residency_id": string }; Returns: undefined
                           },
"my_scope":
{ Args: { "p_dormitory_id": string }; Returns: Database["public"]['CompositeTypes']["app_scope"]
                          SetofOptions: {
        from: "*"
        to: "app_scope"
        isOneToOne: true
        isSetofReturn: false
      } },
"read_notifications":
{ Args: { "p_dormitory_id"?: string }; Returns: undefined
                           },
"reject_application":
{ Args: { "p_admin_note": string,"p_application_id": string }; Returns: undefined
                           },
"save_cleanliness":
{ Args: { "p_dormitory_id"?: string,"p_items": Json }; Returns: undefined
                           },
"send_notification":
{ Args: { "p_audience": string,"p_dormitory_id"?: string,"p_floor": number,"p_message": string,"p_title": string,"p_type": string }; Returns: undefined
                           },
"set_floor_leader":
{ Args: { "p_dormitory_id": string,"p_floor": number,"p_user_id": string }; Returns: undefined
                           },
"set_payment":
{ Args: { "p_month": string,"p_paid": boolean,"p_user_id": string }; Returns: undefined
                           },
"set_role_by_email":
{ Args: { "p_email": string,"p_role": string }; Returns: undefined
                           },
"submit_application":
{ Args: { "p_dormitory_id": string,"p_note"?: string,"p_room_id"?: string }; Returns: string
                           },
"submit_duty_report":
{ Args: { "p_duty_id": string,"p_photo"?: string,"p_report": string }; Returns: undefined
                           },
"submit_request":
{ Args: { "p_body": string,"p_category": string }; Returns: string
                           },
"transfer_resident":
{ Args: { "p_residency_id": string,"p_room_id": string }; Returns: string
                           },
"visible_notifications":
{ Args: { "s": Database["public"]['CompositeTypes']["app_scope"] }; Returns: {
              "audience": string,
"created_at": string,
"dormitory_id": string,
"floor": number | null,
"id": string,
"message": string,
"sent_by": string | null,
"title": string,
"type": string
            }[]
                          SetofOptions: {
        from: "app_scope"
        to: "notifications"
        isOneToOne: false
        isSetofReturn: true
      } }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            "app_scope": {
                        "uid": string | null,"is_admin": boolean | null,"dormitory_id": string | null,"lead_floor": number | null,"room_id": string | null,"floor": number | null
                      }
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
