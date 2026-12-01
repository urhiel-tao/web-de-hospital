"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  ShieldCheck,
  Heart,
  Eye,
  Compass,
  Bell,
  Siren,
  Clock,
  Award,
  Stethoscope,
  Sparkles,
  CheckCircle2,
  PhoneCall,
  ChevronDown,
} from "lucide-react";
import { HOSPITAL_INFO, FEATURED_SERVICES } from "@/lib/static-data";
import { SpecialtyIcon } from "@/components/SpecialtyIcon";
import {
  TestimonialCarousel,
  type TestimonialItem,
} from "@/components/TestimonialCarousel";
import {
  AnimatedCounter,
  EASE_PREMIUM,
  FadeIn,
  ScrollConnector,
  ScrollRevealSection,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { formatDateAR } from "@/lib/slots";

interface AnnouncementItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  isUrgent: boolean;
  publishedAt: string;
}

const ABOUT_PILLARS = [
  {
    key: "mision",
    icon: Compass,
    title: "Nuestra Misión",
    text: "Brindar atención médica integral, segura y accesible, integrando diagnóstico oportuno, medicina basada en evidencia y acompañamiento cercano en cada etapa de la vida.",
    bullets: [
      "Protocolos clínicos internacionales certificados",
      "Atención centrada en el paciente y su familia",
      "Acceso ágil a turnos y resultados online",
    ],
  },
  {
    key: "vision",
    icon: Eye,
    title: "Nuestra Visión",
    text: "Ser el hospital referente en medicina de alta complejidad, salud digital y experiencia hospitalaria en Latinoamérica, elevando los estándares de prevención y calidad.",
    bullets: [
      "Equipamiento diagnóstico 3 Tesla y cirugía mínimamente invasiva",
      "Historia clínica digital unificada y encriptada",
      "Formación continua de equipos interdisciplinarios",
    ],
  },
  {
    key: "valores",
    icon: Heart,
    title: "Nuestros Valores",
    text: "Empatía genuina, rigor ético, confidencialidad absoluta de los datos clínicos, respeto por la dignidad humana y compromiso permanente con la mejora continua.",
    bullets: [
      "Encriptación AES-256-GCM y auditoría de accesos",
      "Transparencia en cada diagnóstico e indicación",
      "Calidez humana en consulta y guardia 24hs",
    ],
  },
];

const MARQUEE_TAGS = [
  "Cardiología Avanzada",
  "Guardia Activa 24hs",
  "Resonancia 3 Tesla",
  "Pediatría Integral",
  "Historia Clínica AES-256",
  "Traumatología y Deporte",
  "Neurología Clínica",
  "Turnos Online Instantáneos",
  "Laboratorio Automatizado",
  "Recordatorios WhatsApp",
];

const SECTIONS = [
  { id: "inicio", label: "Inicio" },
  { id: "quienes-somos", label: "Quiénes somos" },
  { id: "servicios", label: "Servicios" },
  { id: "novedades", label: "Novedades" },
  { id: "testimonios", label: "Testimonios" },
  { id: "ubicacion-footer", label: "Ubicación" },
];

export function HomePageClient({
  announcements,
  testimonials,
}: {
  announcements: AnnouncementItem[];
  testimonials: TestimonialItem[];
}) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(heroScroll, [0, 1], ["0%", "24%"]);
  const bgScale = useTransform(heroScroll, [0, 1], [1.02, 1.14]);
  const heroContentY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.25]);

  // Parallax suave para la imagen interior de Quiénes somos
  const aboutImgRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: aboutScroll } = useScroll({
    target: aboutImgRef,
    offset: ["start end", "end start"],
  });
  const aboutImgScale = useTransform(aboutScroll, [0, 0.5, 1], [1.14, 1.02, 1.08]);
  const aboutImgY = useTransform(aboutScroll, [0, 1], ["-6%", "6%"]);

  const [activePillar, setActivePillar] = useState(0);
  const [activeSection, setActiveSection] = useState("inicio");
  const currentPillar = ABOUT_PILLARS[activePillar];

  // Scroll Spy para el indicador lateral de secciones
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative flex flex-col overflow-x-clip">
      {/* Navegador lateral flotante (Scroll Spy) que visualiza tu recorrido en escritorio */}
      <aside
        aria-label="Navegación de secciones"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
      >
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="group flex items-center gap-2.5"
            >
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-all duration-200 ${
                  isActive
                    ? "translate-x-0 bg-brand-700 text-white opacity-100 shadow-sm"
                    : "translate-x-2 bg-[#F6F9F8]/90 text-slate-600 opacity-0 shadow-sm group-hover:translate-x-0 group-hover:opacity-100 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {sec.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-3.5 w-3.5 bg-brand-600 ring-4 ring-brand-500/25"
                    : "h-2.5 w-2.5 bg-slate-400/60 group-hover:bg-brand-500"
                }`}
              />
            </a>
          );
        })}
      </aside>

      {/* =================================================================== */}
      {/* 1. HERO CINEMATOGRÁFICO CON PARALLAX + SCROLL CUE                   */}
      {/* =================================================================== */}
      <section
        id="inicio"
        ref={heroRef}
        className="relative flex min-h-[86vh] flex-col justify-between overflow-hidden bg-[#071A21] text-white"
      >
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 will-change-transform"
          aria-hidden="true"
        >
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: "url('/images/hero-hospital.jpg')" }}
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061820]/92 via-[#09242E]/78 to-[#0B3038]/40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#071A21] via-transparent to-transparent"
        />

        <motion.div
          style={{ y: heroContentY, opacity: heroOpacity }}
          className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-12 px-4 pb-16 pt-20 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:px-8"
        >
          <div className="space-y-7 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_PREMIUM }}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-brand-200 backdrop-blur-xl"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-300" />
              <span>Acreditación Internacional en Calidad y Seguridad Médica</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_PREMIUM }}
              className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[64px]"
            >
              {HOSPITAL_INFO.name}
              <span className="mt-2 block font-serif text-3xl font-normal italic text-brand-300 sm:text-5xl">
                medicina de excelencia, cercanía humana.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: EASE_PREMIUM }}
              className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              {HOSPITAL_INFO.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE_PREMIUM }}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Link
                href="/panel/paciente"
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-brand-400 via-teal-300 to-brand-300 px-8 py-4 text-sm font-extrabold text-slate-950 shadow-xl shadow-brand-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <CalendarCheck className="h-5 w-5" />
                <span>Pedir turno ahora</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/guardia"
                className="inline-flex items-center gap-2 rounded-2xl border border-rose-400/40 bg-emergency-600/90 px-6 py-4 text-sm font-bold text-white shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-emergency-600"
              >
                <Siren className="h-4 w-4" />
                <span>Guardia 24hs</span>
              </Link>

              <Link
                href="/medicos"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-4 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>Directorio médico</span>
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.26, ease: EASE_PREMIUM }}
            className="space-y-4 lg:col-span-5"
          >
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emergency-500/20 text-rose-300 ring-1 ring-rose-400/30">
                    <Siren className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                      Guardia Activa · En vivo
                    </p>
                    <p className="font-display text-base font-bold text-white">
                      Adultos, Pediatría y Trauma
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  Operativa
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-200">
                <span className="flex items-center gap-1.5">
                  <PhoneCall className="h-3.5 w-3.5 text-rose-300" />
                  {HOSPITAL_INFO.emergencyPhone}
                </span>
                <Link
                  href="/guardia"
                  className="inline-flex items-center gap-1 font-semibold text-white hover:text-brand-300"
                >
                  Ver triage <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass-panel p-5">
                <Stethoscope className="mb-2.5 h-5 w-5 text-brand-300" />
                <p className="font-display text-3xl font-extrabold text-white">
                  <AnimatedCounter target={35} prefix="+" />
                </p>
                <p className="mt-1 text-xs text-slate-200">
                  Especialidades médicas
                </p>
              </div>
              <div className="glass-panel p-5">
                <Award className="mb-2.5 h-5 w-5 text-amber-300" />
                <p className="font-display text-3xl font-extrabold text-white">
                  <AnimatedCounter target={98} suffix="%" />
                </p>
                <p className="mt-1 text-xs text-slate-200">
                  Satisfacción verificada
                </p>
              </div>
              <div className="glass-panel col-span-2 flex items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-400/20 text-brand-300 ring-1 ring-brand-300/30">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      Historia Clínica Encriptada AES-256
                    </p>
                    <p className="text-xs text-slate-200">
                      Turnos, recetas e indicaciones protegidas con auditoría
                    </p>
                  </div>
                </div>
                <Clock className="hidden h-5 w-5 shrink-0 text-brand-300 sm:block" />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Indicador visual animado "Deslizá para descubrir" */}
        <a
          href="#quienes-somos"
          className="relative z-10 mx-auto mb-6 inline-flex flex-col items-center gap-1.5 text-xs font-semibold text-brand-200/90 transition hover:text-white"
        >
          <span>Deslizá para descubrir</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="h-5 w-5" />
          </motion.span>
        </a>
      </section>

      {/* Banda animada continua (Marquee) de especialidades */}
      <div className="overflow-hidden border-y border-[#CFDCD9] bg-[#E3ECEA]/90 py-4 dark:border-white/[0.07] dark:bg-white/[0.03]">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="flex w-max items-center gap-6"
        >
          {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#CBD8D6] bg-[#F6F9F8] px-4 py-1.5 text-xs font-bold text-slate-700 shadow-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-300"
            >
              <span className="h-2 w-2 rounded-full bg-brand-500" />
              {tag}
            </span>
          ))}
        </motion.div>
      </div>

      <ScrollConnector label="A continuación · Quiénes somos" />

      {/* =================================================================== */}
      {/* 2. QUIÉNES SOMOS — REVELADO CON SCROLL + PARALLAX DE IMAGEN         */}
      {/* =================================================================== */}
      <ScrollRevealSection
        id="quienes-somos"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div ref={aboutImgRef} className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#CFDCD9] shadow-soft-lg dark:border-white/10">
              <motion.img
                style={{ scale: aboutImgScale, y: aboutImgY }}
                src="/images/hospital-atrium.jpg"
                alt="Atrio luminoso y sala de espera moderna de Hospital San Lucas"
                className="h-[420px] w-full object-cover will-change-transform sm:h-[490px]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent"
              />
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: EASE_PREMIUM }}
                className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/20 bg-slate-950/60 p-4 text-white backdrop-blur-xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">
                      +30 años cuidando familias
                    </p>
                    <p className="font-display text-base font-bold">
                      Arquitectura pensada para el bienestar y la calma
                    </p>
                  </div>
                  <span className="hidden rounded-xl bg-brand-500/25 px-3 py-1.5 font-display text-lg font-extrabold text-brand-200 sm:block">
                    JCI
                  </span>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <span className="section-eyebrow">Quiénes somos</span>

            <h2 className="font-display text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl lg:text-[42px] dark:text-white">
              Ciencia médica de vanguardia con{" "}
              <span className="font-serif font-normal italic text-brand-700 dark:text-brand-400">
                trato profundamente humano
              </span>
            </h2>

            <div className="flex flex-wrap gap-2.5">
              {ABOUT_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                const active = activePillar === idx;
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    onClick={() => setActivePillar(idx)}
                    className={`relative inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition ${
                      active
                        ? "text-white"
                        : "border border-[#CBD8D6] bg-[#F6F9F8] text-slate-700 hover:border-brand-400 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-300"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="about-pillar-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-brand-700 to-teal-600 shadow-md shadow-brand-700/20"
                      />
                    )}
                    <Icon className="h-4 w-4" />
                    {pillar.title.replace("Nuestra ", "").replace("Nuestros ", "")}
                  </button>
                );
              })}
            </div>

            <motion.div
              key={currentPillar.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_PREMIUM }}
              className="card-surface space-y-5 p-7"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {currentPillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {currentPillar.text}
                </p>
              </div>

              <ul className="space-y-2.5 border-t border-[#D4E0DE] pt-4 dark:border-white/[0.08]">
                {currentPillar.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </ScrollRevealSection>

      <ScrollConnector label="A continuación · Servicios destacados" />

      {/* =================================================================== */}
      {/* 3. SERVICIOS DESTACADOS — BENTO GRID CON SPOTLIGHT + REVELADO       */}
      {/* =================================================================== */}
      <ScrollRevealSection
        id="servicios"
        className="relative border-y border-[#D4E0DE] bg-[#E5EEEC]/65 py-20 backdrop-blur-sm dark:border-white/[0.06] dark:bg-white/[0.015]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="section-eyebrow">Servicios destacados</span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                Atención integral diseñada para{" "}
                <span className="font-serif font-normal italic text-brand-700 dark:text-brand-400">
                  cada necesidad
                </span>
              </h2>
            </div>
            <Link
              href="/especialidades"
              className="btn-secondary self-start sm:self-auto"
            >
              Ver todas las especialidades
              <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeIn>

          <StaggerContainer className="mt-12 grid gap-5 md:grid-cols-6">
            {FEATURED_SERVICES.map((service, idx) => {
              const spanClass =
                idx === 0
                  ? "md:col-span-4"
                  : idx === 1
                    ? "md:col-span-2"
                    : idx === 2
                      ? "md:col-span-2"
                      : idx === 3
                        ? "md:col-span-4"
                        : "md:col-span-3";

              return (
                <StaggerItem key={service.title} className={spanClass}>
                  <SpotlightCard
                    className={`h-full rounded-3xl ${
                      service.highlight
                        ? "border border-rose-300/60 bg-gradient-to-br from-emergency-600 via-rose-600 to-red-700 text-white shadow-xl shadow-emergency-600/20"
                        : "card-interactive"
                    }`}
                  >
                    <Link
                      href={service.href}
                      className="group relative flex h-full flex-col justify-between p-7"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div
                            className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl p-3.5 transition-transform duration-300 group-hover:scale-110 ${
                              service.highlight
                                ? "bg-white/15 text-white backdrop-blur-sm"
                                : "bg-brand-100/80 text-brand-700 group-hover:bg-brand-700 group-hover:text-white dark:bg-brand-500/15 dark:text-brand-300"
                            }`}
                          >
                            <SpecialtyIcon name={service.icon} className="h-6 w-6" />
                          </div>

                          <span
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                              service.highlight
                                ? "bg-white/15 text-white"
                                : "bg-[#E6EFED] text-slate-600 group-hover:bg-brand-100 group-hover:text-brand-700 dark:bg-white/[0.06] dark:text-slate-400"
                            }`}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </div>

                        <h3
                          className={`mt-6 font-display text-xl font-bold ${
                            service.highlight
                              ? "text-white"
                              : "text-slate-900 dark:text-white"
                          }`}
                        >
                          {service.title}
                        </h3>

                        <p
                          className={`mt-2.5 text-sm leading-relaxed ${
                            service.highlight
                              ? "max-w-xl text-rose-100"
                              : "text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          {service.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center gap-2 text-xs font-bold">
                        <span
                          className={
                            service.highlight
                              ? "text-white"
                              : "text-brand-700 dark:text-brand-400"
                          }
                        >
                          {service.highlight
                            ? "Ver protocolos y teléfonos de urgencia"
                            : "Explorar servicio"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </Link>
                  </SpotlightCard>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </ScrollRevealSection>

      <ScrollConnector label="A continuación · Noticias y avisos" />

      {/* =================================================================== */}
      {/* 4. NOTICIAS, CAMPAÑAS Y AVISOS                                      */}
      {/* =================================================================== */}
      <ScrollRevealSection
        id="novedades"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <FadeIn className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="section-eyebrow">
              <Bell className="h-3.5 w-3.5" />
              Noticias y avisos
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
              Campañas vigentes y novedades
            </h2>
          </div>
          <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400">
            Información actualizada sobre vacunación, horarios especiales y
            jornadas abiertas de prevención.
          </p>
        </FadeIn>

        <StaggerContainer className="mt-12 grid gap-6 md:grid-cols-3">
          {announcements.map((item) => (
            <StaggerItem key={item.id}>
              <SpotlightCard className="card-interactive h-full rounded-3xl">
                <article className="flex h-full flex-col justify-between overflow-hidden">
                  <div
                    className={`h-1.5 w-full ${
                      item.isUrgent
                        ? "bg-gradient-to-r from-amber-500 to-orange-500"
                        : "bg-gradient-to-r from-brand-600 to-teal-400"
                    }`}
                  />
                  <div className="flex flex-1 flex-col justify-between p-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                            item.isUrgent
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                              : "bg-brand-100/80 text-brand-800 dark:bg-brand-500/15 dark:text-brand-300"
                          }`}
                        >
                          {item.category}
                        </span>
                        <time className="text-xs font-medium text-slate-500">
                          {formatDateAR(item.publishedAt)}
                        </time>
                      </div>

                      <h3 className="mt-5 font-display text-lg font-bold leading-snug text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.summary}
                      </p>
                    </div>

                    <p className="mt-6 rounded-2xl bg-[#E8F0EE]/85 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-white/[0.04] dark:text-slate-300">
                      {item.content}
                    </p>
                  </div>
                </article>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </ScrollRevealSection>

      <ScrollConnector label="A continuación · Testimonios" />

      {/* =================================================================== */}
      {/* 5. TESTIMONIOS DE PACIENTES EN CARRUSEL                             */}
      {/* =================================================================== */}
      <ScrollRevealSection
        id="testimonios"
        className="relative border-t border-[#D4E0DE] bg-gradient-to-b from-[#E4EEEC]/70 to-transparent py-20 dark:border-white/[0.06] dark:from-white/[0.02]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
            <span className="section-eyebrow">Testimonios</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
              Historias reales de quienes{" "}
              <span className="font-serif font-normal italic text-brand-700 dark:text-brand-400">
                confían en nosotros
              </span>
            </h2>
          </FadeIn>

          <FadeIn delay={0.1}>
            <TestimonialCarousel items={testimonials} />
          </FadeIn>
        </div>
      </ScrollRevealSection>

      {/* =================================================================== */}
      {/* 6. CTA FINAL                                                        */}
      {/* =================================================================== */}
      <ScrollRevealSection className="mx-auto w-full max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#0B2E34] via-[#0F3C43] to-brand-900 p-10 text-white shadow-2xl sm:p-14 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-200">
                <CalendarCheck className="h-3.5 w-3.5" />
                Turnos 100% online · Recordatorios WhatsApp y Email
              </span>
              <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                Tu salud organizada, clara y protegida en un solo portal.
              </h2>
              <p className="text-sm text-slate-200 sm:text-base">
                Elegí especialidad, médico y horario en segundos. Accedé a tus
                diagnósticos, recetas e indicaciones médicas en cualquier momento.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/registro"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#F5F9F8] px-7 py-4 text-sm font-extrabold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
              >
                Crear cuenta de paciente
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-4 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                Iniciar sesión
              </Link>
            </div>
          </div>
        </div>
      </ScrollRevealSection>
    </div>
  );
}
