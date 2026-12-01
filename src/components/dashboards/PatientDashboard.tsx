"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CalendarPlus,
  FileText,
  UserCircle,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Bell,
  Lock,
  Loader2,
  Mail,
  MessageCircle,
  Printer,
  Stethoscope,
  Sparkles,
} from "lucide-react";
import {
  APPOINTMENT_STATUS_META,
  SHORT_DAY_NAMES,
  formatDateAR,
  formatDateTimeAR,
} from "@/lib/slots";
import { INSURANCE_PROVIDERS } from "@/lib/static-data";
import { AnimatedCounter, EASE_PREMIUM } from "@/components/MotionPrimitives";
import { MonthlyCalendar, toDateKey } from "./MonthlyCalendar";

interface Specialty {
  id: string;
  name: string;
  description: string;
}

interface Doctor {
  id: string;
  officeRoom: string;
  licenseNumber: string;
  specialtyId: string;
  specialty: { id: string; name: string };
  user: { firstName: string; lastName: string };
  schedules: Array<{ dayOfWeek: number; startTime: string; endTime: string }>;
}

interface Appointment {
  id: string;
  date: string;
  status: string;
  reason: string | null;
  specialty: { id: string; name: string };
  doctor: {
    id: string;
    officeRoom: string;
    user: { firstName: string; lastName: string };
  };
  medicalRecord: {
    id: string;
    diagnosis: string;
    indications: string;
    prescription: string;
    followUpDate: string | null;
  } | null;
  reminders: Array<{
    id: string;
    channel: string;
    recipient: string;
    status: string;
    sentAt: string | null;
  }>;
}

interface MedicalRecordItem {
  id: string;
  appointmentDate: string;
  doctorName: string;
  doctorLicense: string;
  specialtyName: string;
  diagnosis: string;
  indications: string;
  prescription: string;
  followUpDate: string | null;
}

interface PatientProfileForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dni: string;
  birthDate: string;
  gender: string;
  address: string;
  city: string;
  insuranceProvider: string;
  insurancePlan: string;
  insuranceNumber: string;
  bloodType: string;
  allergies: string;
  medicalHistory: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  reminderChannel: "EMAIL" | "WHATSAPP" | "BOTH" | "NONE";
  whatsappNumber: string;
}

type TabKey = "turnos" | "nuevo" | "historial" | "perfil";

export function PatientDashboard({ userName }: { userName: string }) {
  const searchParams = useSearchParams();
  const initialDoctorId = searchParams.get("doctorId") || "";
  const initialSpecialtyId = searchParams.get("specialtyId") || "";

  const [tab, setTab] = useState<TabKey>(initialDoctorId ? "nuevo" : "turnos");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [records, setRecords] = useState<MedicalRecordItem[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [profile, setProfile] = useState<PatientProfileForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Reserva de turno con calendario mensual interactivo
  const [selectedSpecialtyId, setSelectedSpecialtyId] =
    useState(initialSpecialtyId);
  const [selectedDoctorId, setSelectedDoctorId] = useState(initialDoctorId);
  const [selectedDateKey, setSelectedDateKey] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return toDateKey(tomorrow);
  });
  const [slots, setSlots] = useState<
    Array<{ time: string; iso: string; available: boolean }>
  >([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlotIso, setSelectedSlotIso] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Reprogramación
  const [rescheduleAppt, setRescheduleAppt] = useState<Appointment | null>(
    null
  );
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlots, setRescheduleSlots] = useState<
    Array<{ time: string; iso: string; available: boolean }>
  >([]);
  const [rescheduleSlotIso, setRescheduleSlotIso] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [apptsRes, recsRes, specsRes, docsRes, profRes] = await Promise.all([
        fetch("/api/appointments"),
        fetch("/api/medical-records"),
        fetch("/api/specialties"),
        fetch("/api/doctors"),
        fetch("/api/patient/profile"),
      ]);

      if (apptsRes.ok) {
        const d = await apptsRes.json();
        setAppointments(d.appointments || []);
      }
      if (recsRes.ok) {
        const d = await recsRes.json();
        setRecords(d.records || []);
      }
      if (specsRes.ok) {
        const d = await specsRes.json();
        setSpecialties(d.specialties || []);
      }
      if (docsRes.ok) {
        const d = await docsRes.json();
        const docs: Doctor[] = d.doctors || [];
        setDoctors(docs);
        if (!selectedDoctorId && docs.length > 0) {
          setSelectedDoctorId(docs[0].id);
        }
      }
      if (profRes.ok) {
        const d = await profRes.json();
        setProfile(d.profile || null);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedDoctorId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Slots disponibles para el médico y fecha del calendario mensual
  useEffect(() => {
    if (!selectedDoctorId || !selectedDateKey) {
      setSlots([]);
      setSelectedSlotIso("");
      return;
    }

    let cancelled = false;
    setSlotsLoading(true);
    fetch(`/api/doctors/${selectedDoctorId}/slots?date=${selectedDateKey}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setSlots(data.slots || []);
          setSelectedSlotIso("");
        }
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDoctorId, selectedDateKey]);

  // Slots para reprogramar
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

  const filteredDoctors = useMemo(
    () =>
      selectedSpecialtyId
        ? doctors.filter((d) => d.specialtyId === selectedSpecialtyId)
        : doctors,
    [doctors, selectedSpecialtyId]
  );

  const selectedDoctorObj = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) || null,
    [doctors, selectedDoctorId]
  );

  const doctorActiveWeekdays = useMemo(
    () => selectedDoctorObj?.schedules.map((s) => s.dayOfWeek),
    [selectedDoctorObj]
  );

  const myCountsByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of appointments) {
      if (a.status === "CANCELLED") continue;
      const key = toDateKey(new Date(a.date));
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [appointments]);

  const notify = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorId || !selectedSlotIso) {
      notify("err", "Seleccioná un médico, un día del mes y un horario libre.");
      return;
    }
    const specId = selectedSpecialtyId || selectedDoctorObj?.specialtyId || "";

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctorId,
          specialtyId: specId,
          date: selectedSlotIso,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("err", data.error || "No se pudo reservar el turno.");
        return;
      }
      notify(
        "ok",
        "¡Turno confirmado! Programamos tus recordatorios automáticos."
      );
      setReason("");
      setSelectedSlotIso("");
      await fetchAll();
      setTab("turnos");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    if (!window.confirm("¿Seguro que querés cancelar este turno?")) return;
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CANCEL",
        cancellationReason: "Cancelado por el paciente desde el portal",
      }),
    });
    if (res.ok) {
      notify("ok", "Turno cancelado correctamente.");
      fetchAll();
    } else {
      const d = await res.json();
      notify("err", d.error || "No se pudo cancelar.");
    }
  };

  const handleConfirmReschedule = async () => {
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
      notify("ok", "Turno reprogramado y recordatorio actualizado.");
      setRescheduleAppt(null);
      fetchAll();
    } else {
      notify("err", d.error || "No se pudo reprogramar.");
    }
  };

  const handleSendReminder = async (
    appointmentId: string,
    channel: "EMAIL" | "WHATSAPP" | "BOTH"
  ) => {
    const res = await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId, channel }),
    });
    const d = await res.json();
    if (res.ok) {
      notify("ok", d.message || "Recordatorio enviado.");
      fetchAll();
    } else {
      notify("err", d.error || "Error al enviar recordatorio.");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/patient/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const d = await res.json();
      if (res.ok) {
        notify("ok", "Perfil y preferencias de recordatorios actualizados.");
      } else {
        notify("err", d.error || "No se pudo actualizar el perfil.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const upcomingCount = appointments.filter(
    (a) => a.status === "SCHEDULED" || a.status === "CONFIRMED"
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_PREMIUM }}
      className="mx-auto max-w-7xl space-y-7 px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Hero Banner Paciente */}
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 bg-gradient-to-br from-[#061822] via-[#0B2834] to-brand-950 p-7 text-white shadow-soft-lg sm:p-8 dark:border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-400/25 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              Portal de Paciente
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Hola,{" "}
              <span className="font-serif font-normal italic text-brand-300">
                {userName}
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Elegí tus turnos desde el calendario mensual, consultá tus recetas
              y recibí recordatorios automáticos.
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setTab("nuevo")}
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-brand-50 sm:self-auto"
          >
            <CalendarPlus className="h-4 w-4 text-brand-600" />
            Sacar nuevo turno
          </motion.button>
        </div>

        <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Turnos activos
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-brand-300">
              <AnimatedCounter target={upcomingCount} duration={800} />
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Consultas registradas
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-white">
              <AnimatedCounter target={records.length} duration={800} />
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Obra social / Cobertura
            </p>
            <p className="mt-1 truncate font-display text-lg font-extrabold text-white">
              {profile?.insuranceProvider || "Particular"}{" "}
              {profile?.insurancePlan ? `· ${profile.insurancePlan}` : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Toast animado */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            role="status"
            className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-semibold ${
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

      {/* Tabs con indicador animado */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/70 bg-white/70 p-1.5 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.03]">
        {[
          { key: "turnos", label: "Mis Turnos", icon: Calendar },
          { key: "nuevo", label: "Pedir Turno (Calendario)", icon: CalendarPlus },
          { key: "historial", label: "Historial e Indicaciones", icon: FileText },
          { key: "perfil", label: "Mi Perfil y Recordatorios", icon: UserCircle },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as TabKey)}
              className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="patient-tab-pill"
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
          Cargando tu portal de paciente...
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* TAB 1: MIS TURNOS */}
          {tab === "turnos" && (
            <motion.div
              key="pat-turnos"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="space-y-4"
            >
              {appointments.length === 0 ? (
                <div className="card-surface p-12 text-center">
                  <p className="text-sm text-slate-500">
                    Todavía no tenés turnos registrados.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab("nuevo")}
                    className="btn-primary mt-4"
                  >
                    Solicitar mi primer turno
                  </button>
                </div>
              ) : (
                appointments.map((appt, idx) => {
                  const meta = APPOINTMENT_STATUS_META[appt.status] || {
                    label: appt.status,
                    badgeClass: "bg-slate-100 text-slate-700",
                  };
                  const canModify =
                    appt.status === "SCHEDULED" || appt.status === "CONFIRMED";

                  return (
                    <motion.div
                      key={appt.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className="card-interactive flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                            {appt.specialty.name}
                          </span>
                          <span className="text-xs text-slate-500">
                            · {appt.doctor.officeRoom}
                          </span>
                        </div>

                        <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                          Dr/a. {appt.doctor.user.firstName}{" "}
                          {appt.doctor.user.lastName}
                        </h3>

                        <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                          <Clock className="h-4 w-4 text-brand-500" />
                          {formatDateTimeAR(appt.date)} hs
                        </p>

                        {appt.reason && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Motivo: {appt.reason}
                          </p>
                        )}

                        {appt.reminders.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {appt.reminders.slice(0, 2).map((rem) => (
                              <span
                                key={rem.id}
                                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                              >
                                {rem.channel === "WHATSAPP" ? (
                                  <MessageCircle className="h-3 w-3 text-emerald-500" />
                                ) : (
                                  <Mail className="h-3 w-3 text-sky-500" />
                                )}
                                Aviso {rem.channel}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {canModify && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSendReminder(appt.id, "BOTH")}
                            className="btn-secondary py-2 text-xs"
                          >
                            <Bell className="h-3.5 w-3.5 text-brand-500" />
                            Recordatorio
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleAppt(appt);
                              setRescheduleDate(toDateKey(new Date(appt.date)));
                            }}
                            className="btn-secondary py-2 text-xs"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Reprogramar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelAppointment(appt.id)}
                            className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </motion.div>
          )}

          {/* TAB 2: PEDIR TURNO CON CALENDARIO MENSUAL INTERACTIVO */}
          {tab === "nuevo" && (
            <motion.form
              key="pat-nuevo"
              onSubmit={handleBookAppointment}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="space-y-6"
            >
              {/* Paso 1 y 2: Especialidad y Médico */}
              <div className="card-surface space-y-4 p-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                      1. Especialidad
                    </label>
                    <select
                      value={selectedSpecialtyId}
                      onChange={(e) => {
                        const nextSpec = e.target.value;
                        setSelectedSpecialtyId(nextSpec);
                        const matching = nextSpec
                          ? doctors.filter((d) => d.specialtyId === nextSpec)
                          : doctors;
                        setSelectedDoctorId(matching[0]?.id || "");
                      }}
                      className="input-field"
                    >
                      <option value="">Todas las especialidades</option>
                      {specialties.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                      2. Profesional *
                    </label>
                    <select
                      value={selectedDoctorId}
                      onChange={(e) => setSelectedDoctorId(e.target.value)}
                      className="input-field"
                      required
                    >
                      <option value="">Seleccioná un médico</option>
                      {filteredDoctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          Dr/a. {d.user.firstName} {d.user.lastName} ·{" "}
                          {d.specialty.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedDoctorObj && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-50/70 px-4 py-3 text-xs text-brand-900 dark:bg-brand-500/10 dark:text-brand-200">
                    <span className="flex items-center gap-2 font-semibold">
                      <Stethoscope className="h-4 w-4 text-brand-500" />
                      {selectedDoctorObj.officeRoom} ·{" "}
                      {selectedDoctorObj.specialty.name}
                    </span>
                    <span>
                      Atiende:{" "}
                      <strong>
                        {selectedDoctorObj.schedules
                          .map((s) => SHORT_DAY_NAMES[s.dayOfWeek])
                          .filter((v, i, a) => a.indexOf(v) === i)
                          .join(", ")}
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Paso 3 y 4: Casillas del Mes + Panel animado de horarios disponibles */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <MonthlyCalendar
                    title="3. Elegí un día del mes"
                    selectedDateKey={selectedDateKey}
                    onSelectDateKey={setSelectedDateKey}
                    countsByDate={myCountsByDate}
                    activeWeekdays={doctorActiveWeekdays}
                    disablePast
                  />
                </div>

                <div className="lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${selectedDoctorId}-${selectedDateKey}`}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                      className="card-surface flex h-full flex-col justify-between space-y-5 p-6"
                    >
                      <div className="space-y-4">
                        <div className="border-b border-slate-200/70 pb-3 dark:border-white/[0.08]">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                            4. Horarios disponibles
                          </p>
                          <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                            {formatDateAR(`${selectedDateKey}T12:00:00`)}
                          </h3>
                        </div>

                        {!selectedDoctorId ? (
                          <p className="text-xs text-slate-500">
                            Seleccioná primero un médico arriba.
                          </p>
                        ) : slotsLoading ? (
                          <div className="flex items-center gap-2 py-8 text-xs text-slate-500">
                            <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                            Buscando horarios libres...
                          </div>
                        ) : slots.length === 0 ? (
                          <div className="rounded-2xl bg-amber-50/80 p-4 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                            El profesional no atiende en esta fecha. Elegí una
                            casilla marcada con punto verde en el calendario.
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 gap-2">
                            {slots.map((slot) => (
                              <motion.button
                                key={slot.iso}
                                type="button"
                                disabled={!slot.available}
                                whileHover={
                                  slot.available ? { scale: 1.05 } : undefined
                                }
                                whileTap={
                                  slot.available ? { scale: 0.94 } : undefined
                                }
                                onClick={() => setSelectedSlotIso(slot.iso)}
                                className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                                  selectedSlotIso === slot.iso
                                    ? "border-brand-600 bg-gradient-to-r from-brand-600 to-teal-500 text-white shadow-md shadow-brand-600/25"
                                    : slot.available
                                      ? "border-slate-200/90 bg-white text-slate-800 hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                                      : "cursor-not-allowed border-transparent bg-slate-100 text-slate-400 line-through dark:bg-white/[0.02] dark:text-slate-600"
                                }`}
                              >
                                {slot.time}
                              </motion.button>
                            ))}
                          </div>
                        )}

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                            Motivo de consulta (opcional)
                          </label>
                          <input
                            type="text"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Ej. Control anual, lectura de estudios..."
                            className="input-field"
                          />
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.98 }}
                        disabled={submitting || !selectedSlotIso}
                        className="btn-primary w-full py-3.5"
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        Confirmar turno
                      </motion.button>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.form>
          )}

          {/* TAB 3: HISTORIAL CLÍNICO */}
          {tab === "historial" && (
            <motion.div
              key="pat-hist"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between rounded-2xl border border-brand-200/80 bg-brand-50/60 px-4 py-3 text-xs text-brand-800 dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-200">
                <span className="flex items-center gap-2 font-semibold">
                  <Lock className="h-4 w-4" />
                  Diagnósticos, indicaciones y recetas protegidos con cifrado
                  AES-256-GCM.
                </span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 font-bold hover:underline"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir
                </button>
              </div>

              {records.length === 0 ? (
                <div className="card-surface p-12 text-center text-sm text-slate-500">
                  Aún no tenés consultas finalizadas con indicaciones cargadas.
                </div>
              ) : (
                records.map((rec) => (
                  <article key={rec.id} className="card-surface space-y-4 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-white/[0.08]">
                      <div>
                        <span className="text-xs font-bold uppercase text-brand-600 dark:text-brand-400">
                          {rec.specialtyName}
                        </span>
                        <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                          {rec.doctorName}{" "}
                          <span className="text-xs font-normal text-slate-500">
                            ({rec.doctorLicense})
                          </span>
                        </h3>
                      </div>
                      <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                        {formatDateAR(rec.appointmentDate)}
                      </span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.04]">
                        <p className="text-xs font-bold uppercase text-slate-500">
                          Diagnóstico
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm text-slate-800 dark:text-slate-200">
                          {rec.diagnosis}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.04]">
                        <p className="text-xs font-bold uppercase text-slate-500">
                          Indicaciones médicas
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm text-slate-800 dark:text-slate-200">
                          {rec.indications}
                        </p>
                      </div>
                    </div>

                    {rec.prescription && (
                      <div className="rounded-2xl border border-brand-200/70 bg-brand-50/40 p-4 dark:border-brand-500/25 dark:bg-brand-500/10">
                        <p className="text-xs font-bold uppercase text-brand-700 dark:text-brand-300">
                          Receta / Medicación prescripta
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm text-slate-800 dark:text-slate-100">
                          {rec.prescription}
                        </p>
                      </div>
                    )}
                  </article>
                ))
              )}
            </motion.div>
          )}

          {/* TAB 4: PERFIL Y RECORDATORIOS */}
          {tab === "perfil" && profile && (
            <motion.form
              key="pat-perfil"
              onSubmit={handleSaveProfile}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="card-surface space-y-6 p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                Datos Personales, Obra Social y Recordatorios
              </h2>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={profile.firstName}
                    onChange={(e) =>
                      setProfile({ ...profile, firstName: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Apellido
                  </label>
                  <input
                    type="text"
                    value={profile.lastName}
                    onChange={(e) =>
                      setProfile({ ...profile, lastName: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    DNI
                  </label>
                  <input
                    type="text"
                    value={profile.dni}
                    disabled
                    className="input-field opacity-65"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Obra social / Prepaga
                  </label>
                  <select
                    value={profile.insuranceProvider}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        insuranceProvider: e.target.value,
                      })
                    }
                    className="input-field"
                  >
                    {INSURANCE_PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Plan / Nº Afiliado
                  </label>
                  <input
                    type="text"
                    value={profile.insurancePlan}
                    onChange={(e) =>
                      setProfile({ ...profile, insurancePlan: e.target.value })
                    }
                    placeholder="Ej. Plan 310"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Canal de recordatorios
                  </label>
                  <select
                    value={profile.reminderChannel}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        reminderChannel: e.target
                          .value as PatientProfileForm["reminderChannel"],
                      })
                    }
                    className="input-field"
                  >
                    <option value="BOTH">Email y WhatsApp</option>
                    <option value="WHATSAPP">Solo WhatsApp</option>
                    <option value="EMAIL">Solo Email</option>
                    <option value="NONE">Desactivado</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    WhatsApp para avisos
                  </label>
                  <input
                    type="tel"
                    value={profile.whatsappNumber}
                    onChange={(e) =>
                      setProfile({ ...profile, whatsappNumber: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Alergias (encriptado AES-256)
                  </label>
                  <textarea
                    rows={3}
                    value={profile.allergies}
                    onChange={(e) =>
                      setProfile({ ...profile, allergies: e.target.value })
                    }
                    className="input-field resize-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Antecedentes (encriptado AES-256)
                  </label>
                  <textarea
                    rows={3}
                    value={profile.medicalHistory}
                    onChange={(e) =>
                      setProfile({ ...profile, medicalHistory: e.target.value })
                    }
                    className="input-field resize-none"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar cambios
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      )}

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
                Dr/a. {rescheduleAppt.doctor.user.firstName}{" "}
                {rescheduleAppt.doctor.user.lastName} ·{" "}
                {rescheduleAppt.specialty.name}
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
                  onClick={handleConfirmReschedule}
                  className="btn-primary"
                >
                  Confirmar cambio
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
