"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShieldCheck,
  Loader2,
  LogIn,
  User,
  Stethoscope,
  Shield,
  Lock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { loginSchema } from "@/lib/validators";
import { EASE_PREMIUM } from "@/components/MotionPrimitives";

const DEMO_ACCOUNTS = [
  {
    role: "Paciente",
    subtitle: "Turnos e historia clínica",
    email: "paciente@ejemplo.com",
    pass: "Paciente123!",
    icon: User,
  },
  {
    role: "Doctora",
    subtitle: "Agenda y evoluciones",
    email: "dra.martinez@hospitalsanlucas.com",
    pass: "Doctor123!",
    icon: Stethoscope,
  },
  {
    role: "Admin",
    subtitle: "Calendario y auditoría",
    email: "admin@hospitalsanlucas.com",
    pass: "Admin123!",
    icon: Shield,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState<{
    name: string;
    role: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      setError(firstErr || "Revisá tus credenciales.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "No se pudo iniciar sesión.");
        setLoading(false);
        return;
      }

      // Transición animada de bienvenida antes de entrar al panel
      setWelcomeUser({
        name: `${data.user.firstName} ${data.user.lastName}`,
        role:
          data.user.role === "ADMIN"
            ? "Panel Administrativo"
            : data.user.role === "DOCTOR"
              ? "Panel Profesional Médico"
              : "Portal de Paciente",
      });

      window.setTimeout(() => {
        router.push(data.redirectTo || "/panel");
        router.refresh();
      }, 650);
    } catch {
      setError("Error de conexión con el servidor.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="relative grid overflow-hidden rounded-[2.25rem] border border-slate-200/80 bg-white/90 shadow-soft-lg backdrop-blur-xl lg:grid-cols-12 dark:border-white/10 dark:bg-slate-900/75">
        {/* Overlay animado de bienvenida al autenticar */}
        <AnimatePresence>
          {welcomeUser && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE_PREMIUM }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/95 p-8 text-center backdrop-blur-xl dark:bg-[#050C17]/95"
            >
              <motion.div
                initial={{ scale: 0.5, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-emerald-500 text-white shadow-xl shadow-brand-500/30"
              >
                <CheckCircle2 className="h-8 w-8" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400"
              >
                Acceso verificado · {welcomeUser.role}
              </motion.p>
              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white"
              >
                ¡Hola, {welcomeUser.name}!
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.24 }}
                className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"
              >
                <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                Preparando tu espacio de trabajo...
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Panel editorial izquierdo */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#05141E] p-10 text-white lg:col-span-5 lg:flex">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{ backgroundImage: "url('/images/hospital-atrium.jpg')" }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#05141E] via-[#05141E]/80 to-brand-950/60"
            aria-hidden="true"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Portal Seguro Unificado
            </span>
            <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight">
              Tu salud y tu equipo médico,{" "}
              <span className="font-serif font-normal italic text-brand-300">
                siempre conectados.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Un solo acceso seguro con permisos diferenciados para pacientes,
              profesionales médicos y equipo administrativo.
            </p>
          </div>

          <div className="relative space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl">
            <div className="flex items-center gap-2.5 text-xs font-bold text-brand-200">
              <Lock className="h-4 w-4" />
              Privacidad clínica certificada
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              Sesiones encriptadas con JWT HttpOnly, contraseñas protegidas con
              bcrypt y registros clínicos cifrados con AES-256-GCM.
            </p>
          </div>
        </div>

        {/* Formulario derecho */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="p-8 sm:p-10 lg:col-span-7 lg:p-12"
        >
          <div className="mb-7">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Bienvenido nuevamente
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Ingresá con tu correo y contraseña para acceder a tu panel.
            </p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@hospitalsanlucas.com"
                className="input-field"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
                required
              />
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="btn-primary w-full py-3.5 text-sm"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              Iniciar sesión
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>

          {/* Accesos rápidos de prueba */}
          <div className="mt-7 border-t border-slate-200/80 pt-6 dark:border-white/[0.08]">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Autocompletar cuenta de demostración
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                const selected = email === acc.email;
                return (
                  <motion.button
                    key={acc.role}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      setError("");
                    }}
                    className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-all ${
                      selected
                        ? "border-brand-500 bg-brand-50/80 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/15"
                        : "border-slate-200/80 bg-slate-50/70 hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.03]"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                    <span className="font-display text-xs font-bold text-slate-900 dark:text-white">
                      {acc.role}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {acc.subtitle}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
            ¿Sos paciente y todavía no tenés cuenta?{" "}
            <Link
              href="/registro"
              className="font-bold text-brand-600 hover:underline dark:text-brand-400"
            >
              Registrate gratis
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
