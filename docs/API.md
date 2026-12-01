# Documentación de Endpoints REST — Hospital San Lucas

Todas las rutas se encuentran bajo `/api` y devuelven respuestas JSON. Los endpoints protegidos requieren la cookie de sesión HttpOnly (`hsl_session`) emitida al iniciar sesión o registrarse.

---

## Autenticación

### `POST /api/auth/login`
Autentica a un usuario (`ADMIN`, `DOCTOR` o `PATIENT`) y configura la cookie JWT HttpOnly.
- **Body**: `{ "email": "string", "password": "string" }`
- **Respuestas**: `200 { user, redirectTo }` · `400` validación · `401` credenciales inválidas.

### `POST /api/auth/register`
Registra un nuevo paciente y crea su `PatientProfile`.
- **Body**: `{ firstName, lastName, email, password, dni, phone, insuranceProvider?, insurancePlan?, insuranceNumber?, reminderChannel }`
- **Respuestas**: `201 { user, redirectTo }` · `409` email o DNI duplicado.

### `POST /api/auth/logout`
Cierra sesión, registra evento `LOGOUT` en auditoría y elimina la cookie.
- **Respuestas**: `200 { ok: true }`

### `GET /api/auth/me`
Devuelve la sesión activa y el perfil resumido del usuario autenticado.
- **Respuestas**: `200 { user, dashboardUrl }`

---

## Catálogo Público y Contacto

### `GET /api/specialties`
Lista todas las especialidades médicas con la cantidad de médicos asociados.

### `GET /api/doctors`
Lista los profesionales activos con su especialidad y horarios semanales.
- **Query opcional**: `?specialtyId=<id>&search=<texto>`

### `GET /api/doctors/:id/slots?date=YYYY-MM-DD`
Calcula dinámicamente los horarios disponibles de un médico para la fecha solicitada, excluyendo turnos ya reservados y horarios pasados.
- **Respuesta**: `200 { date, dayOfWeek, slots: [{ time, iso, available }] }`

### `POST /api/contact`
Valida y persiste un mensaje enviado desde el formulario público de contacto.
- **Body**: `{ fullName, email, phone?, subject, message }`

---

## Turnos Médicos

### `GET /api/appointments` *(Requiere autenticación)*
- **PATIENT**: devuelve sus propios turnos + indicaciones desencriptadas + recordatorios.
- **DOCTOR**: devuelve su agenda asignada + evoluciones clínicas.
- **ADMIN**: devuelve todos los turnos del hospital (sin texto clínico privado).
- **Query opcional (ADMIN/DOCTOR)**: `?doctorId=&patientId=&status=&from=&to=&search=`

### `POST /api/appointments` *(Roles: `PATIENT`, `ADMIN`)*
Crea un turno validando que no exista superposición para el médico en esa fecha/hora y programa recordatorios automáticos por Email/WhatsApp.
- **Body**: `{ doctorId, specialtyId, patientId? (ADMIN), date (ISO), reason?, adminNotes? }`
- **Respuestas**: `201 { appointment }` · `409` horario ocupado.

### `PATCH /api/appointments/:id` *(Requiere autenticación)*
Actualiza un turno existente según rol:
- `action: "RESCHEDULE"` (`PATIENT` dueño o `ADMIN`) + `date` (ISO)
- `action: "CANCEL"` (`PATIENT` dueño, `DOCTOR` asignado o `ADMIN`) + `cancellationReason?`
- `action: "STATUS"` (`DOCTOR` asignado o `ADMIN`) + `status` (`SCHEDULED` | `CONFIRMED` | `COMPLETED` | `NO_SHOW`)

---

## Historia Clínica Encriptada (AES-256-GCM)

### `GET /api/medical-records` *(Roles: `PATIENT`, `DOCTOR`)*
Devuelve las consultas clínicas desencriptadas y registra `VIEW_MEDICAL_RECORDS` en `AccessLog`. Bloqueado (`403`) para `ADMIN`.
- **DOCTOR**: requiere `?patientId=<id>`.
- **PATIENT**: devuelve solo su propio historial (omite `clinicalNotes` privadas del médico).

### `POST /api/medical-records` *(Rol: `DOCTOR`)*
Crea o actualiza diagnóstico, indicaciones, receta y notas privadas encriptados en reposo con AES-256-GCM.
- **Body**: `{ appointmentId, diagnosis, indications, prescription?, clinicalNotes?, followUpDate?, markAsCompleted? }`

---

## Pacientes y Perfil

### `GET /api/patients?search=...` *(Roles: `ADMIN`, `DOCTOR`)*
Busca pacientes por nombre, apellido, DNI, email u obra social.

### `GET /api/patients/:id` *(Roles: `ADMIN`, `DOCTOR`)*
- **DOCTOR**: devuelve ficha clínica completa (alergias, antecedentes y consultas desencriptadas) y registra `VIEW_PATIENT_CLINICAL_FILE`.
- **ADMIN**: devuelve datos filiatorios e historial de turnos (con campos clínicos redactados) y registra `VIEW_PATIENT_ADMIN_FILE`.

### `GET /api/patient/profile` & `PATCH /api/patient/profile` *(Rol: `PATIENT`)*
Consulta y actualiza datos personales, obra social, alergias/antecedentes (encriptados) y canal de recordatorios (Email / WhatsApp).

---

## Horarios Médicos, Recordatorios y Auditoría

### `GET /api/doctor/schedules` & `PUT /api/doctor/schedules` *(Roles: `DOCTOR`, `ADMIN`)*
Consulta y reemplaza las franjas horarias semanales de atención de un médico.
- **Body (`PUT`)**: `{ doctorId? (ADMIN), schedules: [{ dayOfWeek, startTime, endTime, slotMinutes, isActive }] }`

### `POST /api/reminders` *(Requiere autenticación)*
Dispara y registra un recordatorio inmediato por `EMAIL`, `WHATSAPP` o `BOTH` para un turno confirmado.
- **Body**: `{ appointmentId, channel }`

### `GET /api/admin/audit-logs` *(Rol: `ADMIN`)*
Devuelve los últimos 50 registros de `AccessLog` para auditoría y trazabilidad de privacidad médica.
