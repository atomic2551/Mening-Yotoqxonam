import { Panel } from "@/components/page"
import { requireAdmin } from "../../guard"
import { DormitoryForm } from "../dormitory-form"

export default async function NewDormitoryPage() {
  await requireAdmin()
  return <Panel title="Yangi yotoqxona"><DormitoryForm /></Panel>
}
