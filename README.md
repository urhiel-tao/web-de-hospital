# 🏥 Hospital San Lucas — Aplicación Web Integral

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?logo=tailwindcss)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-6-2d3748?logo=prisma)

Aplicación web moderna full-stack para **Hospital San Lucas** (*"Medicina de excelencia, cercanía humana"*). Combina un portal institucional de estética serena (modo claro tenue anti-fatiga visual por defecto + modo oscuro opcional, animaciones guiadas por scroll y menú lateral accesible) con un sistema completo de gestión hospitalaria para **3 roles** (**Administrativo**, **Doctor** y **Paciente**), calendario mensual interactivo, historias clínicas cifradas con **AES-256-GCM** y auditoría de accesos.

---

## 📸 Capturas de Pantalla

### Portada Institucional (Hero Parallax + Guardia 24hs + Scroll Storytelling)
![Portada Hospital San Lucas](./docs/screenshots/home.png)

### Portal de Acceso Unificado (3 Roles + Transición Animada)
![Inicio de Sesión](./docs/screenshots/login.png)

### Panel Administrativo con Calendario Mensual Interactivo
![Panel Administrativo](./docs/screenshots/admin-calendar.png)

---

## ✨ Funcionalidades Principales

### 1. Portal Público e Informativo
- **Portada con animaciones guiadas por scroll**: Hero con efecto parallax, banda animada de especialidades, conectores visuales progresivos, sección *Quiénes somos* (Misión, Visión y Valores interactivos), Bento Grid de servicios destacados con efecto *Spotlight*, noticias/campañas vigentes, carrusel direccional de testimonios y footer con mapa embebido, horarios y accesos directos.
- **Menú lateral desplegable accesible (Drawer)**: navegación por teclado, cierre con `Escape`, *focus trap* y acceso destacado en rojo a **Guardia y Emergencias 24hs** siempre visible.
- **Páginas dedicadas**: Especialidades, Directorio de Médicos filtrable, Ubicación y transporte público, Contacto validado con Zod, Guardia 24hs con sistema de Triage y Preguntas Frecuentes.

### 2. Autenticación Segura y 3 Paneles por Rol
- **Administrativo (`/panel/admin`)**: calendario mensual por casillas (muestra turnos existentes y horarios libres asignables en 1 clic), historial de turnos con filtros, creación/reprogramación/cancelación, búsqueda de pacientes y visor de **Auditoría de Privacidad (`AccessLog`)**.
- **Doctor (`/panel/doctor`)**: agenda mensual interactiva, acceso auditado a la **ficha clínica encriptada** del paciente (alergias, antecedentes y consultas previas), carga de diagnósticos, indicaciones y recetas, estados *Atendido / Ausente* y configuración de horarios semanales.
- **Paciente (`/panel/paciente`)**: reserva de turnos sobre calendario mensual (especialidad → médico → día → horario disponible), reprogramación y cancelación, historial clínico imprimible, edición de perfil/obra social y recordatorios por Email y WhatsApp.

### 3. Seguridad y Privacidad Médica
- **Autenticación**: contraseñas hasheadas con `bcryptjs` (12 rondas) y sesiones JWT firmadas (HS256) en cookies `HttpOnly`.
- **Protección de rutas**: middleware Edge (`src/middleware.ts`) + validación por rol en cada Server Page y API Route.
- **Encriptación en reposo (AES-256-GCM)**: diagnósticos, indicaciones, recetas, notas clínicas, alergias y antecedentes se cifran antes de almacenarse en PostgreSQL.
- **Auditoría (`AccessLog`)**: trazabilidad automática de accesos a historias clínicas, inicios de sesión y cambios en turnos.

---

## 🗂️ Estructura del Proyecto

```text
Web_hospital/
├── docker-compose.yml                 # PostgreSQL 16 listo para levantar con Docker
├── .env.example                       # Plantilla de variables de entorno
├── prisma/
│   ├── schema.prisma                  # Esquema PostgreSQL (12 modelos relacionales)
│   └── seed.ts                        # Datos de ejemplo (especialidades, 8 médicos, 3 roles, turnos)
├── public/images/                     # Imágenes arquitectónicas del hospital
├── docs/
│   ├── API.md                         # Documentación completa de endpoints REST
│   └── screenshots/                   # Capturas de pantalla del proyecto
└── src/
    ├── middleware.ts                  # Protección Edge por rol (/panel/admin, /doctor, /paciente)
    ├── lib/                           # prisma, jwt, auth, crypto (AES-256), audit, validators, slots, notifications
    ├── components/                    # AppShell, Footer, MotionPrimitives, TestimonialCarousel, dashboards/*
    └── app/                           # Páginas SSR + Route Handlers REST (/api/*)
```

---

## 📡 Documentación de la API

Consultá todos los endpoints REST, parámetros, permisos por rol y respuestas en [`docs/API.md`](./docs/API.md).

---

## 🚀 Cómo Correrlo Localmente

### Requisitos previos
- **Node.js 20+** y **npm**
- **PostgreSQL 15+** local, **Docker Desktop** o el servidor PostgreSQL integrado de Prisma (`npm run db:local`).

### Paso a paso

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```

3. **Levantar PostgreSQL (elegí una opción):**
   - **Opción A — Sin Docker (Prisma Postgres local integrado):**
     ```bash
     npm run db:local
     ```
     *(Asegurate de incluir `&pgbouncer=true` en `DATABASE_URL` dentro de `.env`.)*
   - **Opción B — Con Docker Compose:**
     ```bash
     docker compose up -d
     ```

4. **Sincronizar tablas y cargar datos de prueba (seed):**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

5. **Iniciar la aplicación:**
   ```bash
   npm run dev
   ```
   Abrí [http://localhost:3000](http://localhost:3000).

---

## 🔐 Credenciales de Prueba (Seed)

En `/login` también hay botones de autocompletado rápido para probar los 3 roles:

| Rol | Correo electrónico | Contraseña | Panel |
| :--- | :--- | :--- | :--- |
| **Administrativo** | `admin@hospitalsanlucas.com` | `Admin123!` | `/panel/admin` |
| **Doctora (Cardiología)** | `dra.martinez@hospitalsanlucas.com` | `Doctor123!` | `/panel/doctor` |
| **Paciente** | `paciente@ejemplo.com` | `Paciente123!` | `/panel/paciente` |
