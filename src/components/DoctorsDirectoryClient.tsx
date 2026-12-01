"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Search, Stethoscope, Award } from "lucide-react";
import { SHORT_DAY_NAMES } from "@/lib/slots";
import { EASE_PREMIUM } from "./MotionPrimitives";

export interface DirectoryDoctor {
  id: string;
  firstName: string;
  lastName: string;
  licenseNumber: string;
  officeRoom: string;
  yearsExperience: number;
  bio: string;
  specialty: {
    id: string;
    slug: string;
    name: string;
  };
  schedules: Array<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }>;
}

const AVATAR_GRADIENTS = [
  "from-brand-500 to-teal-700",
  "from-sky-500 to-blue-700",
  "from-emerald-500 to-teal-700",
  "from-indigo-500 to-violet-700",
  "from-rose-500 to-pink-700",
  "from-amber-500 to-orange-600",
];

export function DoctorsDirectoryClient({
  doctors,
  initialSpecialtySlug,
}: {
  doctors: DirectoryDoctor[];
  initialSpecialtySlug?: string;
}) {
  const [search, setSearch] = useState("");
  const [selectedSlug, setSelectedSlug] = useState(initialSpecialtySlug || "all");

  const specialties = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of doctors) {
      map.set(d.specialty.slug, d.specialty.name);
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [doctors]);

  const filtered = useMemo(() => {
    return doctors.filter((d) => {
      const matchSpec =
        selectedSlug === "all" || d.specialty.slug === selectedSlug;
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        `${d.firstName} ${d.lastName}`.toLowerCase().includes(q) ||
        d.specialty.name.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q);
      return matchSpec && matchQuery;
    });
  }, [doctors, selectedSlug, search]);

  return (
    <div className="space-y-8">
      {/* Buscador + chips de filtro */}
      <div className="card-surface space-y-4 p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre del profesional, especialidad o matrícula..."
            className="input-field pl-11"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSlug("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedSlug === "all"
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300"
            }`}
          >
            Todas ({doctors.length})
          </button>
          {specialties.map(([slug, name]) => (
            <button
              key={slug}
              type="button"
              onClick={() => setSelectedSlug(slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedSlug === slug
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {/* Grilla animada */}
      {filtered.length === 0 ? (
        <div className="card-surface p-12 text-center text-sm text-slate-500">
          No se encontraron profesionales con los criterios seleccionados.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc, idx) => {
            const initials = `${doc.firstName[0] || ""}${doc.lastName[0] || ""}`;
            const gradient = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
            const groupedDays = doc.schedules
              .map((s) => SHORT_DAY_NAMES[s.dayOfWeek])
              .filter((v, i, arr) => arr.indexOf(v) === i)
              .join(", ");
            const firstWindow = doc.schedules[0];

            return (
              <motion.article
                key={doc.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.04, ease: EASE_PREMIUM }}
                className="card-interactive group flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} font-display text-xl font-extrabold text-white shadow-lg transition-transform duration-300 group-hover:scale-105`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                        <Stethoscope className="h-3 w-3" />
                        {doc.specialty.name}
                      </span>
                      <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                        Dr/a. {doc.firstName} {doc.lastName}
                      </h2>
                      <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Award className="h-3 w-3 text-brand-500" />
                        {doc.licenseNumber} · {doc.yearsExperience} años exp.
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {doc.bio}
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t border-slate-200/70 pt-4 dark:border-white/[0.08]">
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-brand-500" />
                      <span>{doc.officeRoom}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-brand-500" />
                      <span>
                        {groupedDays || "Consultar agenda"}
                        {firstWindow
                          ? ` · ${firstWindow.startTime} a ${firstWindow.endTime} hs`
                          : ""}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/panel/paciente?doctorId=${doc.id}&specialtyId=${doc.specialty.id}`}
                    className="btn-primary w-full py-2.5 text-xs"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Solicitar turno online
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
