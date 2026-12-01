import { Bus, Car, Clock, ExternalLink, MapPin, Train, Accessibility } from "lucide-react";
import { HOSPITAL_INFO } from "@/lib/static-data";

export default function UbicacionPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Cómo llegar
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Ubicación y Localidad
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Ubicados estratégicamente en Palermo, CABA, con acceso rápido en
          transporte público, ingreso diferenciado para ambulancias y
          estacionamiento cubierto.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Mapa principal */}
        <div className="lg:col-span-7">
          <div className="card-surface overflow-hidden">
            <iframe
              title="Mapa interactivo de Hospital San Lucas"
              src={HOSPITAL_INFO.mapEmbedUrl}
              className="h-[420px] w-full border-0"
              loading="lazy"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {HOSPITAL_INFO.address}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ingreso de Guardia 24hs sobre calle lateral J. Salguero 2855
                  </p>
                </div>
              </div>
              <a
                href={HOSPITAL_INFO.mapExternalUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary text-xs"
              >
                Abrir mapa completo
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Transporte público y accesos */}
        <div className="space-y-5 lg:col-span-5">
          <div className="card-surface p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
                <Bus className="h-5 w-5" />
              </span>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Colectivos
              </h2>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Líneas con parada a menos de 100 metros de la entrada principal:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["10", "37", "59", "60", "67", "102", "130"].map((line) => (
                <span
                  key={line}
                  className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Línea {line}
                </span>
              ))}
            </div>
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                <Train className="h-5 w-5" />
              </span>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Subte y Tren
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                • <strong>Subte Línea D</strong>: Estación Bulnes o Scalabrini
                Ortiz (a 7 cuadras).
              </li>
              <li>
                • <strong>Tren Mitre (Ramal Tigre)</strong>: Estación Lisandro de
                la Torre / 3 de Febrero.
              </li>
              <li>
                • <strong>Tren San Martín</strong>: Estación Palermo.
              </li>
            </ul>
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                <Car className="h-5 w-5" />
              </span>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Auto y Accesibilidad
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  Estacionamiento subterráneo 24hs con 1 hora bonificada para
                  pacientes con turno.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Accessibility className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  Rampas, ascensores camilleros y sillas de ruedas disponibles en
                  recepción sin cargo.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
