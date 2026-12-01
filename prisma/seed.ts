import { PrismaClient, Role, AppointmentStatus, ReminderChannel } from "@prisma/client";
import bcrypt from "bcryptjs";
import { encryptSensitive } from "../src/lib/crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🏥 Iniciando seed de Hospital San Lucas...");

  // 1. Especialidades médicas
  const specialtiesData = [
    {
      slug: "cardiologia",
      name: "Cardiología",
      description:
        "Prevención, diagnóstico y tratamiento integral de enfermedades cardiovasculares, hipertensión y arritmias.",
      icon: "HeartPulse",
      color: "rose",
      floor: "Piso 2 · Ala Norte",
    },
    {
      slug: "pediatria",
      name: "Pediatría",
      description:
        "Seguimiento del crecimiento infantil, controles de niño sano, vacunación y atención pediátrica integral.",
      icon: "Baby",
      color: "sky",
      floor: "Piso 1 · Ala Sur",
    },
    {
      slug: "traumatologia",
      name: "Traumatología y Ortopedia",
      description:
        "Lesiones deportivas, cirugía articular, columna vertebral y rehabilitación integral del aparato locomotor.",
      icon: "Bone",
      color: "amber",
      floor: "Planta Baja · Sector B",
    },
    {
      slug: "neurologia",
      name: "Neurología",
      description:
        "Evaluación y manejo de cefaleas, trastornos del sueño, memoria, epilepsia y enfermedades cerebrovasculares.",
      icon: "Brain",
      color: "violet",
      floor: "Piso 3 · Ala Norte",
    },
    {
      slug: "ginecologia",
      name: "Ginecología y Obstetricia",
      description:
        "Salud integral de la mujer, controles preventivos anuales, seguimiento del embarazo y medicina materno-fetal.",
      icon: "HeartHandshake",
      color: "pink",
      floor: "Piso 2 · Ala Sur",
    },
    {
      slug: "dermatologia",
      name: "Dermatología",
      description:
        "Dermatología clínica, control digital de lunares, alergias cutáneas y tratamientos dermatológicos modernos.",
      icon: "Sparkles",
      color: "emerald",
      floor: "Piso 3 · Ala Sur",
    },
    {
      slug: "clinica-medica",
      name: "Clínica Médica",
      description:
        "Atención primaria de adultos, chequeos preventivos anuales y coordinación multidisciplinaria de patologías crónicas.",
      icon: "Stethoscope",
      color: "teal",
      floor: "Piso 1 · Ala Norte",
    },
    {
      slug: "oftalmologia",
      name: "Oftalmología",
      description:
        "Control de agudeza visual, fondo de ojo, glaucoma, cataratas y cirugía refractiva láser de precisión.",
      icon: "Eye",
      color: "cyan",
      floor: "Piso 4 · Ala Norte",
    },
  ];

  const specialties: Record<string, { id: string; name: string }> = {};
  for (const spec of specialtiesData) {
    const record = await prisma.specialty.upsert({
      where: { slug: spec.slug },
      update: spec,
      create: spec,
    });
    specialties[spec.slug] = { id: record.id, name: record.name };
  }

  // 2. Usuario Administrativo (ADMIN)
  const adminHash = await bcrypt.hash("Admin123!", 12);
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@hospitalsanlucas.com" },
    update: {},
    create: {
      email: "admin@hospitalsanlucas.com",
      passwordHash: adminHash,
      role: Role.ADMIN,
      firstName: "Valentina",
      lastName: "Quiroga",
      phone: "+54 11 4809-5001",
    },
  });

  // 3. Médicos (DOCTOR) + agendas semanales
  const doctorHash = await bcrypt.hash("Doctor123!", 12);
  const doctorsSeed = [
    {
      email: "dra.martinez@hospitalsanlucas.com",
      firstName: "Sofía",
      lastName: "Martínez",
      phone: "+54 11 4809-5101",
      specialtySlug: "cardiologia",
      licenseNumber: "MN 142.815",
      officeRoom: "Consultorio 204",
      yearsExperience: 14,
      bio: "Cardióloga clínica especialista en hipertensión arterial, prevención cardiovascular y ecocardiografía Doppler. Egresada con diploma de honor UBA.",
      days: [1, 2, 3, 4, 5],
      startTime: "09:00",
      endTime: "14:00",
    },
    {
      email: "dr.sanchez@hospitalsanlucas.com",
      firstName: "Alejandro",
      lastName: "Sánchez",
      phone: "+54 11 4809-5102",
      specialtySlug: "pediatria",
      licenseNumber: "MN 138.402",
      officeRoom: "Consultorio 108",
      yearsExperience: 12,
      bio: "Médico pediatra con orientación en seguimiento del recién nacido, neurodesarrollo infantil y medicina preventiva escolar.",
      days: [1, 2, 3, 4, 5, 6],
      startTime: "08:30",
      endTime: "13:30",
    },
    {
      email: "dr.lopez@hospitalsanlucas.com",
      firstName: "Federico",
      lastName: "López Vidal",
      phone: "+54 11 4809-5103",
      specialtySlug: "traumatologia",
      licenseNumber: "MN 151.990",
      officeRoom: "Consultorio 012",
      yearsExperience: 10,
      bio: "Especialista en Traumatología y Medicina del Deporte. Cirugía artroscópica de rodilla y hombro.",
      days: [1, 3, 5],
      startTime: "14:00",
      endTime: "19:00",
    },
    {
      email: "dra.benitez@hospitalsanlucas.com",
      firstName: "Carolina",
      lastName: "Benítez",
      phone: "+54 11 4809-5104",
      specialtySlug: "neurologia",
      licenseNumber: "MN 146.220",
      officeRoom: "Consultorio 302",
      yearsExperience: 11,
      bio: "Neuróloga de adultos especializada en cefaleas complejas, medicina del sueño y trastornos cognitivos.",
      days: [2, 4, 5],
      startTime: "10:00",
      endTime: "16:00",
    },
    {
      email: "dra.navarro@hospitalsanlucas.com",
      firstName: "Julieta",
      lastName: "Navarro",
      phone: "+54 11 4809-5105",
      specialtySlug: "ginecologia",
      licenseNumber: "MN 149.110",
      officeRoom: "Consultorio 215",
      yearsExperience: 9,
      bio: "Ginecóloga y obstetra dedicada al cuidado integral de la mujer, obstetricia de bajo y alto riesgo y salud hormonal.",
      days: [1, 2, 4, 5],
      startTime: "09:00",
      endTime: "15:00",
    },
    {
      email: "dr.castro@hospitalsanlucas.com",
      firstName: "Diego",
      lastName: "Castro",
      phone: "+54 11 4809-5106",
      specialtySlug: "clinica-medica",
      licenseNumber: "MN 133.504",
      officeRoom: "Consultorio 102",
      yearsExperience: 16,
      bio: "Jefe de Clínica Médica. Especializado en chequeos ejecutivos preventivos, síndrome metabólico y medicina interna.",
      days: [1, 2, 3, 4, 5],
      startTime: "08:00",
      endTime: "13:00",
    },
    {
      email: "dra.romero@hospitalsanlucas.com",
      firstName: "Camila",
      lastName: "Romero",
      phone: "+54 11 4809-5107",
      specialtySlug: "dermatologia",
      licenseNumber: "MN 158.311",
      officeRoom: "Consultorio 310",
      yearsExperience: 8,
      bio: "Dermatóloga clínica, dermatoscopía digital para prevención de melanoma y manejo de patologías inflamatorias cutáneas.",
      days: [1, 3, 4, 6],
      startTime: "09:30",
      endTime: "14:00",
    },
    {
      email: "dr.ferrari@hospitalsanlucas.com",
      firstName: "Lucas",
      lastName: "Ferrari",
      phone: "+54 11 4809-5108",
      specialtySlug: "oftalmologia",
      licenseNumber: "MN 144.678",
      officeRoom: "Consultorio 405",
      yearsExperience: 13,
      bio: "Médico oftalmólogo especializado en retina, glaucoma y cirugía refractiva de alta precisión.",
      days: [2, 3, 5],
      startTime: "13:00",
      endTime: "18:00",
    },
  ];

  const createdDoctors: Record<string, { id: string; specialtyId: string; userId: string }> = {};

  for (const doc of doctorsSeed) {
    const user = await prisma.user.upsert({
      where: { email: doc.email },
      update: {},
      create: {
        email: doc.email,
        passwordHash: doctorHash,
        role: Role.DOCTOR,
        firstName: doc.firstName,
        lastName: doc.lastName,
        phone: doc.phone,
      },
    });

    const spec = specialties[doc.specialtySlug];
    const profile = await prisma.doctorProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        specialtyId: spec.id,
        licenseNumber: doc.licenseNumber,
        bio: doc.bio,
        officeRoom: doc.officeRoom,
        yearsExperience: doc.yearsExperience,
      },
    });

    for (const dayOfWeek of doc.days) {
      await prisma.doctorSchedule.upsert({
        where: {
          doctorId_dayOfWeek_startTime: {
            doctorId: profile.id,
            dayOfWeek,
            startTime: doc.startTime,
          },
        },
        update: {},
        create: {
          doctorId: profile.id,
          dayOfWeek,
          startTime: doc.startTime,
          endTime: doc.endTime,
          slotMinutes: 30,
          isActive: true,
        },
      });
    }

    createdDoctors[doc.email] = {
      id: profile.id,
      specialtyId: spec.id,
      userId: user.id,
    };
  }

  // 4. Pacientes (PATIENT) con datos médicos encriptados
  const patientHash = await bcrypt.hash("Paciente123!", 12);
  const patientsSeed = [
    {
      email: "paciente@ejemplo.com",
      firstName: "Mateo",
      lastName: "Gómez",
      phone: "+54 9 11 5542-8810",
      dni: "36421980",
      birthDate: new Date("1992-05-14T00:00:00Z"),
      gender: "Masculino",
      address: "Av. Santa Fe 3420, Piso 4B",
      city: "Ciudad Autónoma de Buenos Aires",
      insuranceProvider: "OSDE",
      insurancePlan: "Plan 310",
      insuranceNumber: "61-0458921-01",
      bloodType: "O+",
      allergies: "Alergia leve a la penicilina (erupción cutánea). Sin alergias alimentarias.",
      medicalHistory:
        "Antecedente familiar de hipertensión arterial. Apendicectomía en 2015 sin complicaciones. Practica running 3 veces por semana.",
      emergencyContactName: "Clara Gómez",
      emergencyContactPhone: "+54 9 11 5542-8811",
      reminderChannel: ReminderChannel.BOTH,
      whatsappNumber: "+54 9 11 5542-8810",
    },
    {
      email: "laura.pereyra@ejemplo.com",
      firstName: "Laura",
      lastName: "Pereyra",
      phone: "+54 9 11 6230-1190",
      dni: "31887452",
      birthDate: new Date("1986-09-22T00:00:00Z"),
      gender: "Femenino",
      address: "Cabildo 1840",
      city: "Ciudad Autónoma de Buenos Aires",
      insuranceProvider: "Swiss Medical",
      insurancePlan: "SMG30",
      insuranceNumber: "8000-239481-00",
      bloodType: "A+",
      allergies: "Sin alergias medicamentosas conocidas.",
      medicalHistory: "Hipotiroidismo controlado con levotiroxina 50 mcg diarios.",
      emergencyContactName: "Jorge Pereyra",
      emergencyContactPhone: "+54 9 11 6230-1191",
      reminderChannel: ReminderChannel.EMAIL,
      whatsappNumber: "+54 9 11 6230-1190",
    },
    {
      email: "carlos.mendez@ejemplo.com",
      firstName: "Carlos",
      lastName: "Méndez",
      phone: "+54 9 11 4912-3304",
      dni: "24910332",
      birthDate: new Date("1975-03-08T00:00:00Z"),
      gender: "Masculino",
      address: "Av. Corrientes 4510",
      city: "Ciudad Autónoma de Buenos Aires",
      insuranceProvider: "Galeno",
      insurancePlan: "Oro 330",
      insuranceNumber: "0045-998120",
      bloodType: "B+",
      allergies: "AINEs (ibuprofeno provoca gastritis severa).",
      medicalHistory: "Hipertensión estadio 1 en tratamiento. Ex fumador desde 2019.",
      emergencyContactName: "Marta Méndez",
      emergencyContactPhone: "+54 9 11 4912-3305",
      reminderChannel: ReminderChannel.WHATSAPP,
      whatsappNumber: "+54 9 11 4912-3304",
    },
  ];

  const createdPatients: Record<string, { id: string; userId: string }> = {};
  for (const pat of patientsSeed) {
    const user = await prisma.user.upsert({
      where: { email: pat.email },
      update: {},
      create: {
        email: pat.email,
        passwordHash: patientHash,
        role: Role.PATIENT,
        firstName: pat.firstName,
        lastName: pat.lastName,
        phone: pat.phone,
      },
    });

    const profile = await prisma.patientProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        dni: pat.dni,
        birthDate: pat.birthDate,
        gender: pat.gender,
        address: pat.address,
        city: pat.city,
        insuranceProvider: pat.insuranceProvider,
        insurancePlan: pat.insurancePlan,
        insuranceNumber: pat.insuranceNumber,
        bloodType: pat.bloodType,
        allergiesEncrypted: encryptSensitive(pat.allergies),
        medicalHistoryEncrypted: encryptSensitive(pat.medicalHistory),
        emergencyContactName: pat.emergencyContactName,
        emergencyContactPhone: pat.emergencyContactPhone,
        reminderChannel: pat.reminderChannel,
        whatsappNumber: pat.whatsappNumber,
      },
    });

    createdPatients[pat.email] = { id: profile.id, userId: user.id };
  }

  // 5. Turnos de ejemplo (pasado atendido con historia clínica + turnos de hoy y próximos)
  const existingAppointmentsCount = await prisma.appointment.count();
  if (existingAppointmentsCount === 0) {
    const mainPatient = createdPatients["paciente@ejemplo.com"];
    const patient2 = createdPatients["laura.pereyra@ejemplo.com"];
    const patient3 = createdPatients["carlos.mendez@ejemplo.com"];

    const draMartinez = createdDoctors["dra.martinez@hospitalsanlucas.com"];
    const drCastro = createdDoctors["dr.castro@hospitalsanlucas.com"];
    const drLopez = createdDoctors["dr.lopez@hospitalsanlucas.com"];

    const now = new Date();

    // Turno pasado (hace 14 días) -> COMPLETED con historia clínica encriptada
    const pastDate = new Date(now);
    pastDate.setDate(pastDate.getDate() - 14);
    pastDate.setHours(10, 0, 0, 0);
    const pastEnd = new Date(pastDate.getTime() + 30 * 60000);

    const completedAppt = await prisma.appointment.create({
      data: {
        patientId: mainPatient.id,
        doctorId: draMartinez.id,
        specialtyId: draMartinez.specialtyId,
        date: pastDate,
        endTime: pastEnd,
        status: AppointmentStatus.COMPLETED,
        reason: "Control cardiológico anual y apto físico para maratón.",
        createdById: mainPatient.userId,
      },
    });

    await prisma.medicalRecord.create({
      data: {
        appointmentId: completedAppt.id,
        patientId: mainPatient.id,
        doctorId: draMartinez.id,
        diagnosisEncrypted: encryptSensitive(
          "Apto cardiovascular. Tensión arterial normotensa (118/74 mmHg). Electrocardiograma basal en ritmo sinusal normal, sin signos de isquemia."
        )!,
        indicationsEncrypted: encryptSensitive(
          "Continuar actividad física aeróbica regular. Mantener adecuada hidratación y reducir consumo de sodio agregado. Control anual preventivo o ante síntomas."
        )!,
        prescriptionEncrypted: encryptSensitive(
          "No requiere medicación crónica actualmente. Se adjunta orden para laboratorio lipídico de control en 6 meses."
        ),
        clinicalNotesEncrypted: encryptSensitive(
          "Paciente asintomático, buena tolerancia al ejercicio. FC reposo 62 lpm. Sin soplos audibles."
        ),
        followUpDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
      },
    });

    // Turno de hoy para Dra. Martínez (para probar la agenda diaria del doctor)
    const todayAppt1 = new Date(now);
    todayAppt1.setHours(10, 30, 0, 0);
    const apptToday = await prisma.appointment.create({
      data: {
        patientId: patient3.id,
        doctorId: draMartinez.id,
        specialtyId: draMartinez.specialtyId,
        date: todayAppt1,
        endTime: new Date(todayAppt1.getTime() + 30 * 60000),
        status: AppointmentStatus.CONFIRMED,
        reason: "Seguimiento de presión arterial y ajuste de medicación.",
        createdById: adminUser.id,
      },
    });

    // Otro turno de hoy para Dra. Martínez
    const todayAppt2 = new Date(now);
    todayAppt2.setHours(11, 30, 0, 0);
    await prisma.appointment.create({
      data: {
        patientId: patient2.id,
        doctorId: draMartinez.id,
        specialtyId: draMartinez.specialtyId,
        date: todayAppt2,
        endTime: new Date(todayAppt2.getTime() + 30 * 60000),
        status: AppointmentStatus.SCHEDULED,
        reason: "Evaluación de palpitaciones ocasionales.",
        createdById: patient2.userId,
      },
    });

    // Próximo turno (en 2 días) para el paciente principal
    const upcomingDate = new Date(now);
    upcomingDate.setDate(upcomingDate.getDate() + 2);
    upcomingDate.setHours(9, 30, 0, 0);
    const upcomingAppt = await prisma.appointment.create({
      data: {
        patientId: mainPatient.id,
        doctorId: drCastro.id,
        specialtyId: drCastro.specialtyId,
        date: upcomingDate,
        endTime: new Date(upcomingDate.getTime() + 30 * 60000),
        status: AppointmentStatus.CONFIRMED,
        reason: "Chequeo clínico general y revisión de resultados de laboratorio.",
        createdById: mainPatient.userId,
      },
    });

    // Turno futuro en Traumatología
    const futureDate2 = new Date(now);
    futureDate2.setDate(futureDate2.getDate() + 4);
    futureDate2.setHours(15, 0, 0, 0);
    await prisma.appointment.create({
      data: {
        patientId: patient2.id,
        doctorId: drLopez.id,
        specialtyId: drLopez.specialtyId,
        date: futureDate2,
        endTime: new Date(futureDate2.getTime() + 30 * 60000),
        status: AppointmentStatus.SCHEDULED,
        reason: "Molestia en rodilla derecha tras actividad física.",
        createdById: adminUser.id,
      },
    });

    // Recordatorios de ejemplo
    await prisma.reminder.createMany({
      data: [
        {
          appointmentId: upcomingAppt.id,
          channel: ReminderChannel.EMAIL,
          recipient: "paciente@ejemplo.com",
          message:
            "Recordatorio de turno en Hospital San Lucas con Dr. Diego Castro (Clínica Médica).",
          status: "SENT",
          scheduledFor: new Date(upcomingDate.getTime() - 24 * 60 * 60 * 1000),
          sentAt: new Date(),
        },
        {
          appointmentId: upcomingAppt.id,
          channel: ReminderChannel.WHATSAPP,
          recipient: "+54 9 11 5542-8810",
          message:
            "Hola Mateo, te recordamos tu turno en Hospital San Lucas con Dr. Diego Castro (Clínica Médica).",
          status: "SENT",
          scheduledFor: new Date(upcomingDate.getTime() - 24 * 60 * 60 * 1000),
          sentAt: new Date(),
        },
        {
          appointmentId: apptToday.id,
          channel: ReminderChannel.WHATSAPP,
          recipient: "+54 9 11 4912-3304",
          message:
            "Hola Carlos, te recordamos tu turno de hoy en Hospital San Lucas con Dra. Sofía Martínez.",
          status: "SENT",
          scheduledFor: todayAppt1,
          sentAt: new Date(),
        },
      ],
    });
  }

  // 6. Noticias y avisos
  const announcementsCount = await prisma.announcement.count();
  if (announcementsCount === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: "Campaña de Vacunación Antigripal 2026",
          summary:
            "Ya se encuentran habilitados los turnos prioritarios para mayores de 65 años, embarazadas, personal de salud y grupos de riesgo.",
          content:
            "El Vacunatorio Central atiende de lunes a sábados de 08:00 a 18:00 hs. Presentarse con DNI y carnet de vacunación.",
          category: "Vacunación",
          isUrgent: false,
          publishedAt: new Date("2026-11-24T12:00:00Z"),
        },
        {
          title: "Nuevos horarios extendidos de Laboratorio Clínico",
          summary:
            "Sumamos atención los sábados hasta las 13:00 hs y entrega digital de resultados en menos de 24 horas.",
          content:
            "Las extracciones de rutina se realizan de 07:00 a 11:30 hs por orden de llegada o con turno programado desde el Portal de Paciente.",
          category: "Horarios",
          isUrgent: false,
          publishedAt: new Date("2026-11-18T12:00:00Z"),
        },
        {
          title: "Jornada Gratuita de Prevención Cardiovascular",
          summary:
            "Este viernes realizaremos controles de presión arterial, glucemia y asesoramiento nutricional abiertos a la comunidad.",
          content:
            "Te esperamos en el Hall Central de 09:00 a 15:00 hs sin necesidad de turno previo.",
          category: "Prevención",
          isUrgent: true,
          publishedAt: new Date("2026-11-28T12:00:00Z"),
        },
      ],
    });
  }

  // 7. Testimonios de pacientes
  const testimonialsCount = await prisma.testimonial.count();
  if (testimonialsCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          patientName: "María Eugenia Fernández",
          specialtyName: "Cardiología",
          rating: 5,
          quote:
            "La calidad humana de la Dra. Martínez y todo el equipo de enfermería fue increíble. Pude sacar el turno en dos minutos y recibí el recordatorio por WhatsApp.",
        },
        {
          patientName: "Martín Ignacio Gómez",
          specialtyName: "Traumatología",
          rating: 5,
          quote:
            "Me operaron de ligamento cruzado y el seguimiento postoperatorio fue impecable. Tener las indicaciones y recetas digitales en mi perfil me simplificó todo.",
        },
        {
          patientName: "Lucía Belén Morales",
          specialtyName: "Pediatría",
          rating: 5,
          quote:
            "Llevamos a nuestros dos hijos desde que nacieron. Las instalaciones son impecables, luminosas y la guardia pediátrica nos resolvió una urgencia con enorme contención.",
        },
        {
          patientName: "Carlos Alberto Ríos",
          specialtyName: "Clínica Médica",
          rating: 5,
          quote:
            "Hice mi chequeo anual completo en una sola mañana. Excelente organización de los turnos, puntualidad y trato muy respetuoso.",
        },
      ],
    });
  }

  // 8. Log de auditoría inicial
  const logsCount = await prisma.accessLog.count();
  if (logsCount === 0) {
    await prisma.accessLog.create({
      data: {
        userId: adminUser.id,
        userRole: "ADMIN",
        action: "SYSTEM_SEED",
        resource: "Database",
        ipAddress: "127.0.0.1",
        userAgent: "prisma-seed",
        metadata: { note: "Inicialización de datos de demostración" },
      },
    });
  }

  console.log("✅ Seed completado con éxito.");
  console.log("   - Admin:    admin@hospitalsanlucas.com / Admin123!");
  console.log("   - Doctora:  dra.martinez@hospitalsanlucas.com / Doctor123!");
  console.log("   - Paciente: paciente@ejemplo.com / Paciente123!");
}

main()
  .catch((e) => {
    console.error("❌ Error ejecutando seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
