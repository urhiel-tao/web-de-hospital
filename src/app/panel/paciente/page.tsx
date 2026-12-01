import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession, getDashboardRouteForRole } from "@/lib/auth";
import { PatientDashboard } from "@/components/dashboards/PatientDashboard";

export const dynamic = "force-dynamic";

export default async function PatientPanelPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "PATIENT") {
    redirect(getDashboardRouteForRole(session.role));
  }

  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm text-slate-500">
          Cargando portal...
        </div>
      }
    >
      <PatientDashboard userName={`${session.firstName} ${session.lastName}`} />
    </Suspense>
  );
}
