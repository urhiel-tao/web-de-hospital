"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import { registerPatientSchema } from "@/lib/validators";
import { INSURANCE_PROVIDERS } from "@/lib/static-data";

export default function RegistroPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    dni: "",
    phone: "",
    insuranceProvider: "OSDE",
    insurancePlan: "",
    insuranceNumber: "",
    reminderChannel: "BOTH" as "EMAIL" | "WHATSAPP" | "BOTH" | "NONE",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setServerError("");

    const parsed = registerPatientSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (v?.[0]) fieldErrors[k] = v[0];
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "No se pudo completar el registro.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/panel/paciente");
      router.refresh();
    } catch {
      setServerError("Error de conexión con el servidor.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="card-surface p-7 sm:p-9">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Registro de Paciente
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Creá tu cuenta para solicitar turnos online, consultar tu historial
            clínico y recibir recordatorios por Email o WhatsApp.
          </p>
        </div>

        {serverError && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nombre *
              </label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="input-field"
                required
              />
              {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Apellido *
              </label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="input-field"
                required
              />
              {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                DNI (sin puntos) *
              </label>
              <input
                type="text"
                value={form.dni}
                onChange={(e) => setForm({ ...form, dni: e.target.value.replace(/\D/g, "") })}
                placeholder="36421980"
                className="input-field"
                required
              />
              {errors.dni && <p className="mt-1 text-xs text-red-600">{errors.dni}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Teléfono / WhatsApp *
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+54 9 11 5555-1234"
                className="input-field"
                required
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Correo electrónico *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
                required
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Contraseña *
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Mín. 8 caracteres, 1 mayús. y 1 número"
                className="input-field"
                required
              />
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Obra social / Prepaga
              </label>
              <select
                value={form.insuranceProvider}
                onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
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
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Plan
              </label>
              <input
                type="text"
                value={form.insurancePlan}
                onChange={(e) => setForm({ ...form, insurancePlan: e.target.value })}
                placeholder="Ej. Plan 310"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nº de afiliado
              </label>
              <input
                type="text"
                value={form.insuranceNumber}
                onChange={(e) => setForm({ ...form, insuranceNumber: e.target.value })}
                placeholder="Opcional"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Canal preferido para recordatorios de turnos
            </label>
            <select
              value={form.reminderChannel}
              onChange={(e) =>
                setForm({
                  ...form,
                  reminderChannel: e.target.value as "EMAIL" | "WHATSAPP" | "BOTH" | "NONE",
                })
              }
              className="input-field"
            >
              <option value="BOTH">Email y WhatsApp (Recomendado)</option>
              <option value="WHATSAPP">Solo WhatsApp</option>
              <option value="EMAIL">Solo Email</option>
              <option value="NONE">No recibir recordatorios</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full pt-2">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Crear cuenta de paciente
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
          ¿Ya tenés cuenta?{" "}
          <Link
            href="/login"
            className="font-bold text-brand-600 hover:underline dark:text-brand-400"
          >
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
