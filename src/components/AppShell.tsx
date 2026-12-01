"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Sun,
  Moon,
  Siren,
  Stethoscope,
  MapPin,
  Phone,
  Users,
  HelpCircle,
  LogIn,
  UserPlus,
  LayoutDashboard,
  LogOut,
  Home,
  Cross,
  MessageCircle,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { HOSPITAL_INFO } from "@/lib/static-data";
import { EASE_PREMIUM } from "./MotionPrimitives";

interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "ADMIN" | "DOCTOR" | "PATIENT";
}

const DRAWER_LINKS = [
  { href: "/", label: "Inicio", icon: Home, desc: "Portada y novedades" },
  {
    href: "/especialidades",
    label: "Especialidades",
    icon: Stethoscope,
    desc: "Áreas médicas y pisos",
  },
  {
    href: "/medicos",
    label: "Médicos",
    icon: Users,
    desc: "Directorio y horarios",
  },
  {
    href: "/ubicacion",
    label: "Ubicación / Localidad",
    icon: MapPin,
    desc: "Mapa y transporte público",
  },
  {
    href: "/contacto",
    label: "Contacto",
    icon: Phone,
    desc: "Formulario, teléfonos y WhatsApp",
  },
  {
    href: "/preguntas-frecuentes",
    label: "Preguntas frecuentes",
    icon: HelpCircle,
    desc: "Turnos, obras sociales y privacidad",
  },
];

const DESKTOP_NAV = [
  { href: "/", label: "Inicio" },
  { href: "/especialidades", label: "Especialidades" },
  { href: "/medicos", label: "Médicos" },
  { href: "/ubicacion", label: "Ubicación" },
  { href: "/contacto", label: "Contacto" },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrativo",
  DOCTOR: "Profesional Médico",
  PATIENT: "Paciente",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [dashboardUrl, setDashboardUrl] = useState<string>("/panel");

  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user ?? null);
      if (data.dashboardUrl) setDashboardUrl(data.dashboardUrl);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [pathname, loadSession]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      const focusables = drawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      focusables?.[0]?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setDrawerOpen(false);
        triggerBtnRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    triggerBtnRef.current?.focus();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setDrawerOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Barra superior más amplia, con botones grandes y claros sobre fondo tenue */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-[#D0DEDC] bg-[#EDF2F1]/90 py-3 shadow-soft backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#050A12]/88"
            : "border-b border-[#D8E4E2]/70 bg-[#EDF2F1]/80 py-3.5 backdrop-blur-lg dark:border-white/[0.05] dark:bg-[#050A12]/70"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Izquierda: Botón Menú grande + Identidad */}
          <div className="flex items-center gap-3.5">
            <motion.button
              ref={triggerBtnRef}
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú lateral de navegación"
              aria-expanded={drawerOpen}
              aria-controls="hospital-sidebar-drawer"
              className="group inline-flex h-12 items-center gap-2 rounded-2xl border border-[#C8D7D4] bg-[#F7FAFA] px-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-brand-500 hover:bg-white hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-brand-400"
            >
              <Menu className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
              <span className="hidden xl:inline">Menú</span>
            </motion.button>

            <Link
              href="/"
              className="group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-teal-700 text-white shadow-md shadow-brand-700/25 transition-transform duration-300 group-hover:scale-105">
                <Cross className="h-5 w-5" />
                <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#EDF2F1] bg-emerald-400 dark:border-slate-950" />
              </span>
              <div className="leading-tight">
                <span className="block font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Hospital San Lucas
                </span>
                <span className="hidden text-xs font-medium text-slate-500 sm:block dark:text-slate-400">
                  Medicina de alta complejidad
                </span>
              </div>
            </Link>
          </div>

          {/* Centro: Cápsula de navegación con botones amplios */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 rounded-2xl border border-[#CFDCD9] bg-[#E2ECEA]/90 p-1.5 backdrop-blur-md lg:flex dark:border-white/10 dark:bg-white/[0.05]"
          >
            {DESKTOP_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    active
                      ? "text-brand-800 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-[#FAFDFC] shadow-sm ring-1 ring-brand-500/15 dark:bg-brand-500/25 dark:ring-brand-400/30"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Derecha: Botones grandes para Guardia 24hs, Tema y Sesión */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/guardia"
              className="btn-emergency h-11 rounded-2xl px-4 text-xs sm:px-5 sm:text-sm"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
              </span>
              <Siren className="h-4 w-4" />
              <span className="hidden sm:inline">Guardia 24hs</span>
              <span className="sm:hidden">Guardia</span>
            </Link>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Cambiar a modo claro tenue"
                  : "Cambiar a modo oscuro"
              }
              title={
                theme === "dark" ? "Modo claro tenue" : "Modo oscuro"
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C8D7D4] bg-[#F7FAFA] text-slate-700 shadow-sm transition hover:border-brand-400 hover:bg-white hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-white/15 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-brand-400"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                >
                  {theme === "dark" ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href={dashboardUrl}
                  className="btn-primary h-11 rounded-2xl px-5 text-sm"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Mi Panel</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C8D7D4] bg-[#F7FAFA] text-slate-600 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-white/15 dark:bg-slate-900 dark:text-slate-300"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn-primary hidden h-11 rounded-2xl px-5 text-sm sm:inline-flex"
              >
                <LogIn className="h-4 w-4" />
                <span>Ingresar</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Menú lateral desplegable (Sidebar / Drawer) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleCloseDrawer}
              aria-hidden="true"
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm dark:bg-slate-950/70"
            />

            <motion.aside
              id="hospital-sidebar-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menú lateral de Hospital San Lucas"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.34, ease: EASE_PREMIUM }}
              className="relative z-10 flex h-full w-full max-w-[360px] flex-col border-r border-[#CFDCD9] bg-[#F2F6F5] shadow-2xl dark:border-white/10 dark:bg-[#070D17]"
            >
              <div className="flex items-center justify-between border-b border-[#D5E1DF] px-6 py-5 dark:border-white/[0.08]">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-teal-700 text-white shadow-md">
                    <Cross className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                      Hospital San Lucas
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Accesos rápidos · Esc para cerrar
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="Cerrar menú lateral (Escape)"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#CEDBD9] bg-[#FAFDFC] text-slate-600 transition hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {/* Guardia destacada en rojo */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05, duration: 0.3, ease: EASE_PREMIUM }}
                >
                  <Link
                    href="/guardia"
                    className="group mb-5 flex items-center justify-between rounded-2xl bg-gradient-to-r from-emergency-600 via-rose-600 to-red-600 p-4 text-white shadow-lg shadow-emergency-600/25 transition hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <Siren className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="flex items-center gap-2 text-sm font-bold">
                          Guardia y Emergencias
                          <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                        </span>
                        <span className="block text-xs text-rose-100">
                          24hs · Tel: {HOSPITAL_INFO.emergencyShort}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </motion.div>

                <nav aria-label="Accesos directos del hospital" className="space-y-2">
                  {DRAWER_LINKS.map((item, idx) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: 0.06 + idx * 0.04,
                          duration: 0.3,
                          ease: EASE_PREMIUM,
                        }}
                      >
                        <Link
                          href={item.href}
                          className={`group flex items-center gap-3.5 rounded-2xl px-4 py-3.5 transition-all ${
                            active
                              ? "bg-brand-100/80 text-brand-900 ring-1 ring-brand-300 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/30"
                              : "bg-[#FAFDFC]/80 text-slate-700 hover:translate-x-1 hover:bg-white dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                          }`}
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                              active
                                ? "bg-brand-600 text-white shadow-sm"
                                : "bg-[#E5EEEC] text-slate-600 group-hover:bg-brand-600 group-hover:text-white dark:bg-white/[0.08] dark:text-slate-300"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="block text-sm font-bold">
                              {item.label}
                            </span>
                            <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                              {item.desc}
                            </span>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                <div className="mt-6 border-t border-[#D5E1DF] pt-5 dark:border-white/[0.08]">
                  {user ? (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-[#D4E0DE] bg-[#FAFDFC] p-4 dark:border-white/10 dark:bg-white/[0.03]">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {ROLE_LABELS[user.role] ?? user.role}
                        </p>
                        <p className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {user.email}
                        </p>
                      </div>
                      <Link href={dashboardUrl} className="btn-primary w-full py-3.5">
                        <LayoutDashboard className="h-4 w-4" />
                        Ir a mi Panel
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="btn-secondary w-full py-3 text-rose-700 hover:border-rose-300 hover:bg-rose-50 dark:text-rose-400"
                      >
                        <LogOut className="h-4 w-4" />
                        Cerrar sesión
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Link href="/login" className="btn-primary w-full py-3.5">
                        <LogIn className="h-4 w-4" />
                        Iniciar sesión
                      </Link>
                      <Link href="/registro" className="btn-secondary w-full py-3.5">
                        <UserPlus className="h-4 w-4" />
                        Registrarse como Paciente
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-[#D5E1DF] bg-[#E6EFED] px-6 py-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Turnos: {HOSPITAL_INFO.generalPhone}</span>
                  <a
                    href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main className="flex-1">{children}</main>
    </div>
  );
}
