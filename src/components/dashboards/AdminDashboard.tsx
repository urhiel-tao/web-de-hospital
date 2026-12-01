"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CalendarPlus,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
  CheckCircle2,
  XCircle,
  Sparkles,
  Stethoscope,
  Plus,
} from "lucide-react";
import {
  APPOINTMENT_STATUS_META,
  formatDateAR,
  formatDateTimeAR,
  formatTimeAR,
} from "@/lib/slots";
import {
  AnimatedCounter,
  EASE_PREMIUM,
} from "@/components/MotionPrimitives";
import { MonthlyCalendar, toDateKey } from "./MonthlyCalendar";

interface AdminAppointment {
  id: string;
  date: string;
  endTime: string;
  status: string;
  reason: string | null;
  adminNotes: string | null;
  specialty: { id: string; name: string };
  doctor: {
    id: string;
    officeRoom: string;
    user: { firstName: string; lastName: string };
  };
  patient: {
    id: string;
    dni: string;
    insuranceProvider: string | null;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string | null;
    };
  };
}

interface AdminPatient {
  id: string;
  dni: string;
  insuranceProvider: string | null;
  insurancePlan: string | null;
  bloodType: string | null;
  reminderChannel: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  _count: { appointments: number; medicalRecords: number };
}

interface AdminDoctor {
  id: string;
  specialtyId: string;
  officeRoom: string;
  licenseNumber: string;
  specialty: { id: string; name: string };
  user: { firstName: string; lastName: string };
  schedules: Array<{ dayOfWeek: number; startTime: string; endTime: string }>;
}

interface AuditLogItem {
  id: string;
  action: string;
  resource: string;
  resourceId: string | null;
  userRole: string | null;
  ipAddress: string | null;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string } | null;
}

type AdminTab = "calendario" | "turnos" | "pacientes" | "auditoria";

export function AdminDashboard({ adminName }: { adminName: string }) {
  const [tab, setTab] = useState<AdminTab>("calendario");
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [patients, setPatients] = useState<AdminPatient[]>([]);
  const [doctors, setDoctors] = useState<AdminDoctor[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Estado del calendario mensual interactivo
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    toDateKey(new Date())
  );
  const [calendarDoctorId, setCalendarDoctorId] = useState("all");
  const [dayAvailableSlots, setDayAvailableSlots] = useState<
    Array<{ time: string; iso: string; available: boolean }>
  >([]);
  const [daySlotsLoading, setDaySlotsLoading] = useState(false);

  // Filtros historial y pacientes
  const [apptSearch, setApptSearch] = useState("");
  const [apptStatusFilter, setApptStatusFilter] = useState("ALL");
  const [patientSearch, setPatientSearch] = useState("");

  // Modal crear turno
  const [createOpen, setCreateOpen] = useState(false);
  const [newAppt, setNewAppt] = useState({
    patientId: "",
    doctorId: "",
    date: toDateKey(new Date()),
    slotIso: "",
    reason: "",
    adminNotes: "",
  });
  const [newSlots, setNewSlots] = useState<
    Array<{ time: string; iso: string; available: boolean }>
  >([]);
  const [saving, setSaving] = useState(false);

  // Modal reprogramar
  const [rescheduleAppt, setRescheduleAppt] = useState<AdminAppointment | null>(
    null
  );
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlots, setRescheduleSlots] = useState<
    Array<{ time: string; iso: string; available: boolean }>
  >([]);
  const [rescheduleSlotIso, setRescheduleSlotIso] = useState("");

  const notify = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [apptsRes, patsRes, docsRes, logsRes] = await Promise.all([
        fetch("/api/appointments"),
        fetch("/api/patients"),
        fetch("/api/doctors"),
        fetch("/api/admin/audit-logs"),
      ]);

      if (apptsRes.ok) {
        const d = await apptsRes.json();
        setAppointments(d.appointments || []);
      }
      if (patsRes.ok) {
        const d = await patsRes.json();
        setPatients(d.patients || []);
      }
      if (docsRes.ok) {
        const d = await docsRes.json();
        setDoctors(d.doctors || []);
      }
      if (logsRes.ok) {
        const d = await logsRes.json();
        setAuditLogs(d.logs || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Al seleccionar médico + día en el calendario mensual, cargar turnos asignables
  const activeDoctorForDay = useMemo(() => {
    if (calendarDoctorId !== "all") {
      return doctors.find((d) => d.id === calendarDoctorId) || null;
    }
    return doctors[0] || null;
  }, [calendarDoctorId, doctors]);

  useEffect(() => {
    if (!activeDoctorForDay || !selectedDateKey) {
      setDayAvailableSlots([]);
      return;
    }
    let cancelled = false;
    setDaySlotsLoading(true);
    fetch(
      `/api/doctors/${activeDoctorForDay.id}/slots?date=${selectedDateKey}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setDayAvailableSlots(d.slots || []);
      })
      .catch(() => {
        if (!cancelled) setDayAvailableSlots([]);
      })
      .finally(() => {
        if (!cancelled) setDaySlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeDoctorForDay, selectedDateKey, appointments]);

  // Slots en el modal de crear turno
  useEffect(() => {
    if (!createOpen || !newAppt.doctorId || !newAppt.date) {
      setNewSlots([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/doctors/${newAppt.doctorId}/slots?date=${newAppt.date}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setNewSlots(d.slots || []);
      })
      .catch(() => {
        if (!cancelled) setNewSlots([]);
      });
    return () => {
      cancelled = true;
    };
  }, [createOpen, newAppt.doctorId, newAppt.date]);

  // Slots en modal reprogramar
  useEffect(() => {
    if (!rescheduleAppt || !rescheduleDate) {
      setRescheduleSlots([]);
      return;
    }
    fetch(
      `/api/doctors/${rescheduleAppt.doctor.id}/slots?date=${rescheduleDate}`
    )
      .then((r) => r.json())
      .then((d) => {
        setRescheduleSlots(d.slots || []);
        setRescheduleSlotIso("");
      })
      .catch(() => setRescheduleSlots([]));
  }, [rescheduleAppt, rescheduleDate]);

  // Conteo de turnos por fecha para las casillas del calendario
  const countsByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of appointments) {
      if (a.status === "CANCELLED") continue;
      if (calendarDoctorId !== "all" && a.doctor.id !== calendarDoctorId) {
        continue;
      }
      const key = toDateKey(new Date(a.date));
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [appointments, calendarDoctorId]);

  // Turnos del día seleccionado
  const selectedDayAppointments = useMemo(() => {
    return appointments
      .filter((a) => {
        if (calendarDoctorId !== "all" && a.doctor.id !== calendarDoctorId) {
          return false;
        }
        return toDateKey(new Date(a.date)) === selectedDateKey;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [appointments, calendarDoctorId, selectedDateKey]);

  const activeWeekdays = useMemo(() => {
    if (!activeDoctorForDay) return undefined;
    return activeDoctorForDay.schedules.map((s) => s.dayOfWeek);
  }, [activeDoctorForDay]);

  const openQuickAssign = (doctorId: string, slotIso: string) => {
    setNewAppt({
      patientId: patients[0]?.id || "",
      doctorId,
      date: selectedDateKey,
      slotIso,
      reason: "",
      adminNotes: "",
    });
    setCreateOpen(true);
  };

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === newAppt.doctorId);
    if (!doc || !newAppt.patientId || !newAppt.slotIso) {
      notify("err", "Completá paciente, médico y horario disponible.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: newAppt.patientId,
          doctorId: newAppt.doctorId,
          specialtyId: doc.specialtyId,
          date: newAppt.slotIso,
          reason: newAppt.reason,
          adminNotes: newAppt.adminNotes,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        notify("err", d.error || "No se pudo crear el turno.");
        return;
      }
      notify("ok", "Turno asignado correctamente y recordatorio programado.");
      setCreateOpen(false);
      await fetchAll();
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm("¿Confirmás la cancelación de este turno?")) return;
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CANCEL",
        cancellationReason: "Cancelado por administración",
      }),
    });
    if (res.ok) {
      notify("ok", "Turno cancelado.");
      fetchAll();
    }
  };

  const handleRescheduleConfirm = async () => {
    if (!rescheduleAppt || !rescheduleSlotIso) return;
    const res = await fetch(`/api/appointments/${rescheduleAppt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "RESCHEDULE",
        date: rescheduleSlotIso,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      notify("ok", "Turno reprogramado correctamente.");
      setRescheduleAppt(null);
      fetchAll();
    } else {
      notify("err", d.error || "Error al reprogramar.");
    }
  };

  const filteredAppointments = useMemo(() => {
    const q = apptSearch.trim().toLowerCase();
    return appointments.filter((a) => {
      if (apptStatusFilter !== "ALL" && a.status !== apptStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        `${a.patient.user.firstName} ${a.patient.user.lastName}`
          .toLowerCase()
          .includes(q) ||
        a.patient.dni.includes(q) ||
        `${a.doctor.user.firstName} ${a.doctor.user.lastName}`
          .toLowerCase()
          .includes(q) ||
        a.specialty.name.toLowerCase().includes(q)
      );
    });
  }, [appointments, apptSearch, apptStatusFilter]);

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        `${p.user.firstName} ${p.user.lastName}`.toLowerCase().includes(q) ||
        p.dni.includes(q) ||
        p.user.email.toLowerCase().includes(q) ||
        (p.insuranceProvider || "").toLowerCase().includes(q)
    );
  }, [patients, patientSearch]);

  const activeAppointmentsCount = appointments.filter(
    (a) => a.status === "SCHEDULED" || a.status === "CONFIRMED"
  ).length;

  const freeSlots = dayAvailableSlots.filter((s) => s.available);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_PREMIUM }}
      className="mx-auto max-w-7xl space-y-7 px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Cabecera hero del panel */}
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 bg-gradient-to-br from-[#061822] via-[#08222F] to-brand-950 p-7 text-white shadow-soft-lg sm:p-8 dark:border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-400/25 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Panel Administrativo
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Gestión Hospitalaria ·{" "}
              <span className="font-serif font-normal italic text-brand-300">
                {adminName}
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Seleccioná cualquier día del mes para ver los turnos agendados y
              asignar nuevos horarios en un clic.
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setNewAppt({
                patientId: patients[0]?.id || "",
                doctorId: activeDoctorForDay?.id || "",
                date: selectedDateKey,
                slotIso: "",
                reason: "",
                adminNotes: "",
              });
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-brand-50 sm:self-auto"
          >
            <CalendarPlus className="h-4 w-4 text-brand-600" />
            Nuevo Turno
          </motion.button>
        </div>

        {/* KPIs animados */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Pacientes", val: patients.length, icon: Users },
            {
              label: "Turnos activos",
              val: activeAppointmentsCount,
              icon: Calendar,
            },
            { label: "Profesionales", val: doctors.length, icon: Stethoscope },
            {
              label: "Eventos auditados",
              val: auditLogs.length,
              icon: ShieldCheck,
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    {kpi.label}
                  </span>
                  <Icon className="h-4 w-4 text-brand-300" />
                </div>
                <p className="mt-1 font-display text-2xl font-extrabold text-white">
                  <AnimatedCounter target={kpi.val} duration={900} />
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Toast animado */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-semibold shadow-soft ${
              feedback.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            ) : (
              <XCircle className="h-5 w-5 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pestañas con indicador animado layoutId */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/70 bg-white/70 p-1.5 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.03]">
        {[
          { key: "calendario", label: "Calendario Mensual", icon: Calendar },
          { key: "turnos", label: "Historial de Turnos", icon: Clock },
          { key: "pacientes", label: "Pacientes", icon: Users },
          { key: "auditoria", label: "Auditoría", icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as AdminTab)}
              className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="admin-tab-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-brand-600 to-teal-500 shadow-sm"
                />
              )}
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="card-surface flex items-center justify-center gap-2.5 p-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
          Cargando gestión hospitalaria...
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* TAB 1: CALENDARIO MENSUAL + PANEL DE TURNOS Y HORARIOS ASIGNABLES */}
          {tab === "calendario" && (
            <motion.div
              key="tab-cal"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="space-y-5"
            >
              {/* Filtro de médico */}
              <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  <Stethoscope className="h-4 w-4 text-brand-500" />
                  <span>Filtrar agenda por profesional:</span>
                </div>
                <select
                  value={calendarDoctorId}
                  onChange={(e) => setCalendarDoctorId(e.target.value)}
                  className="input-field py-2 text-xs sm:w-80"
                >
                  <option value="all">
                    Todos los médicos (disponibilidad de{" "}
                    {doctors[0]
                      ? `Dr/a. ${doctors[0].user.lastName}`
                      : "agenda"}
                    )
                  </option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      Dr/a. {d.user.firstName} {d.user.lastName} ·{" "}
                      {d.specialty.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Izquierda: Casillas del mes */}
                <div className="lg:col-span-7">
                  <MonthlyCalendar
                    title="Calendario de Gestión"
                    selectedDateKey={selectedDateKey}
                    onSelectDateKey={setSelectedDateKey}
                    countsByDate={countsByDate}
                    activeWeekdays={activeWeekdays}
                  />
                </div>

                {/* Derecha: Panel animado del día seleccionado */}
                <div className="lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${selectedDateKey}-${calendarDoctorId}`}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.28, ease: EASE_PREMIUM }}
                      className="card-surface flex h-full flex-col justify-between space-y-6 p-6"
                    >
                      <div className="space-y-6">
                        {/* Encabezado del día */}
                        <div className="flex items-center justify-between border-b border-slate-200/70 pb-4 dark:border-white/[0.08]">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                              Día seleccionado
                            </p>
                            <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                              {formatDateAR(`${selectedDateKey}T12:00:00`)}
                            </h3>
                          </div>
                          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                            {selectedDayAppointments.length}{" "}
                            {selectedDayAppointments.length === 1
                              ? "turno"
                              : "turnos"}
                          </span>
                        </div>

                        {/* 1. Turnos existentes ese día */}
                        <div>
                          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Turnos ya agendados
                          </p>
                          {selectedDayAppointments.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500 dark:border-white/10">
                              No hay turnos reservados para este día.
                            </div>
                          ) : (
                            <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                              {selectedDayAppointments.map((a, idx) => {
                                const meta = APPOINTMENT_STATUS_META[
                                  a.status
                                ] || {
                                  label: a.status,
                                  badgeClass: "bg-slate-100 text-slate-700",
                                };
                                const canEdit =
                                  a.status === "SCHEDULED" ||
                                  a.status === "CONFIRMED";
                                return (
                                  <motion.div
                                    key={a.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.04 }}
                                    className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-display text-sm font-extrabold text-brand-600 dark:text-brand-300">
                                        {formatTimeAR(a.date)} hs
                                      </span>
                                      <span
                                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                                      >
                                        {meta.label}
                                      </span>
                                    </div>
                                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                                      {a.patient.user.firstName}{" "}
                                      {a.patient.user.lastName}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      Dr/a. {a.doctor.user.lastName} ·{" "}
                                      {a.specialty.name}
                                    </p>
                                    {canEdit && (
                                      <div className="mt-2.5 flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setRescheduleAppt(a);
                                            setRescheduleDate(selectedDateKey);
                                          }}
                                          className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 shadow-sm hover:bg-brand-50 dark:bg-slate-800 dark:text-brand-300"
                                        >
                                          Reprogramar
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleCancel(a.id)}
                                          className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
                                        >
                                          Cancelar
                                        </button>
                                      </div>
                                    )}
                                  </motion.div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* 2. Horarios disponibles para asignar */}
                        <div>
                          <div className="mb-2.5 flex items-center justify-between">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Horarios libres para asignar
                            </p>
                            {activeDoctorForDay && (
                              <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                                Dr/a. {activeDoctorForDay.user.lastName}
                              </span>
                            )}
                          </div>

                          {daySlotsLoading ? (
                            <div className="flex items-center gap-2 py-3 text-xs text-slate-500">
                              <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                              Consultando horarios libres...
                            </div>
                          ) : freeSlots.length === 0 ? (
                            <p className="rounded-2xl bg-amber-50/70 p-3.5 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                              Sin horarios disponibles para{" "}
                              {activeDoctorForDay
                                ? `Dr/a. ${activeDoctorForDay.user.lastName}`
                                : "este profesional"}{" "}
                              en esta fecha. Probá otro día marcado con punto verde.
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {freeSlots.map((slot) => (
                                <motion.button
                                  key={slot.iso}
                                  type="button"
                                  whileHover={{ scale: 1.06, y: -1 }}
                                  whileTap={{ scale: 0.94 }}
                                  onClick={() =>
                                    activeDoctorForDay &&
                                    openQuickAssign(
                                      activeDoctorForDay.id,
                                      slot.iso
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-slate-950"
                                >
                                  <Plus className="h-3 w-3" />
                                  {slot.time}
                                </motion.button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: HISTORIAL DE TURNOS */}
          {tab === "turnos" && (
            <motion.div
              key="tab-turnos"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="space-y-4"
            >
              <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={apptSearch}
                    onChange={(e) => setApptSearch(e.target.value)}
                    placeholder="Buscar por paciente, DNI, médico o especialidad..."
                    className="input-field pl-11"
                  />
                </div>
                <select
                  value={apptStatusFilter}
                  onChange={(e) => setApptStatusFilter(e.target.value)}
                  className="input-field sm:w-56"
                >
                  <option value="ALL">Todos los estados</option>
                  <option value="SCHEDULED">Programados</option>
                  <option value="CONFIRMED">Confirmados</option>
                  <option value="COMPLETED">Atendidos</option>
                  <option value="NO_SHOW">Ausentes</option>
                  <option value="CANCELLED">Cancelados</option>
                </select>
              </div>

              <div className="card-surface overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200/70 bg-slate-50/80 text-xs uppercase text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02]">
                    <tr>
                      <th className="px-5 py-3.5">Fecha y hora</th>
                      <th className="px-5 py-3.5">Paciente</th>
                      <th className="px-5 py-3.5">Profesional / Esp.</th>
                      <th className="px-5 py-3.5">Estado</th>
                      <th className="px-5 py-3.5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {filteredAppointments.map((a) => {
                      const meta = APPOINTMENT_STATUS_META[a.status] || {
                        label: a.status,
                        badgeClass: "bg-slate-100 text-slate-700",
                      };
                      const canEdit =
                        a.status === "SCHEDULED" || a.status === "CONFIRMED";
                      return (
                        <tr
                          key={a.id}
                          className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                        >
                          <td className="whitespace-nowrap px-5 py-3.5 font-semibold">
                            {formatDateTimeAR(a.date)}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-bold text-slate-900 dark:text-white">
                              {a.patient.user.firstName}{" "}
                              {a.patient.user.lastName}
                            </p>
                            <p className="text-xs text-slate-500">
                              DNI {a.patient.dni} ·{" "}
                              {a.patient.insuranceProvider || "Particular"}
                            </p>
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold">
                              Dr/a. {a.doctor.user.firstName}{" "}
                              {a.doctor.user.lastName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {a.specialty.name} · {a.doctor.officeRoom}
                            </p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right">
                            {canEdit && (
                              <div className="inline-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRescheduleAppt(a);
                                    setRescheduleDate(
                                      toDateKey(new Date(a.date))
                                    );
                                  }}
                                  className="btn-secondary px-3 py-1.5 text-xs"
                                >
                                  <RefreshCw className="h-3.5 w-3.5" />
                                  Reprogramar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCancel(a.id)}
                                  className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
                                >
                                  Cancelar
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* TAB 3: PACIENTES */}
          {tab === "pacientes" && (
            <motion.div
              key="tab-pacientes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="space-y-4"
            >
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  placeholder="Buscar paciente por nombre, DNI, email u obra social..."
                  className="input-field pl-11"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredPatients.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="card-interactive space-y-3 p-5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {p.user.firstName} {p.user.lastName}
                        </h3>
                        <p className="text-xs text-slate-500">DNI {p.dni}</p>
                      </div>
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                        {p.insuranceProvider || "Particular"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {p.user.email} · {p.user.phone || "Sin teléfono"}
                    </p>
                    <div className="flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-white/[0.08]">
                      <span>{p._count.appointments} turnos</span>
                      <span>Avisos: {p.reminderChannel}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 4: AUDITORÍA */}
          {tab === "auditoria" && (
            <motion.div
              key="tab-auditoria"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="card-surface overflow-x-auto"
            >
              <div className="border-b border-slate-200/70 p-4 text-xs text-slate-500 dark:border-white/[0.08]">
                Registro inmutable de accesos a historias clínicas, inicios de
                sesión y modificaciones de turnos.
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200/70 bg-slate-50/80 uppercase text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02]">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Usuario</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Acción</th>
                    <th className="px-4 py-3">Recurso</th>
                    <th className="px-4 py-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="whitespace-nowrap px-4 py-2.5 text-slate-500">
                        {formatDateTimeAR(log.createdAt)}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">
                        {log.user
                          ? `${log.user.firstName} ${log.user.lastName}`
                          : "Sistema"}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-bold dark:bg-white/10">
                          {log.userRole || "-"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-brand-600 dark:text-brand-400">
                        {log.action}
                      </td>
                      <td className="px-4 py-2.5">{log.resource}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">
                        {log.ipAddress || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Modal Spring: Crear / Asignar Turno */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleCreateAppointment}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.25, ease: EASE_PREMIUM }}
              className="card-surface w-full max-w-lg space-y-4 p-6 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  Asignar Nuevo Turno
                </h3>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Paciente *
                </label>
                <select
                  value={newAppt.patientId}
                  onChange={(e) =>
                    setNewAppt({ ...newAppt, patientId: e.target.value })
                  }
                  className="input-field"
                  required
                >
                  <option value="">Seleccioná un paciente</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.user.lastName}, {p.user.firstName} (DNI {p.dni})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Médico *
                  </label>
                  <select
                    value={newAppt.doctorId}
                    onChange={(e) =>
                      setNewAppt({
                        ...newAppt,
                        doctorId: e.target.value,
                        slotIso: "",
                      })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">Seleccioná médico</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        Dr/a. {d.user.firstName} {d.user.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    min={toDateKey(new Date())}
                    value={newAppt.date}
                    onChange={(e) =>
                      setNewAppt({
                        ...newAppt,
                        date: e.target.value,
                        slotIso: "",
                      })
                    }
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                  Horario disponible *
                </label>
                {newSlots.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Sin horarios disponibles para esa fecha.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {newSlots.map((s) => (
                      <button
                        key={s.iso}
                        type="button"
                        disabled={!s.available}
                        onClick={() =>
                          setNewAppt({ ...newAppt, slotIso: s.iso })
                        }
                        className={`rounded-xl border py-2 text-xs font-bold transition ${
                          newAppt.slotIso === s.iso
                            ? "border-brand-600 bg-brand-600 text-white shadow-sm"
                            : s.available
                              ? "border-slate-200 hover:border-brand-500 dark:border-white/10"
                              : "cursor-not-allowed opacity-35 line-through"
                        }`}
                      >
                        {s.time}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                  Motivo / Notas
                </label>
                <input
                  type="text"
                  value={newAppt.reason}
                  onChange={(e) =>
                    setNewAppt({ ...newAppt, reason: e.target.value })
                  }
                  placeholder="Ej. Control, derivación, estudios..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || !newAppt.slotIso}
                  className="btn-primary"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirmar turno
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Spring: Reprogramar */}
      <AnimatePresence>
        {rescheduleAppt && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="card-surface w-full max-w-md space-y-4 p-6"
            >
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                Reprogramar turno
              </h3>
              <p className="text-xs text-slate-500">
                {rescheduleAppt.patient.user.firstName}{" "}
                {rescheduleAppt.patient.user.lastName} · Dr/a.{" "}
                {rescheduleAppt.doctor.user.lastName}
              </p>

              <input
                type="date"
                min={toDateKey(new Date())}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="input-field"
              />

              <div className="grid grid-cols-3 gap-2">
                {rescheduleSlots.map((s) => (
                  <button
                    key={s.iso}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setRescheduleSlotIso(s.iso)}
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      rescheduleSlotIso === s.iso
                        ? "border-brand-600 bg-brand-600 text-white"
                        : s.available
                          ? "border-slate-200 hover:border-brand-500 dark:border-white/10"
                          : "cursor-not-allowed opacity-35 line-through"
                    }`}
                  >
                    {s.time}
                  </button>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRescheduleAppt(null)}
                  className="btn-secondary"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  disabled={!rescheduleSlotIso}
                  onClick={handleRescheduleConfirm}
                  className="btn-primary"
                >
                  Guardar cambio
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
