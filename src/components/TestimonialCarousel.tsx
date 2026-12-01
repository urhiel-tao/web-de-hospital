"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star, CheckCircle2 } from "lucide-react";
import { EASE_PREMIUM } from "./MotionPrimitives";

export interface TestimonialItem {
  id: string;
  patientName: string;
  specialtyName: string;
  rating: number;
  quote: string;
}

const AUTOPLAY_MS = 6500;

export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const [[index, direction], setPage] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);

  const total = items.length;

  useEffect(() => {
    if (paused || total <= 1) return;
    const id = window.setInterval(() => {
      setPage(([curr]) => [(curr + 1) % total, 1]);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, total]);

  if (total === 0) return null;

  const current = items[index];
  const paginate = (dir: number) =>
    setPage(([curr]) => [(curr + dir + total) % total, dir]);

  return (
    <div
      className="relative mx-auto max-w-4xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Brillo ambiental suave detrás de la tarjeta */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-r from-brand-400/20 via-teal-300/15 to-sky-400/20 blur-3xl dark:from-brand-500/15 dark:to-sky-500/15"
      />

      <div className="card-surface relative overflow-hidden p-8 sm:p-12 lg:p-14">
        {/* Barra de progreso de auto-avance */}
        {!paused && total > 1 && (
          <motion.div
            key={`progress-${index}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
            className="absolute left-0 right-0 top-0 h-1 origin-left bg-gradient-to-r from-brand-500 to-teal-400"
          />
        )}

        <Quote
          className="pointer-events-none absolute right-8 top-8 h-24 w-24 text-brand-500/[0.07] dark:text-brand-400/[0.08]"
          aria-hidden="true"
        />

        <div className="min-h-[220px] sm:min-h-[200px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 40 : -40, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: direction > 0 ? -40 : 40, filter: "blur(4px)" }}
              transition={{ duration: 0.45, ease: EASE_PREMIUM }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="flex items-center gap-1 text-amber-400"
                  aria-label={`Calificación ${current.rating} de 5`}
                >
                  {Array.from({ length: current.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Paciente verificado · {current.specialtyName}
                </span>
              </div>

              <blockquote className="font-serif text-2xl italic leading-snug text-slate-800 sm:text-3xl sm:leading-relaxed dark:text-slate-100">
                “{current.quote}”
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-teal-700 font-display text-sm font-bold text-white shadow-md shadow-brand-600/20">
                    {current.patientName
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="font-display font-bold text-slate-900 dark:text-white">
                      {current.patientName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Atención en {current.specialtyName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => paginate(-1)}
                    aria-label="Testimonio anterior"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-slate-700 shadow-sm transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => paginate(1)}
                    aria-label="Siguiente testimonio"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-slate-700 shadow-sm transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Indicadores */}
      <div className="mt-6 flex justify-center gap-2.5">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPage([idx, idx > index ? 1 : -1])}
            aria-label={`Ver testimonio ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === index
                ? "w-9 bg-gradient-to-r from-brand-500 to-teal-400"
                : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
