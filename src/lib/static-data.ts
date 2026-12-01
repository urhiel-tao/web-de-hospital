/**
 * Datos institucionales estáticos y de respaldo para las páginas públicas.
 * Cuando PostgreSQL está activo, las páginas consumen datos en vivo de Prisma
 * y utilizan estos registros como fallback limpio si aún no se corrió el seed.
 */

export const HOSPITAL_INFO = {
  name: "Hospital San Lucas",
  slogan: "Medicina de excelencia, cercanía humana.",
  subtitle:
    "Atención médica integral con tecnología diagnóstica de última generación, más de 35 especialidades y guardia activa las 24 horas.",
  address: "Av. del Libertador 2850, Palermo, Ciudad Autónoma de Buenos Aires",
  shortAddress: "Av. del Libertador 2850, CABA",
  emergencyPhone: "0800-333-0107",
  emergencyShort: "107 / (011) 4809-9111",
  generalPhone: "(011) 4809-5000",
  whatsappNumber: "5491148095000",
  whatsappDisplay: "+54 9 11 4809-5000",
  email: "contacto@hospitalsanlucas.com",
  hours: {
    guardia: "Todos los días, las 24 horas",
    consultorios: "Lunes a Viernes de 07:30 a 20:30 · Sábados de 08:00 a 14:00",
    laboratorio: "Lunes a Sábado de 07:00 a 13:00 (extracciones hasta 11:30)",
    visitas: "Todos los días de 11:00 a 13:00 y de 17:00 a 20:00",
  },
  mapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=-58.4205%2C-34.5815%2C-58.4045%2C-34.5715&layer=mapnik&marker=-34.5765%2C-58.4125",
  mapExternalUrl:
    "https://www.openstreetmap.org/?mlat=-34.5765&mlon=-58.4125#map=16/-34.5765/-58.4125",
};

export const FEATURED_SERVICES = [
  {
    title: "Guardia General y Pediátrica 24hs",
    description:
      "Atención inmediata con sistema de triage informatizado, shockroom equipado y especialistas de guardia activa todo el año.",
    icon: "Siren",
    highlight: true,
    href: "/guardia",
  },
  {
    title: "Diagnóstico por Imágenes",
    description:
      "Resonancia magnética 3 Tesla, tomografía multicorte, ecografía Doppler y mamografía digital con resultados online.",
    icon: "Scan",
    highlight: false,
    href: "/especialidades",
  },
  {
    title: "Laboratorio de Análisis Clínicos",
    description:
      "Procesamiento automatizado de alta precisión con entrega de resultados encriptados en tu Portal de Paciente.",
    icon: "FlaskConical",
    highlight: false,
    href: "/especialidades",
  },
  {
    title: "Centro Quirúrgico de Alta Complejidad",
    description:
      "8 quirófanos inteligentes preparados para cirugía cardiovascular, traumatológica y procedimientos mínimamente invasivos.",
    icon: "Activity",
    highlight: false,
    href: "/especialidades",
  },
  {
    title: "Telemedicina y Seguimiento",
    description:
      "Consultas de seguimiento, recetas digitales y recordatorios automáticos por Email y WhatsApp para cuidar tu tratamiento.",
    icon: "Video",
    highlight: false,
    href: "/login",
  },
  {
    title: "Internación y Cuidados Intensivos",
    description:
      "Habitaciones individuales diseñadas para el bienestar del paciente y su familia, con enfermería especializada 24/7.",
    icon: "BedDouble",
    highlight: false,
    href: "/contacto",
  },
];

export const FALLBACK_SPECIALTIES = [
  {
    id: "spec-cardio",
    slug: "cardiologia",
    name: "Cardiología",
    description:
      "Prevención, diagnóstico y tratamiento integral de enfermedades cardiovasculares, hipertensión y arritmias.",
    icon: "HeartPulse",
    color: "rose",
    floor: "Piso 2 · Ala Norte",
    _count: { doctors: 2 },
  },
  {
    id: "spec-pediatria",
    slug: "pediatria",
    name: "Pediatría",
    description:
      "Seguimiento del crecimiento infantil, controles de niño sano, vacunación y atención pediátrica integral.",
    icon: "Baby",
    color: "sky",
    floor: "Piso 1 · Ala Sur",
    _count: { doctors: 1 },
  },
  {
    id: "spec-trauma",
    slug: "traumatologia",
    name: "Traumatología y Ortopedia",
    description:
      "Lesiones deportivas, cirugía articular, columna vertebral y rehabilitación integral del aparato locomotor.",
    icon: "Bone",
    color: "amber",
    floor: "Planta Baja · Sector B",
    _count: { doctors: 1 },
  },
  {
    id: "spec-neuro",
    slug: "neurologia",
    name: "Neurología",
    description:
      "Evaluación y manejo de cefaleas, trastornos del sueño, memoria, epilepsia y enfermedades cerebrovasculares.",
    icon: "Brain",
    color: "violet",
    floor: "Piso 3 · Ala Norte",
    _count: { doctors: 1 },
  },
  {
    id: "spec-gineco",
    slug: "ginecologia",
    name: "Ginecología y Obstetricia",
    description:
      "Salud integral de la mujer, controles preventivos anuales, seguimiento del embarazo y medicina materno-fetal.",
    icon: "HeartHandshake",
    color: "pink",
    floor: "Piso 2 · Ala Sur",
    _count: { doctors: 1 },
  },
  {
    id: "spec-derma",
    slug: "dermatologia",
    name: "Dermatología",
    description:
      "Dermatología clínica, control digital de lunares, alergias cutáneas y tratamientos dermatológicos modernos.",
    icon: "Sparkles",
    color: "emerald",
    floor: "Piso 3 · Ala Sur",
    _count: { doctors: 1 },
  },
  {
    id: "spec-clinica",
    slug: "clinica-medica",
    name: "Clínica Médica",
    description:
      "Atención primaria de adultos, chequeos preventivos anuales y coordinación multidisciplinaria de patologías crónicas.",
    icon: "Stethoscope",
    color: "teal",
    floor: "Piso 1 · Ala Norte",
    _count: { doctors: 1 },
  },
  {
    id: "spec-oftalmo",
    slug: "oftalmologia",
    name: "Oftalmología",
    description:
      "Control de agudeza visual, fondo de ojo, glaucoma, cataratas y cirugía refractiva láser de precisión.",
    icon: "Eye",
    color: "cyan",
    floor: "Piso 4 · Ala Norte",
    _count: { doctors: 1 },
  },
];

export const FALLBACK_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    title: "Campaña de Vacunación Antigripal 2026",
    summary:
      "Ya se encuentran habilitados los turnos prioritarios para mayores de 65 años, embarazadas, personal de salud y grupos de riesgo.",
    content:
      "El Vacunatorio Central atiende de lunes a sábados de 08:00 a 18:00 hs. Traé tu DNI y carnet de vacunación.",
    category: "Vacunación",
    isUrgent: false,
    publishedAt: new Date("2026-11-24T12:00:00Z").toISOString(),
  },
  {
    id: "ann-2",
    title: "Nuevos horarios extendidos de Laboratorio Clínico",
    summary:
      "Sumamos atención los sábados hasta las 13:00 hs y entrega digital de resultados en menos de 24 horas.",
    content:
      "Las extracciones de rutina se realizan de 07:00 a 11:30 hs por orden de llegada o con turno programado desde el Portal de Paciente.",
    category: "Horarios",
    isUrgent: false,
    publishedAt: new Date("2026-11-18T12:00:00Z").toISOString(),
  },
  {
    id: "ann-3",
    title: "Jornada Gratuita de Prevención Cardiovascular",
    summary:
      "Este viernes realizaremos controles de presión arterial, glucemia y asesoramiento nutricional abiertos a la comunidad.",
    content:
      "Te esperamos en el Hall Central de 09:00 a 15:00 hs sin necesidad de turno previo.",
    category: "Prevención",
    isUrgent: true,
    publishedAt: new Date("2026-11-28T12:00:00Z").toISOString(),
  },
];

export const FALLBACK_TESTIMONIALS = [
  {
    id: "test-1",
    patientName: "María Eugenia Fernández",
    specialtyName: "Cardiología",
    rating: 5,
    quote:
      "La calidad humana de la Dra. Martínez y todo el equipo de enfermería fue increíble. Pude sacar el turno en dos minutos y recibí el recordatorio por WhatsApp.",
  },
  {
    id: "test-2",
    patientName: "Martín Ignacio Gómez",
    specialtyName: "Traumatología",
    rating: 5,
    quote:
      "Me operaron de ligamento cruzado y el seguimiento postoperatorio fue impecable. Tener las indicaciones y recetas digitales en mi perfil me simplificó todo.",
  },
  {
    id: "test-3",
    patientName: "Lucía Belén Morales",
    specialtyName: "Pediatría",
    rating: 5,
    quote:
      "Llevamos a nuestros dos hijos desde que nacieron. Las instalaciones son impecables, luminosas y la guardia pediátrica nos resolvió una urgencia con enorme contención.",
  },
  {
    id: "test-4",
    patientName: "Carlos Alberto Ríos",
    specialtyName: "Clínica Médica",
    rating: 5,
    quote:
      "Hice mi chequeo anual completo en una sola mañana. Excelente organización de los turnos, puntualidad y trato muy respetuoso.",
  },
];

export const FAQ_ITEMS = [
  {
    category: "Turnos",
    question: "¿Cómo puedo solicitar, reprogramar o cancelar un turno?",
    answer:
      "Podés gestionar tus turnos las 24 horas desde el Portal de Paciente eligiendo especialidad, médico, fecha y horario disponible. También podés reprogramar o cancelar hasta 2 horas antes de la consulta sin costo.",
  },
  {
    category: "Obras Sociales",
    question: "¿Con qué obras sociales y prepagas trabajan?",
    answer:
      "Trabajamos con OSDE, Swiss Medical, Galeno, Medifé, Omint, Accord Salud, Hospital Italiano Plan de Salud, IOMA, PAMI (especialidades adheridas) y atención particular. Recordá cargar tu credencial en tu perfil de paciente.",
  },
  {
    category: "Guardia",
    question: "¿Cuándo debo acudir a la Guardia de Emergencias?",
    answer:
      "La Guardia 24hs atiende urgencias y emergencias: dolor de pecho, dificultad respiratoria, pérdida de conciencia, traumatismos graves, fiebre alta persistente o síntomas neurológicos agudos. Para controles de rutina, solicitá turno programado.",
  },
  {
    category: "Historia Clínica",
    question: "¿Cómo protegen la privacidad de mi historia clínica?",
    answer:
      "Todos los diagnósticos, indicaciones, recetas y antecedentes se almacenan encriptados con estándar AES-256-GCM. Además, cada acceso a tu ficha clínica queda registrado en un log de auditoría conforme a buenas prácticas de confidencialidad médica.",
  },
  {
    category: "Recordatorios",
    question: "¿Cómo activo los recordatorios por WhatsApp o Email?",
    answer:
      "Ingresá a tu Portal de Paciente, abrí la pestaña 'Mi Perfil' y elegí tu canal preferido (Email, WhatsApp o Ambos). Enviamos un recordatorio automático antes de cada consulta.",
  },
  {
    category: "Documentación",
    question: "¿Qué documentación debo llevar el día de la consulta?",
    answer:
      "Presentate 15 minutos antes con tu DNI físico o digital, credencial de obra social/prepaga vigente y estudios previos si los tuvieras.",
  },
];

export const INSURANCE_PROVIDERS = [
  "Particular",
  "OSDE",
  "Swiss Medical",
  "Galeno",
  "Medifé",
  "Omint",
  "Accord Salud",
  "IOMA",
  "PAMI",
  "OSPAT",
];
