import { prisma } from "@/lib/prisma";
import {
  DoctorsDirectoryClient,
  type DirectoryDoctor,
} from "@/components/DoctorsDirectoryClient";

export const dynamic = "force-dynamic";

const FALLBACK_DOCTORS: DirectoryDoctor[] = [
  {
    id: "doc-1",
    firstName: "Sofía",
    lastName: "Martínez",
    licenseNumber: "MN 142.815",
    officeRoom: "Consultorio 204",
    yearsExperience: 14,
    bio: "Cardióloga clínica especialista en hipertensión arterial, prevención cardiovascular y ecocardiografía Doppler.",
    specialty: { id: "spec-cardio", slug: "cardiologia", name: "Cardiología" },
    schedules: [
      { dayOfWeek: 1, startTime: "09:00", endTime: "14:00" },
      { dayOfWeek: 3, startTime: "09:00", endTime: "14:00" },
      { dayOfWeek: 5, startTime: "09:00", endTime: "14:00" },
    ],
  },
  {
    id: "doc-2",
    firstName: "Alejandro",
    lastName: "Sánchez",
    licenseNumber: "MN 138.402",
    officeRoom: "Consultorio 108",
    yearsExperience: 12,
    bio: "Médico pediatra con orientación en seguimiento del recién nacido, neurodesarrollo infantil y medicina preventiva.",
    specialty: { id: "spec-pediatria", slug: "pediatria", name: "Pediatría" },
    schedules: [
      { dayOfWeek: 1, startTime: "08:30", endTime: "13:30" },
      { dayOfWeek: 2, startTime: "08:30", endTime: "13:30" },
      { dayOfWeek: 4, startTime: "08:30", endTime: "13:30" },
    ],
  },
  {
    id: "doc-3",
    firstName: "Federico",
    lastName: "López Vidal",
    licenseNumber: "MN 151.990",
    officeRoom: "Consultorio 012",
    yearsExperience: 10,
    bio: "Especialista en Traumatología y Medicina del Deporte. Cirugía artroscópica de rodilla y hombro.",
    specialty: {
      id: "spec-trauma",
      slug: "traumatologia",
      name: "Traumatología y Ortopedia",
    },
    schedules: [
      { dayOfWeek: 1, startTime: "14:00", endTime: "19:00" },
      { dayOfWeek: 3, startTime: "14:00", endTime: "19:00" },
      { dayOfWeek: 5, startTime: "14:00", endTime: "19:00" },
    ],
  },
  {
    id: "doc-4",
    firstName: "Diego",
    lastName: "Castro",
    licenseNumber: "MN 133.504",
    officeRoom: "Consultorio 102",
    yearsExperience: 16,
    bio: "Jefe de Clínica Médica. Especializado en chequeos ejecutivos preventivos y medicina interna.",
    specialty: {
      id: "spec-clinica",
      slug: "clinica-medica",
      name: "Clínica Médica",
    },
    schedules: [
      { dayOfWeek: 1, startTime: "08:00", endTime: "13:00" },
      { dayOfWeek: 2, startTime: "08:00", endTime: "13:00" },
      { dayOfWeek: 4, startTime: "08:00", endTime: "13:00" },
    ],
  },
];

async function getDoctors(): Promise<DirectoryDoctor[]> {
  try {
    const rows = await prisma.doctorProfile.findMany({
      include: {
        user: { select: { firstName: true, lastName: true } },
        specialty: { select: { id: true, slug: true, name: true } },
        schedules: {
          where: { isActive: true },
          orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
        },
      },
      orderBy: { user: { lastName: "asc" } },
    });

    if (rows.length === 0) return FALLBACK_DOCTORS;

    return rows.map((d) => ({
      id: d.id,
      firstName: d.user.firstName,
      lastName: d.user.lastName,
      licenseNumber: d.licenseNumber,
      officeRoom: d.officeRoom,
      yearsExperience: d.yearsExperience,
      bio: d.bio,
      specialty: d.specialty,
      schedules: d.schedules.map((s) => ({
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
    }));
  } catch {
    return FALLBACK_DOCTORS;
  }
}

export default async function MedicosPage({
  searchParams,
}: {
  searchParams: Promise<{ especialidad?: string }>;
}) {
  const params = await searchParams;
  const doctors = await getDoctors();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Cuerpo médico
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Directorio de Médicos
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Conocé a nuestros profesionales, sus especialidades, consultorios y
          horarios de atención.
        </p>
      </div>

      <DoctorsDirectoryClient
        doctors={doctors}
        initialSpecialtySlug={params.especialidad}
      />
    </div>
  );
}
