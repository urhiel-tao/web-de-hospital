import { redirect } from "next/navigation";
import { getSession, getDashboardRouteForRole } from "@/lib/auth";
import { AdminDashboard } from "@/components/dashboards/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPanelPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN") {
    redirect(getDashboardRouteForRole(session.role));
  }

  return (
    <AdminDashboard adminName={`${session.firstName} ${session.lastName}`} />
  );
}
