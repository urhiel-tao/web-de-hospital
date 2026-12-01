import Link from "next/link";
import { AlertTriangle, Ambulance, Clock, MapPin, PhoneCall, ShieldAlert, Siren } from "lucide-react";
import { HOSPITAL_INFO } from "@/lib/static-data";

const TRIAGE_LEVELS = [
  {
    level: "Nivel 1 · Rojo",
    title: "Emergencia con riesgo de vida",
    time: "Atención inmediata",
    examples: "Paro cardiorrespiratorio, dolor torácico intenso, ACV agudo, traumatismo grave, dificultad respiratoria severa.",
    color: "border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200",
    dot: "bg-red-600",
  },
  {
    level: "Nivel 2 · Naranja",
    title: "Urgencia muy prioritaria",
    time: "Hasta 15 minutos",
    examples: "Fiebre muy alta en lactantes, hemorragias activas, fracturas expuestas, crisis asmática moderada-severa.",
    color: "border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200",
    dot: "bg-orange-500",
  },
  {
    level: "Nivel 3 · Amarillo",
    title: "Urgencia moderada",
    time: "Hasta 45 minutos",
    examples: "Dolor abdominal persistente, heridas que requieren sutura, deshidratación leve, traumatismos menores.",
    color: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
    dot: "bg-amber-500",
  },
  {
    level: "Nivel 4 · Verde",
    title: "Consulta de baja complejidad",
    time: "Orden de llegada",
    examples: "Síntomas gripales leves, malestar general sin signos de alarma. Se recomienda turno programado.",
    color: "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
    dot: "bg-emerald-600",
  },
];

export default function GuardiaPage() {
  return (
    <div>
      {/* Banner urgente rojo */}
      <section className="bg-gradient-to-r from-emergency-700 via-emergency-600 to-red-600 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider">
                <Siren className="h-4 w-4" />
                Guardia activa las 24 horas · 365 días
              </div>
              <h1 className="font-display text-3xl font-extrabold sm:text-5xl">
                Guardia y Emergencias
              </h1>
              <p className="text-base text-red-100 sm:text-lg">
                Atención inmediata de adultos, pediatría, traumatología,
                cardiología y obstetricia. Ingreso de ambulancias y pacientes por
                J. Salguero 2855.
              </p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-100">
                Línea directa de emergencias
              </p>
              <a
                href={`tel:${HOSPITAL_INFO.emergencyPhone.replace(/[^0-9]/g, "")}`}
                className="mt-2 flex items-center gap-3 font-display text-3xl font-extrabold text-white hover:underline"
              >
                <PhoneCall className="h-7 w-7" />
                {HOSPITAL_INFO.emergencyPhone}
              </a>
              <p className="mt-2 text-xs text-red-100">
                Emergencias médicas ciudad: <strong>107</strong> · Guardia directa:{" "}
                <strong>(011) 4809-9111</strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {/* Información de ingreso */}
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Ambulance,
              title: "Ingreso de Ambulancias",
              text: "Acceso exclusivo sin barreras por calle J. Salguero 2855 con recepción directa a Shockroom.",
            },
            {
              icon: Clock,
              title: "Especialidades de Guardia",
              text: "Clínica Médica, Pediatría, Traumatología, Cirugía General, Cardiología y Laboratorio 24hs.",
            },
            {
              icon: MapPin,
              title: "Documentación recomendada",
              text: "Si la situación lo permite, traé DNI y credencial de obra social. En emergencias la atención es prioritaria.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="card-surface p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emergency-50 text-emergency-600 dark:bg-emergency-950/70 dark:text-emergency-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {card.text}
                </p>
              </div>
            );
          })}
        </div>

        {/* Sistema de Triage */}
        <div>
          <div className="mb-6 flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-emergency-600" />
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Sistema de Triage (Clasificación por prioridad)
            </h2>
          </div>
          <p className="mb-6 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            Al ingresar a la guardia, un profesional de enfermería evalúa tus
            signos vitales para asignar prioridad clínica y garantizar que los
            casos graves sean atendidos sin demoras.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {TRIAGE_LEVELS.map((t) => (
              <div key={t.level} className={`rounded-2xl border p-5 ${t.color}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-display text-sm font-bold">
                    <span className={`h-3 w-3 rounded-full ${t.dot}`} />
                    {t.level}
                  </div>
                  <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-bold text-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
                    {t.time}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold">{t.title}</h3>
                <p className="mt-1.5 text-sm opacity-90">{t.examples}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Aviso consultas programadas */}
        <div className="card-surface flex flex-col items-start justify-between gap-4 border-brand-200 bg-brand-50/50 p-6 sm:flex-row sm:items-center dark:border-brand-900 dark:bg-brand-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                ¿Tu consulta no es una urgencia?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Para controles de rutina, recetas crónicas o chequeos anuales,
                solicitá un turno programado y evitá esperas en guardia.
              </p>
            </div>
          </div>
          <Link href="/panel/paciente" className="btn-primary shrink-0">
            Solicitar turno programado
          </Link>
        </div>
      </div>
    </div>
  );
}
