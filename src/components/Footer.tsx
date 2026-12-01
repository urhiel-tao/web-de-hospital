"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Cross,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Siren,
  Instagram,
  Facebook,
  Linkedin,
  ArrowUpRight,
  ShieldCheck,
  ExternalLink,
  Stethoscope,
  Users,
  HelpCircle,
  CalendarCheck,
} from "lucide-react";
import { HOSPITAL_INFO } from "@/lib/static-data";

const QUICK_ACCESS = [
  { href: "/panel/paciente", label: "Pedir Turno", icon: CalendarCheck },
  { href: "/especialidades", label: "Especialidades", icon: Stethoscope },
  { href: "/medicos", label: "Médicos", icon: Users },
  { href: "/guardia", label: "Guardia 24hs", icon: Siren },
  { href: "/ubicacion", label: "Ubicación", icon: MapPin },
  { href: "/preguntas-frecuentes", label: "Preguntas FAQ", icon: HelpCircle },
];

/**
 * Footer condicional inteligente:
 * - En la página principal ("/") muestra el footer institucional completo con mapa, horarios y contacto.
 * - En paneles (/panel/*), /login y /registro NO aparece para mantener foco total en la gestión.
 * - En otras páginas públicas muestra una barra mínima y limpia de 1 línea.
 */
export function Footer() {
  const pathname = usePathname();

  // Ocultar completamente en paneles y pantallas de autenticación
  if (
    pathname.startsWith("/panel") ||
    pathname === "/login" ||
    pathname === "/registro"
  ) {
    return null;
  }

  // En páginas internas públicas: barra mínima discreta en vez del footer completo
  if (pathname !== "/") {
    return (
      <footer className="border-t border-[#CFDCD9] bg-[#E6EFED]/80 py-6 text-xs text-slate-600 dark:border-white/[0.08] dark:bg-[#070E18] dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium">
            © {new Date().getFullYear()} Hospital San Lucas · Guardia 24hs:{" "}
            <strong className="text-emergency-600 dark:text-rose-400">
              {HOSPITAL_INFO.emergencyPhone}
            </strong>
          </p>
          <div className="flex items-center gap-4">
            <Link href="/" className="font-semibold hover:text-brand-700 dark:hover:text-brand-300">
              Volver al inicio
            </Link>
            <Link href="/contacto" className="font-semibold hover:text-brand-700 dark:hover:text-brand-300">
              Contacto
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  // Footer completo exclusivo de la página principal ("/")
  return (
    <footer
      id="ubicacion-footer"
      className="relative overflow-hidden border-t border-[#CFDCD9] bg-[#E2ECEA] text-slate-700 dark:border-white/[0.08] dark:bg-[#070E18] dark:text-slate-300"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-56 w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-400/15 blur-3xl dark:bg-brand-500/15"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Columna 1: Identidad y botones grandes de contacto */}
          <div className="space-y-6 lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-teal-700 text-white shadow-md shadow-brand-700/20">
                <Cross className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                  {HOSPITAL_INFO.name}
                </p>
                <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">
                  {HOSPITAL_INFO.slogan}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Excelencia clínica, diagnóstico de alta precisión e historia
              clínica digital encriptada con estándar AES-256-GCM.
            </p>

            <div className="space-y-3">
              <Link
                href="/guardia"
                className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-emergency-600 to-rose-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emergency-600/20 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                <span className="flex items-center gap-2.5">
                  <Siren className="h-5 w-5 shrink-0" />
                  <span>Guardia 24hs: {HOSPITAL_INFO.emergencyPhone}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </Link>

              <a
                href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-between rounded-2xl border border-emerald-300/80 bg-[#EFF7F4] px-5 py-3.5 text-sm font-bold text-emerald-800 transition hover:-translate-y-0.5 hover:bg-emerald-600 hover:text-white dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="h-5 w-5 shrink-0" />
                  <span>WhatsApp: {HOSPITAL_INFO.whatsappDisplay}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a
                  href={`tel:${HOSPITAL_INFO.generalPhone.replace(/[^0-9]/g, "")}`}
                  className="flex items-center gap-2.5 rounded-2xl border border-[#CBD8D6] bg-[#F5F9F8] px-4 py-3 text-xs font-bold text-slate-700 transition hover:border-brand-400 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                >
                  <Phone className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                  <span>{HOSPITAL_INFO.generalPhone}</span>
                </a>
                <a
                  href={`mailto:${HOSPITAL_INFO.email}`}
                  className="flex items-center gap-2.5 rounded-2xl border border-[#CBD8D6] bg-[#F5F9F8] px-4 py-3 text-xs font-bold text-slate-700 transition hover:border-brand-400 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                >
                  <Mail className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                  <span>Enviar Email</span>
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              {[
                { label: "Instagram", href: "https://instagram.com", icon: Instagram },
                { label: "Facebook", href: "https://facebook.com", icon: Facebook },
                { label: "LinkedIn", href: "https://linkedin.com", icon: Linkedin },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C8D7D4] bg-[#F6F9F8] text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:bg-brand-600 hover:text-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-brand-500 dark:hover:text-white"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Columna 2: Accesos Directos completos (sin truncar) y Horarios */}
          <div className="space-y-8 lg:col-span-4">
            <div>
              <h3 className="mb-4 font-display text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                Accesos Directos
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {QUICK_ACCESS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between gap-2 rounded-2xl border border-[#CBD8D6] bg-[#F6F9F8] px-3.5 py-3 text-xs font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:bg-white hover:text-brand-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-brand-400/50 dark:hover:bg-white/[0.08]"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                        <span>{item.label}</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                <Clock className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Horarios de Atención
              </h3>
              <div className="grid gap-2.5 text-xs">
                <div className="rounded-2xl border border-[#CBD8D6] bg-[#F6F9F8] p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <strong className="block text-slate-900 dark:text-white">
                    Consultorios Externos
                  </strong>
                  <span className="text-slate-600 dark:text-slate-400">
                    {HOSPITAL_INFO.hours.consultorios}
                  </span>
                </div>
                <div className="rounded-2xl border border-[#CBD8D6] bg-[#F6F9F8] p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <strong className="block text-slate-900 dark:text-white">
                    Laboratorio y Visitas
                  </strong>
                  <span className="block text-slate-600 dark:text-slate-400">
                    Lab: {HOSPITAL_INFO.hours.laboratorio}
                  </span>
                  <span className="mt-0.5 block text-slate-600 dark:text-slate-400">
                    Visitas: {HOSPITAL_INFO.hours.visitas}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Columna 3: Sede y Mapa embebido */}
          <div className="space-y-4 lg:col-span-4">
            <h3 className="flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Sede Central Palermo
            </h3>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {HOSPITAL_INFO.address}
            </p>
            <div className="overflow-hidden rounded-3xl border border-[#C8D7D4] bg-[#F6F9F8] shadow-soft dark:border-white/10 dark:bg-slate-900">
              <iframe
                title="Mapa de ubicación de Hospital San Lucas"
                src={HOSPITAL_INFO.mapEmbedUrl}
                className="h-60 w-full border-0"
                loading="lazy"
              />
            </div>
            <a
              href={HOSPITAL_INFO.mapExternalUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary w-full justify-center py-3 text-sm"
            >
              <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Abrir ubicación en el mapa
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#C8D7D4] pt-7 text-xs font-medium text-slate-600 sm:flex-row dark:border-white/10 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} Hospital San Lucas. Todos los derechos
            reservados.
          </p>
          <p className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            Privacidad Médica AES-256 · Ley 25.326 de Protección de Datos Personales
          </p>
        </div>
      </div>
    </footer>
  );
}
