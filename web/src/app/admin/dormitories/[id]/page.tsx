import { notFound } from "next/navigation"
import { Panel } from "@/components/page"
import { unwrap } from "@/lib/auth"
import { fetchRooms } from "@/lib/rooms"
import { isUuid } from "@/lib/validate"
import { requireAdmin } from "../../guard"
import { DormitoryForm } from "../dormitory-form"
import { RoomsEditor } from "./rooms-editor"

export default async function EditDormitoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const [dormRes, rooms] = await Promise.all([
    supabase.from("dormitories").select("*").eq("id", id).maybeSingle(),
    fetchRooms([id]),
  ])
  const dorm = unwrap(dormRes)
  if (!dorm) notFound()
  return (
    <>
      <Panel title="Xonalar" aside={`${dorm.available_spots}/${dorm.total_capacity} bo'sh`}>
        <RoomsEditor dormitoryId={dorm.id} rooms={rooms} />
      </Panel>
      <Panel title={dorm.name}><DormitoryForm dormitory={dorm} /></Panel>
    </>
  )
}
