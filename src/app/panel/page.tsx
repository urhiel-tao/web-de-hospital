import { redirect } from "next/navigation";
import { getSession, getDashboardRouteForRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PanelIndexPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  redirect(getDashboardRouteForRole(session.role));
}
