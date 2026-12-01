"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FilePlus2,
  Loader2,
  Lock,
  Plus,
  Save,
  Trash2,
  UserCheck,
  UserX,
  AlertTriangle,
  X,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import {
  APPOINTMENT_STATUS_META,
  DAY_NAMES,
  formatDateAR,
  formatDateTimeAR,
  formatTimeAR,
} from "@/lib/slots";
import { AnimatedCounter, EASE_PREMIUM } from "@/components/MotionPrimitives";
import { MonthlyCalendar, toDateKey } from "./MonthlyCalendar";

interface DoctorAppointment {
  id: string;
  date: string;
  status: string;
  reason: string | null;
  specialty: { name: string };
  patient: {
    id: string;
    dni: string;
    insuranceProvider: string | null;
    bloodType: string | null;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string | null;
    };
  };
  medicalRecord: {
    id: string;
    diagnosis: string;
    indications: string;
    prescription: string;
    clinicalNotes?: string;
    followUpDate: string | null;
  } | null;
}

interface PatientFullFile {
  id: string;
  dni: string;
  bloodType: string | null;
  insuranceProvider: string | null;
  insurancePlan: string | null;
  allergies: string | null;
  medicalHistory: string | null;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  medicalRecords: Array<{
    id: string;
    appointmentDate: string;
    doctorName: string;
    specialtyName: string;
    diagnosis: string;
    indications: string;
    prescription: string;
    clinicalNotes: string;
  }>;
}

interface ScheduleRow {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  isActive: boolean;
}

export function DoctorDashboard({
  doctorName,
  specialtyName,
}: {
  doctorName: string;
  specialtyName: string;
}) {
  const [tab, setTab] = useState<"agenda" | "horarios">("agenda");
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [schedules, setSchedules] = useState<ScheduleRow[]>([]);
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    toDateKey(new Date())
  );
  const [showAllList, setShowAllList] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Modal Ficha Clínica
  const [activeAppt, setActiveAppt] = useState<DoctorAppointment | null>(null);
  const [patientFile, setPatientFile] = useState<PatientFullFile | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [clinicalForm, setClinicalForm] = useState({
    diagnosis: "",
    indications: "",
    prescription: "",
    clinicalNotes: "",
    followUpDate: "",
    markAsCompleted: true,
  });
  const [saving, setSaving] = useState(false);

  const notify = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptsRes, schedRes] = await Promise.all([
        fetch("/api/appointments"),
        fetch("/api/doctor/schedules"),
      ]);
      if (apptsRes.ok) {
        const d = await apptsRes.json();
        setAppointments(d.appointments || []);
      }
      if (schedRes.ok) {
        const d = await schedRes.json();
        setSchedules(
          (d.schedules || []).map((s: ScheduleRow) => ({
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime,
            endTime: s.endTime,
            slotMinutes: s.slotMinutes,
            isActive: s.isActive,
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openPatientModal = async (appt: DoctorAppointment) => {
    setActiveAppt(appt);
    setClinicalForm({
      diagnosis: appt.medicalRecord?.diagnosis || "",
      indications: appt.medicalRecord?.indications || "",
      prescription: appt.medicalRecord?.prescription || "",
      clinicalNotes: appt.medicalRecord?.clinicalNotes || "",
      followUpDate: appt.medicalRecord?.followUpDate
        ? appt.medicalRecord.followUpDate.split("T")[0]
        : "",
      markAsCompleted: true,
    });

    setFileLoading(true);
    try {
      const res = await fetch(`/api/patients/${appt.patient.id}`);
      if (res.ok) {
        const d = await res.json();
        setPatientFile(d.patient);
      }
    } finally {
      setFileLoading(false);
    }
  };

  const handleUpdateStatus = async (
    id: string,
    status: "COMPLETED" | "NO_SHOW"
  ) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "STATUS", status }),
    });
    if (res.ok) {
      notify(
        "ok",
        status === "COMPLETED"
          ? "Turno marcado como atendido."
          : "Turno marcado como ausente."
      );
      fetchData();
    } else {
      const d = await res.json();
      notify("err", d.error || "Error al actualizar estado.");
    }
  };

  const handleSaveMedicalRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAppt) return;
    setSaving(true);
    try {
      const res = await fetch("/api/medical-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId: activeAppt.id,
          ...clinicalForm,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        notify("err", d.error || "No se pudo guardar la evolución.");
        return;
      }
      notify("ok", "Diagnóstico, indicaciones y receta guardados (AES-256).");
      setActiveAppt(null);
      fetchData();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSchedules = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/doctor/schedules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedules }),
      });
      const d = await res.json();
      if (res.ok) {
        notify("ok", "Horarios de atención actualizados correctamente.");
        fetchData();
      } else {
        notify("err", d.error || "No se pudieron guardar los horarios.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Mapa de conteos por día para el calendario mensual
  const countsByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of appointments) {
      if (a.status === "CANCELLED") continue;
      const key = toDateKey(new Date(a.date));
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [appointments]);

  const activeWeekdays = useMemo(
    () => schedules.filter((s) => s.isActive).map((s) => s.dayOfWeek),
    [schedules]
  );

  const selectedDayAppointments = useMemo(() => {
    const list = showAllList
      ? appointments
      : appointments.filter(
          (a) => toDateKey(new Date(a.date)) === selectedDateKey
        );
    return [...list].sort((a, b) => a.date.localeCompare(b.date));
  }, [appointments, selectedDateKey, showAllList]);

  const todayKey = toDateKey(new Date());
  const todayCount = countsByDate[todayKey] || 0;
  const completedCount = appointments.filter(
    (a) => a.status === "COMPLETED"
  ).length;
  const pendingCount = appointments.filter(
    (a) => a.status === "SCHEDULED" || a.status === "CONFIRMED"
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_PREMIUM }}
      className="mx-auto max-w-7xl space-y-7 px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Cabecera hero profesional */}
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 bg-gradient-to-br from-[#061822] via-[#0B2532] to-brand-950 p-7 text-white shadow-soft-lg sm:p-8 dark:border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-400/25 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-200">
              <Stethoscope className="h-3.5 w-3.5" />
              Panel Profesional · {specialtyName}
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Dr/a.{" "}
              <span className="font-serif font-normal italic text-brand-300">
                {doctorName}
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Navegá por las casillas del mes para consultar tus turnos, abrir
              fichas clínicas encriptadas y gestionar tu disponibilidad.
            </p>
          </div>

          <div className="flex gap-2 rounded-2xl border border-white/10 bg-white/[0.06] p-1.5 backdrop-blur-md">
            {[
              { key: "agenda", label: "Mi Agenda", icon: Calendar },
              { key: "horarios", label: "Mis Horarios", icon: Clock },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key as "agenda" | "horarios")}
                  className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    active ? "text-slate-950" : "text-slate-200 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="doctor-tab-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-xl bg-white shadow-sm"
                    />
                  )}
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-3 gap-3">
          {[
            { label: "Turnos hoy", val: todayCount },
            { label: "Pendientes", val: pendingCount },
            { label: "Atendidos", val: completedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                {stat.label}
              </span>
              <p className="mt-1 font-display text-2xl font-extrabold text-white">
                <AnimatedCounter target={stat.val} duration={800} />
              </p>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-semibold ${
              feedback.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
            }`}
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{feedback.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="card-surface flex items-center justify-center gap-2.5 p-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
          Cargando agenda profesional...
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {tab === "agenda" ? (
            <motion.div
              key="doc-agenda"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="grid gap-6 lg:grid-cols-12"
            >
              {/* Calendario mensual */}
              <div className="lg:col-span-6">
                <MonthlyCalendar
                  title="Agenda Mensual"
                  selectedDateKey={selectedDateKey}
                  onSelectDateKey={(key) => {
                    setSelectedDateKey(key);
                    setShowAllList(false);
                  }}
                  countsByDate={countsByDate}
                  activeWeekdays={activeWeekdays}
                />
              </div>

              {/* Panel animado de turnos del día seleccionado */}
              <div className="lg:col-span-6">
                <div className="card-surface flex h-full flex-col p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4 dark:border-white/[0.08]">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                        {showAllList ? "Vista completa" : "Turnos del día"}
                      </p>
                      <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                        {showAllList
                          ? `Todos tus turnos (${appointments.length})`
                          : formatDateAR(`${selectedDateKey}T12:00:00`)}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAllList((v) => !v)}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      {showAllList ? "Ver solo día seleccionado" : "Ver todos"}
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${selectedDateKey}-${showAllList}`}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                      className="flex-1 space-y-3 overflow-y-auto"
                    >
                      {selectedDayAppointments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-14 text-center dark:border-white/10">
                          <Sparkles className="mb-2 h-6 w-6 text-brand-400" />
                          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Día libre sin pacientes agendados
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Seleccioná otra casilla con badge numérico para ver
                            tus consultas.
                          </p>
                        </div>
                      ) : (
                        selectedDayAppointments.map((appt, idx) => {
                          const meta = APPOINTMENT_STATUS_META[appt.status] || {
                            label: appt.status,
                            badgeClass: "bg-slate-100 text-slate-700",
                          };
                          return (
                            <motion.div
                              key={appt.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.04 }}
                              className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4 transition hover:border-brand-300 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-brand-500/40"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="rounded-lg bg-brand-600 px-2.5 py-1 font-display text-xs font-extrabold text-white">
                                    {showAllList
                                      ? formatDateTimeAR(appt.date)
                                      : `${formatTimeAR(appt.date)} hs`}
                                  </span>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                                  >
                                    {meta.label}
                                  </span>
                                </div>
                                {appt.medicalRecord && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    <Lock className="h-3 w-3" /> Evolución
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-2.5 font-display text-base font-bold text-slate-900 dark:text-white">
                                {appt.patient.user.firstName}{" "}
                                {appt.patient.user.lastName}
                              </h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                DNI {appt.patient.dni} ·{" "}
                                {appt.patient.insuranceProvider || "Particular"}
                                {appt.patient.bloodType
                                  ? ` · Grupo ${appt.patient.bloodType}`
                                  : ""}
                              </p>
                              {appt.reason && (
                                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                                  Motivo: {appt.reason}
                                </p>
                              )}

                              <div className="mt-3.5 flex flex-wrap gap-2">
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.96 }}
                                  onClick={() => openPatientModal(appt)}
                                  className="btn-primary py-2 text-xs"
                                >
                                  <FilePlus2 className="h-3.5 w-3.5" />
                                  Ficha y Diagnóstico
                                </motion.button>
                                {appt.status !== "COMPLETED" &&
                                  appt.status !== "CANCELLED" && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateStatus(
                                            appt.id,
                                            "COMPLETED"
                                          )
                                        }
                                        className="btn-secondary py-2 text-xs text-emerald-700 dark:text-emerald-300"
                                      >
                                        <UserCheck className="h-3.5 w-3.5" />
                                        Atendido
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateStatus(appt.id, "NO_SHOW")
                                        }
                                        className="btn-secondary py-2 text-xs text-amber-700 dark:text-amber-300"
                                      >
                                        <UserX className="h-3.5 w-3.5" />
                                        Ausente
                                      </button>
                                    </>
                                  )}
                              </div>
                            </motion.div>
                          );
                        })
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          ) : (
            /* TAB HORARIOS */
            <motion.div
              key="doc-horarios"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="card-surface space-y-5 p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    Configurar Horarios Disponibles
                  </h2>
                  <p className="text-xs text-slate-500">
                    Estos horarios habilitan automáticamente los turnos en el
                    calendario mensual de pacientes y administración.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSchedules([
                      ...schedules,
                      {
                        dayOfWeek: 1,
                        startTime: "09:00",
                        endTime: "13:00",
                        slotMinutes: 30,
                        isActive: true,
                      },
                    ])
                  }
                  className="btn-secondary text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Agregar franja
                </button>
              </div>

              <div className="space-y-3">
                {schedules.map((row, idx) => (
                  <motion.div
                    key={idx}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:grid-cols-12 dark:border-white/[0.08] dark:bg-white/[0.02]"
                  >
                    <div className="sm:col-span-3">
                      <select
                        value={row.dayOfWeek}
                        onChange={(e) => {
                          const next = [...schedules];
                          next[idx] = {
                            ...row,
                            dayOfWeek: Number(e.target.value),
                          };
                          setSchedules(next);
                        }}
                        className="input-field py-2 text-xs"
                      >
                        {DAY_NAMES.map((name, dayIdx) => (
                          <option key={dayIdx} value={dayIdx}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="time"
                        value={row.startTime}
                        onChange={(e) => {
                          const next = [...schedules];
                          next[idx] = { ...row, startTime: e.target.value };
                          setSchedules(next);
                        }}
                        className="input-field py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="time"
                        value={row.endTime}
                        onChange={(e) => {
                          const next = [...schedules];
                          next[idx] = { ...row, endTime: e.target.value };
                          setSchedules(next);
                        }}
                        className="input-field py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <select
                        value={row.slotMinutes}
                        onChange={(e) => {
                          const next = [...schedules];
                          next[idx] = {
                            ...row,
                            slotMinutes: Number(e.target.value),
                          };
                          setSchedules(next);
                        }}
                        className="input-field py-2 text-xs"
                      >
                        {[15, 20, 30, 45, 60].map((m) => (
                          <option key={m} value={m}>
                            Cada {m} min
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:col-span-3 sm:justify-end">
                      <label className="flex items-center gap-1.5 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={row.isActive}
                          onChange={(e) => {
                            const next = [...schedules];
                            next[idx] = { ...row, isActive: e.target.checked };
                            setSchedules(next);
                          }}
                        />
                        Activo
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setSchedules(schedules.filter((_, i) => i !== idx))
                        }
                        aria-label="Eliminar franja"
                        className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveSchedules}
                className="btn-primary"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Guardar agenda semanal
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Modal Spring: Ficha Clínica Encriptada */}
      <AnimatePresence>
        {activeAppt && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="card-surface my-8 max-h-[90vh] w-full max-w-4xl overflow-y-auto p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 pb-4 dark:border-white/[0.08]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-0.5 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    <Lock className="h-3.5 w-3.5" />
                    Ficha Clínica Encriptada · Acceso Auditado
                  </span>
                  <h2 className="mt-2 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {activeAppt.patient.user.firstName}{" "}
                    {activeAppt.patient.user.lastName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    DNI {activeAppt.patient.dni} ·{" "}
                    {activeAppt.patient.insuranceProvider || "Particular"} ·{" "}
                    {formatDateTimeAR(activeAppt.date)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAppt(null)}
                  className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {fileLoading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
                  Desencriptando antecedentes y evoluciones...
                </div>
              ) : (
                <div className="mt-6 grid gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-5">
                    {patientFile?.allergies && (
                      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        <p className="flex items-center gap-1.5 font-bold uppercase">
                          <AlertTriangle className="h-4 w-4" /> Alergias
                        </p>
                        <p className="mt-1">{patientFile.allergies}</p>
                      </div>
                    )}

                    <div className="rounded-2xl bg-slate-50 p-4 text-xs dark:bg-white/[0.04]">
                      <p className="font-bold uppercase text-slate-500">
                        Antecedentes médicos
                      </p>
                      <p className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-300">
                        {patientFile?.medicalHistory ||
                          "Sin antecedentes registrados."}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-bold uppercase text-slate-500">
                        Consultas anteriores (
                        {patientFile?.medicalRecords.length || 0})
                      </p>
                      <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                        {patientFile?.medicalRecords.map((r) => (
                          <div
                            key={r.id}
                            className="rounded-2xl border border-slate-200/80 p-3 text-xs dark:border-white/[0.08]"
                          >
                            <p className="font-bold text-slate-800 dark:text-slate-200">
                              {formatDateAR(r.appointmentDate)} ·{" "}
                              {r.specialtyName}
                            </p>
                            <p className="mt-1 text-slate-600 dark:text-slate-400">
                              <strong>Dx:</strong> {r.diagnosis}
                            </p>
                            {r.clinicalNotes && (
                              <p className="mt-1 italic text-slate-500">
                                Nota: {r.clinicalNotes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveMedicalRecord}
                    className="space-y-4 lg:col-span-7"
                  >
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                        Diagnóstico clínico *
                      </label>
                      <textarea
                        rows={3}
                        value={clinicalForm.diagnosis}
                        onChange={(e) =>
                          setClinicalForm({
                            ...clinicalForm,
                            diagnosis: e.target.value,
                          })
                        }
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                        Indicaciones para el paciente *
                      </label>
                      <textarea
                        rows={3}
                        value={clinicalForm.indications}
                        onChange={(e) =>
                          setClinicalForm({
                            ...clinicalForm,
                            indications: e.target.value,
                          })
                        }
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                        Receta / Medicación
                      </label>
                      <textarea
                        rows={2}
                        value={clinicalForm.prescription}
                        onChange={(e) =>
                          setClinicalForm({
                            ...clinicalForm,
                            prescription: e.target.value,
                          })
                        }
                        placeholder="Nombre genérico, dosis, frecuencia..."
                        className="input-field"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                          Notas privadas del médico
                        </label>
                        <input
                          type="text"
                          value={clinicalForm.clinicalNotes}
                          onChange={(e) =>
                            setClinicalForm({
                              ...clinicalForm,
                              clinicalNotes: e.target.value,
                            })
                          }
                          placeholder="Solo visible para médicos"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                          Próximo control
                        </label>
                        <input
                          type="date"
                          value={clinicalForm.followUpDate}
                          onChange={(e) =>
                            setClinicalForm({
                              ...clinicalForm,
                              followUpDate: e.target.value,
                            })
                          }
                          className="input-field"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={clinicalForm.markAsCompleted}
                        onChange={(e) =>
                          setClinicalForm({
                            ...clinicalForm,
                            markAsCompleted: e.target.checked,
                          })
                        }
                      />
                      Marcar turno como Atendido al guardar
                    </label>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveAppt(null)}
                        className="btn-secondary"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-primary"
                      >
                        {saving && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        Guardar evolución encriptada
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
