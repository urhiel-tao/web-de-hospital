import { redirect } from "next/navigation";
import { getSession, getDashboardRouteForRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DoctorDashboard } from "@/components/dashboards/DoctorDashboard";

export const dynamic = "force-dynamic";

export default async function DoctorPanelPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "DOCTOR") {
    redirect(getDashboardRouteForRole(session.role));
  }

  let specialtyName = "Especialidad Médica";
  try {
    const profile = await prisma.doctorProfile.findUnique({
      where: { userId: session.userId },
      include: { specialty: true },
    });
    if (profile?.specialty.name) specialtyName = profile.specialty.name;
  } catch {
    // fallback silencioso si DB no responde
  }

  return (
    <DoctorDashboard
      doctorName={`${session.firstName} ${session.lastName}`}
      specialtyName={specialtyName}
    />
  );
}
