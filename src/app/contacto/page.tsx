import { Mail, MessageCircle, Phone, Siren, Clock } from "lucide-react";
import { HOSPITAL_INFO } from "@/lib/static-data";
import { ContactFormClient } from "@/components/ContactFormClient";

export default function ContactoPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Atención al paciente
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Contacto
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Estamos disponibles por teléfono, WhatsApp y correo electrónico para
          resolver tus dudas sobre turnos, coberturas y servicios.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Canales directos */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-emergency-200 bg-emergency-50 p-5 dark:border-emergency-900/70 dark:bg-emergency-950/30">
            <div className="flex items-center gap-3 text-emergency-700 dark:text-emergency-400">
              <Siren className="h-5 w-5" />
              <h2 className="font-display font-bold">Emergencias 24hs</h2>
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-emergency-700 dark:text-emergency-300">
              {HOSPITAL_INFO.emergencyPhone}
            </p>
            <p className="mt-1 text-xs text-emergency-800/80 dark:text-emergency-200/80">
              Solo para urgencias médicas. Guardia directa: {HOSPITAL_INFO.emergencyShort}
            </p>
          </div>

          <div className="card-surface space-y-4 p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Central de Turnos e Informes
                </p>
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {HOSPITAL_INFO.generalPhone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  WhatsApp Oficial
                </p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {HOSPITAL_INFO.whatsappDisplay}
                </p>
                <a
                  href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hola%20Hospital%20San%20Lucas,%20quisiera%20hacer%20una%20consulta.`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chatear por WhatsApp
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Correo Electrónico
                </p>
                <a
                  href={`mailto:${HOSPITAL_INFO.email}`}
                  className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                >
                  {HOSPITAL_INFO.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Atención telefónica: {HOSPITAL_INFO.hours.consultorios}
              </p>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="card-surface p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Envianos un mensaje
          </h2>
          <p className="mb-6 mt-1 text-sm text-slate-500 dark:text-slate-400">
            Completá tus datos y un representante de atención al paciente se
            pondrá en contacto.
          </p>
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
