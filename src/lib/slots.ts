/**
 * Utilidades de fechas, horarios disponibles y etiquetas de estado.
 */

export const DAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

export const SHORT_DAY_NAMES = [
  "Dom",
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
] as const;

export const APPOINTMENT_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  SCHEDULED: {
    label: "Programado",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  },
  CONFIRMED: {
    label: "Confirmado",
    badgeClass:
      "bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800",
  },
  COMPLETED: {
    label: "Atendido",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  CANCELLED: {
    label: "Cancelado",
    badgeClass:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
  },
  NO_SHOW: {
    label: "Ausente",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
};

/**
 * Convierte "HH:mm" en minutos desde medianoche.
 */
export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Convierte minutos desde medianoche en "HH:mm".
 */
export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export interface ScheduleWindow {
  startTime: string;
  endTime: string;
  slotMinutes: number;
  isActive: boolean;
}

/**
 * Genera los slots disponibles para un día dado, excluyendo turnos ya ocupados
 * y horarios pasados si la fecha es hoy.
 */
export function generateAvailableSlots(
  dateStr: string, // "YYYY-MM-DD"
  schedules: ScheduleWindow[],
  bookedIsoDates: string[]
): Array<{ time: string; iso: string; available: boolean }> {
  const [year, month, day] = dateStr.split("-").map(Number);
  const bookedSet = new Set(
    bookedIsoDates.map((iso) => {
      const d = new Date(iso);
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    })
  );

  const now = new Date();
  const slots: Array<{ time: string; iso: string; available: boolean }> = [];

  for (const win of schedules) {
    if (!win.isActive) continue;
    const start = timeToMinutes(win.startTime);
    const end = timeToMinutes(win.endTime);
    const step = win.slotMinutes || 30;

    for (let t = start; t + step <= end; t += step) {
      const hhmm = minutesToTime(t);
      const [h, m] = hhmm.split(":").map(Number);
      const slotDate = new Date(year, month - 1, day, h, m, 0, 0);
      const isPast = slotDate.getTime() < now.getTime();
      const isBooked = bookedSet.has(hhmm);

      slots.push({
        time: hhmm,
        iso: slotDate.toISOString(),
        available: !isPast && !isBooked,
      });
    }
  }

  // Ordenar cronológicamente y eliminar duplicados
  const uniqueMap = new Map<string, { time: string; iso: string; available: boolean }>();
  for (const s of slots) {
    uniqueMap.set(s.time, s);
  }
  return Array.from(uniqueMap.values()).sort((a, b) =>
    a.time.localeCompare(b.time)
  );
}

export function formatDateAR(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatTimeAR(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export function formatDateTimeAR(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}
