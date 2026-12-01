import Link from "next/link";
import { FAQ_ITEMS } from "@/lib/static-data";
import { FaqAccordionClient } from "@/components/FaqAccordionClient";

export default function PreguntasFrecuentesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Centro de ayuda
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Preguntas Frecuentes
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Respuestas rápidas sobre turnos, cobertura médica, guardia y privacidad
          de tu historia clínica digital.
        </p>
      </div>

      <FaqAccordionClient items={FAQ_ITEMS} />

      <div className="card-surface mt-10 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            ¿Tenés otra consulta?
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Escribinos por nuestro formulario o por WhatsApp y te ayudamos.
          </p>
        </div>
        <Link href="/contacto" className="btn-primary shrink-0">
          Ir a Contacto
        </Link>
      </div>
    </div>
  );
}
