"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { EASE_PREMIUM } from "@/components/MotionPrimitives";

const WEEKDAY_HEADERS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export interface MonthlyCalendarProps {
  /** Fecha seleccionada en formato "YYYY-MM-DD" */
  selectedDateKey: string;
  onSelectDateKey: (dateKey: string) => void;
  /** Mapa "YYYY-MM-DD" -> cantidad de turnos existentes */
  countsByDate?: Record<string, number>;
  /** Días de la semana activos (0=Dom..6=Sab) para resaltar disponibilidad médica */
  activeWeekdays?: number[];
  /** Si true, atenúa días pasados para reserva de turnos */
  disablePast?: boolean;
  /** Título opcional sobre el calendario */
  title?: string;
}

/**
 * Calendario mensual interactivo con casillas por día, indicadores de turnos
 * y animaciones fluidas de cambio de mes y selección.
 */
export function MonthlyCalendar({
  selectedDateKey,
  onSelectDateKey,
  countsByDate = {},
  activeWeekdays,
  disablePast = false,
  title,
}: MonthlyCalendarProps) {
  const initialDate = useMemo(() => {
    const [y, m, d] = selectedDateKey.split("-").map(Number);
    return new Date(y || new Date().getFullYear(), (m || 1) - 1, d || 1);
  }, [selectedDateKey]);

  const [[viewYear, viewMonth, direction], setMonthState] = useState<
    [number, number, number]
  >([initialDate.getFullYear(), initialDate.getMonth(), 1]);

  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const changeMonth = (delta: number) => {
    setMonthState(([y, m]) => {
      const next = new Date(y, m + delta, 1);
      return [next.getFullYear(), next.getMonth(), delta];
    });
  };

  const goToToday = () => {
    const now = new Date();
    const key = toDateKey(now);
    setMonthState([now.getFullYear(), now.getMonth(), 1]);
    onSelectDateKey(key);
  };

  // Construcción de la grilla de 42 casillas (6 semanas lunes -> domingo)
  const cells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Lunes = 0
    const gridStart = new Date(viewYear, viewMonth, 1 - startOffset);

    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + idx);
      const key = toDateKey(d);
      const inCurrentMonth = d.getMonth() === viewMonth;
      const isPast = key < todayKey;
      const isToday = key === todayKey;
      const weekday = d.getDay();
      const hasDoctorSchedule = activeWeekdays
        ? activeWeekdays.includes(weekday)
        : true;
      const count = countsByDate[key] || 0;

      return {
        date: d,
        key,
        dayNumber: d.getDate(),
        inCurrentMonth,
        isPast,
        isToday,
        hasDoctorSchedule,
        count,
      };
    });
  }, [viewYear, viewMonth, todayKey, activeWeekdays, countsByDate]);

  return (
    <div className="card-surface overflow-hidden p-5 sm:p-6">
      {/* Cabecera del mes */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
            <CalendarIcon className="h-4 w-4" />
          </span>
          <div>
            {title && (
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {title}
              </p>
            )}
            <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              {MONTH_NAMES[viewMonth]}{" "}
              <span className="font-normal text-slate-400">{viewYear}</span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => changeMonth(-1)}
            aria-label="Mes anterior"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
          >
            <ChevronLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={goToToday}
            className="rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
          >
            Hoy
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => changeMonth(1)}
            aria-label="Mes siguiente"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
          >
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Días de la semana */}
      <div className="mb-2 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAY_HEADERS.map((wd) => (
          <div
            key={wd}
            className="py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Grilla mensual animada */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${viewYear}-${viewMonth}`}
          initial={{ opacity: 0, x: direction > 0 ? 22 : -22 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction > 0 ? -22 : 22 }}
          transition={{ duration: 0.28, ease: EASE_PREMIUM }}
          className="grid grid-cols-7 gap-1.5 sm:gap-2"
        >
          {cells.map((cell) => {
            const isSelected = cell.key === selectedDateKey;
            const disabled = disablePast && cell.isPast;

            return (
              <motion.button
                key={cell.key}
                type="button"
                disabled={disabled}
                whileHover={disabled ? undefined : { scale: 1.05, y: -1 }}
                whileTap={disabled ? undefined : { scale: 0.95 }}
                onClick={() => {
                  onSelectDateKey(cell.key);
                  if (!cell.inCurrentMonth) {
                    setMonthState([
                      cell.date.getFullYear(),
                      cell.date.getMonth(),
                      cell.date.getMonth() > viewMonth ? 1 : -1,
                    ]);
                  }
                }}
                className={`relative flex min-h-[54px] flex-col items-center justify-between rounded-2xl border p-1.5 text-xs transition-colors sm:min-h-[64px] sm:p-2 ${
                  isSelected
                    ? "border-brand-500 bg-gradient-to-br from-brand-600 to-teal-500 text-white shadow-md shadow-brand-600/25"
                    : disabled
                      ? "cursor-not-allowed border-transparent bg-slate-100/50 text-slate-300 dark:bg-white/[0.02] dark:text-slate-700"
                      : !cell.inCurrentMonth
                        ? "border-transparent bg-slate-50/50 text-slate-400 hover:border-slate-200 dark:bg-white/[0.015] dark:text-slate-600"
                        : cell.isToday
                          ? "border-brand-400/70 bg-brand-50/70 text-brand-900 dark:border-brand-400/50 dark:bg-brand-500/15 dark:text-brand-200"
                          : "border-slate-200/70 bg-white/80 text-slate-800 hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-brand-500/40"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`font-display text-xs font-bold sm:text-sm ${
                      isSelected ? "text-white" : ""
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                  {cell.isToday && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? "bg-white" : "bg-brand-500"
                      }`}
                      title="Hoy"
                    />
                  )}
                </div>

                {/* Indicadores inferiores: turnos agendados y disponibilidad */}
                <div className="mt-1 flex w-full items-center justify-center gap-1">
                  {cell.count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${
                        isSelected
                          ? "bg-white/25 text-white"
                          : "bg-brand-100 text-brand-700 dark:bg-brand-500/25 dark:text-brand-200"
                      }`}
                    >
                      {cell.count}
                    </span>
                  )}

                  {activeWeekdays &&
                    cell.inCurrentMonth &&
                    !cell.isPast &&
                    cell.hasDoctorSchedule &&
                    cell.count === 0 && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-white/80" : "bg-emerald-400"
                        }`}
                        title="Día con atención disponible"
                      />
                    )}
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Leyenda */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-200/70 pt-3 text-[11px] text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
          Día seleccionado
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-500/25 dark:text-brand-200">
            2
          </span>
          Turnos agendados
        </span>
        {activeWeekdays && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Con atención médica
          </span>
        )}
      </div>
    </div>
  );
}
