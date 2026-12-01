import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FALLBACK_SPECIALTIES } from "@/lib/static-data";
import { SpecialtyIcon } from "@/components/SpecialtyIcon";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

const COLOR_BADGE: Record<string, string> = {
  rose: "bg-rose-50 text-rose-600 group-hover:bg-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
  sky: "bg-sky-50 text-sky-600 group-hover:bg-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
  amber: "bg-amber-50 text-amber-600 group-hover:bg-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  violet: "bg-violet-50 text-violet-600 group-hover:bg-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
  pink: "bg-pink-50 text-pink-600 group-hover:bg-pink-600 dark:bg-pink-500/15 dark:text-pink-300",
  emerald: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
  teal: "bg-brand-50 text-brand-600 group-hover:bg-brand-600 dark:bg-brand-500/15 dark:text-brand-300",
  cyan: "bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300",
};

async function getSpecialties() {
  try {
    const rows = await prisma.specialty.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { doctors: true } } },
    });
    return rows.length > 0 ? rows : FALLBACK_SPECIALTIES;
  } catch {
    return FALLBACK_SPECIALTIES;
  }
}

export default async function EspecialidadesPage() {
  const specialties = await getSpecialties();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn className="max-w-2xl">
        <span className="section-eyebrow">Áreas médicas</span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-5xl dark:text-white">
          Especialidades{" "}
          <span className="font-serif font-normal italic text-brand-600 dark:text-brand-400">
            Médicas
          </span>
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          Equipos médicos interdisciplinarios coordinados sobre una historia
          clínica digital única, garantizando continuidad y precisión en cada
          tratamiento.
        </p>
      </FadeIn>

      <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {specialties.map((spec) => {
          const iconTone =
            COLOR_BADGE[spec.color] ||
            "bg-brand-50 text-brand-600 group-hover:bg-brand-600 dark:bg-brand-500/15 dark:text-brand-300";

          return (
            <StaggerItem key={spec.id}>
              <div className="card-interactive group flex h-full flex-col justify-between p-6">
                <div>
                  <div className="mb-5 flex items-start justify-between">
                    <div
                      className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl p-3.5 transition-all duration-300 group-hover:scale-110 group-hover:text-white ${iconTone}`}
                    >
                      <SpecialtyIcon name={spec.icon} className="h-6 w-6" />
                    </div>
                    <Link
                      href={`/medicos?especialidad=${spec.slug}`}
                      aria-label={`Ver médicos de ${spec.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-brand-50 group-hover:text-brand-600 dark:bg-white/[0.06] dark:text-slate-400"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {spec.name}
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {spec.description}
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t border-slate-200/70 pt-4 dark:border-white/[0.08]">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Users className="h-3.5 w-3.5 text-brand-500" />
                      {spec._count.doctors}{" "}
                      {spec._count.doctors === 1 ? "médico" : "médicos"}
                    </span>
                    {spec.floor && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-brand-500" />
                        {spec.floor}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Link
                      href={`/medicos?especialidad=${spec.slug}`}
                      className="text-xs font-semibold text-slate-600 transition hover:text-brand-600 dark:text-slate-300"
                    >
                      Ver equipo
                    </Link>
                    <Link
                      href="/panel/paciente"
                      className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 transition hover:bg-brand-600 hover:text-white dark:bg-brand-500/15 dark:text-brand-300"
                    >
                      Pedir turno
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </div>
  );
}
