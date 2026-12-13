
# 🛡️ PrüfManager – Digitale Prüfverwaltung

Eine moderne Full-Stack-Webanwendung zur digitalen Verwaltung von Kunden, Geräten und technischen Prüfungen.

PrüfManager wurde als eigenständiges Portfolio-Projekt entwickelt, um praxisnahe Geschäftsprozesse zu digitalisieren und eine zentrale Verwaltung von Prüfungen, Prüfergebnissen und Prüfterminen zu ermöglichen.

## 🌐 Live-Demo

- **Anwendung:** https://pruefmanager-beta.vercel.app
- **GitHub:** https://github.com/TarnavskyiNazar/pruefmanager

Der Zugriff auf die Anwendung ist durch eine Anmeldung geschützt. Zugangsdaten können für eine persönliche Projektpräsentation bereitgestellt werden.

## 📋 Funktionen

### Dashboard

- Dynamische Übersicht über registrierte Geräte
- Statistiken zu bestandenen, ausstehenden und nicht bestandenen Prüfungen
- Interaktive Visualisierung der Prüfergebnisse
- Übersicht anstehender und überfälliger Prüfungen
- Anzeige zuletzt durchgeführter Prüfungen
- Datenaktualisierung über die REST API

### Kundenverwaltung

- Kunden erstellen, bearbeiten und löschen
- Verwaltung von Firmen- und Kontaktdaten
- Such- und Filterfunktionen
- Kundenstatus verwalten
- Zuordnung von Geräten zu Kunden
- Schutz vor dem Löschen von Kunden mit zugeordneten Geräten

### Geräteverwaltung

- Geräte erstellen, bearbeiten und löschen
- Verwaltung von Inventar- und Seriennummern
- Gerätekategorien und Standorte
- Zuordnung zu Kunden
- Verwaltung des Gerätestatus
- Anzeige letzter und nächster Prüftermine
- Such- und Filterfunktionen

### Prüfungsverwaltung

- Prüfungen erstellen, bearbeiten und löschen
- Erstprüfungen, Wiederholungsprüfungen und Nachprüfungen
- Dokumentation von Prüfergebnissen
- Verwaltung von Mängeln, Maßnahmen und Notizen
- Zuordnung von Prüfungen zu Geräten
- Automatische Synchronisierung des Gerätestatus anhand abgeschlossener Prüfungen
- Such- und Filterfunktionen

### Authentifizierung

- Geschützter Login mit E-Mail-Adresse und Passwort
- Sichere Passwort-Hashes mit bcrypt
- JWT-basierte Sitzungsverwaltung
- Geschützte Seiten und API-Endpunkte
- Dynamische Anzeige des angemeldeten Benutzers
- Logout-Funktion
- CSRF-Schutz für schreibende API-Anfragen

### Responsive Design

- Desktop-, Tablet- und Smartphone-Layout
- Responsive Navigation
- Mobile Dialoge und Formulare
- Einheitliches und modernes Benutzerinterface

## 🛠️ Technologie-Stack

| Bereich | Technologien |
| --- | --- |
| Frontend | Next.js 16, React, TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Datenvisualisierung | Recharts |
| Backend | Next.js Route Handlers |
| API | REST API |
| Datenbank | PostgreSQL |
| Datenbank-Hosting | Neon |
| ORM | Prisma 7 |
| Validierung | Zod |
| Authentifizierung | Auth.js |
| Passwort-Hashing | bcryptjs |
| Versionsverwaltung | Git, GitHub |
| Deployment | Vercel |
| Codequalität | ESLint, TypeScript |

## 🏗️ Architektur

Die Anwendung basiert auf einer Full-Stack-Architektur mit Next.js App Router.

```text
Benutzer
    |
    v
React / Next.js Frontend
    |
    v
REST API / Route Handlers
    |
    +-- Authentifizierung
    +-- CSRF-Prüfung
    +-- Zod-Validierung
    +-- Geschäftslogik
    |
    v
Prisma ORM
    |
    v
PostgreSQL / Neon
```

Frontend, API, Geschäftslogik und Datenbankzugriff sind logisch voneinander getrennt.

Die Benutzeroberfläche kommuniziert über REST-Endpunkte mit dem Backend. Der Datenbankzugriff erfolgt serverseitig über Prisma ORM.

## 📁 Projektstruktur

```text
pruefmanager/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   ├── seed.ts
│   ├── create-admin.ts
│   └── reset-admin-password.ts
├── src/
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   ├── kunden/
│   │   │   ├── geraete/
│   │   │   ├── pruefungen/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── customers/
│   │   │   ├── devices/
│   │   │   └── inspections/
│   │   ├── login/
│   │   └── layout.tsx
│   ├── components/
│   ├── context/
│   ├── lib/
│   └── auth.ts
├── public/
├── prisma7.config.ts
├── package.json
└── README.md
```

## 🗄️ Datenbank

Die relationale Datenbank besteht aus vier zentralen Modellen:

| Modell | Beschreibung |
| --- | --- |
| Customer | Kunden und Kontaktdaten |
| Device | Geräte und Inventardaten |
| Inspection | Prüfungen und Prüfergebnisse |
| User | Benutzer und Authentifizierungsdaten |

### Datenbankbeziehungen

```mermaid
erDiagram
    CUSTOMER ||--o{ DEVICE : besitzt
    DEVICE ||--o{ INSPECTION : hat

    CUSTOMER {
        string id PK
        string companyName
        string contactPerson
        string email
        string status
    }

    DEVICE {
        string id PK
        string customerId FK
        string name
        string inventoryNumber UK
        string status
        datetime lastInspection
        datetime nextInspection
    }

    INSPECTION {
        string id PK
        string deviceId FK
        string inspectionNumber UK
        string type
        string status
        datetime inspectionDate
        datetime nextInspectionDate
    }

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        boolean isActive
    }
```

Die Darstellung zeigt einen vereinfachten Ausschnitt des Datenbankmodells.

Datenbankmigrationen, Fremdschlüssel, eindeutige Identifikatoren und relationale Einschränkungen unterstützen die Datenintegrität.

## 🔌 REST API

### Kunden

| Methode | Endpunkt | Beschreibung |
| --- | --- | --- |
| GET | `/api/customers` | Alle Kunden abrufen |
| POST | `/api/customers` | Kunden erstellen |
| GET | `/api/customers/:id` | Einzelnen Kunden abrufen |
| PUT | `/api/customers/:id` | Kunden aktualisieren |
| DELETE | `/api/customers/:id` | Kunden löschen |

### Geräte

| Methode | Endpunkt | Beschreibung |
| --- | --- | --- |
| GET | `/api/devices` | Alle Geräte abrufen |
| POST | `/api/devices` | Gerät erstellen |
| GET | `/api/devices/:id` | Einzelnes Gerät abrufen |
| PUT | `/api/devices/:id` | Gerät aktualisieren |
| DELETE | `/api/devices/:id` | Gerät löschen |

### Prüfungen

| Methode | Endpunkt | Beschreibung |
| --- | --- | --- |
| GET | `/api/inspections` | Alle Prüfungen abrufen |
| POST | `/api/inspections` | Prüfung erstellen |
| GET | `/api/inspections/:id` | Einzelne Prüfung abrufen |
| PUT | `/api/inspections/:id` | Prüfung aktualisieren |
| DELETE | `/api/inspections/:id` | Prüfung löschen |

### HTTP-Statuscodes

| Statuscode | Bedeutung |
| --- | --- |
| 200 | Anfrage erfolgreich |
| 201 | Ressource erfolgreich erstellt |
| 400 | Ungültige Eingabedaten |
| 401 | Nicht authentifiziert |
| 403 | Anfrage nicht erlaubt |
| 404 | Ressource nicht gefunden |
| 409 | Datenkonflikt |
| 500 | Interner Serverfehler |

## ⚙️ Geschäftslogik

Eine zentrale Funktion der Anwendung ist die automatische Synchronisierung von Prüfungen und Gerätestatus.

Nach dem Erstellen, Bearbeiten oder Löschen einer Prüfung werden die relevanten Gerätedaten innerhalb einer Datenbanktransaktion aktualisiert.

Dabei werden unter anderem folgende Informationen berücksichtigt:

- Letzte abgeschlossene Prüfung
- Ergebnis der letzten abgeschlossenen Prüfung
- Nächster Prüftermin
- Betriebsbereitschaft des Geräts
- Festgestellte Mängel

Die Dashboard-Statistiken werden aus den aktuellen Daten berechnet und sind nicht statisch hinterlegt.

## 🔐 Sicherheit

Folgende Sicherheitsmaßnahmen wurden implementiert:

- Authentifizierung mit Auth.js
- Passwort-Hashing mit bcrypt
- JWT-basierte Sitzungen
- Serverseitige Überprüfung aktiver Benutzer
- Zugriffsschutz für Dashboard-Seiten
- Zugriffsschutz für REST API-Endpunkte
- Origin-basierter CSRF-Schutz
- Serverseitige Eingabevalidierung mit Zod
- Verwendung von Umgebungsvariablen für sensible Daten
- Datenbanktransaktionen zur Sicherstellung konsistenter Änderungen

Sensible Zugangsdaten werden nicht im GitHub-Repository gespeichert.

Die Anwendung ist ein Portfolio-Projekt und wurde keinem vollständigen professionellen Sicherheitsaudit unterzogen.

## 🚀 Lokale Installation

### Voraussetzungen

- Eine mit Next.js und Prisma kompatible Node.js-Version
- npm
- Git
- PostgreSQL-Datenbank, beispielsweise Neon

### 1. Repository klonen

```bash
git clone https://github.com/TarnavskyiNazar/pruefmanager.git
cd pruefmanager
```

### 2. Abhängigkeiten installieren

```bash
npm ci
```

### 3. Umgebungsvariablen konfigurieren

Eine `.env`-Datei im Hauptverzeichnis erstellen:

```env
DATABASE_URL="YOUR_DIRECT_DATABASE_URL"
DATABASE_URL_POOLED="YOUR_POOLED_DATABASE_URL"
AUTH_SECRET="YOUR_GENERATED_SECRET"
APP_ORIGIN="http://localhost:3000"
```

Ein Authentifizierungsgeheimnis kann mit folgendem Befehl generiert werden:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Die Platzhalter müssen durch eigene Werte ersetzt werden.

Die `.env`-Datei darf nicht in Git eingecheckt werden.

### 4. Datenbank vorbereiten

```bash
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

Optional können in einer neuen, leeren Entwicklungsdatenbank Beispieldaten erstellt werden:

```bash
npx prisma db seed --config prisma7.config.ts
```

Der Seed-Befehl sollte nicht unüberlegt auf einer bestehenden Datenbank ausgeführt werden.

### 5. Administrator erstellen

Die folgenden Variablen vorübergehend zur lokalen `.env`-Datei hinzufügen:

```env
ADMIN_NAME="Administrator"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="YOUR_STRONG_PASSWORD"
```

Das Passwort muss die Anforderungen des Erstellungsskripts erfüllen.

Anschließend:

```bash
npx tsx prisma/create-admin.ts
```

Nach erfolgreicher Erstellung sollte `ADMIN_PASSWORD` wieder aus der `.env`-Datei entfernt werden.

### 6. Entwicklungsserver starten

```bash
npm run dev
```

Die Anwendung ist unter folgender Adresse erreichbar:

http://localhost:3000

## 🧪 Testing und Codequalität

Während der Entwicklung wurden umfangreiche manuelle Funktionstests durchgeführt.

| Testbereich | Ergebnis |
| --- | --- |
| TypeScript Type Checking | Erfolgreich |
| ESLint | Erfolgreich |
| Production Build | Erfolgreich |
| CRUD-Funktionen | Erfolgreich |
| Login und Logout | Erfolgreich |
| Geschützte API-Endpunkte | Erfolgreich |
| CSRF-Schutz | 18/18 Tests erfolgreich |
| Production Testing | 15/15 Tests erfolgreich |
| Mobile Testing | 9/9 Tests erfolgreich |

### Codequalität überprüfen

```bash
npx tsc --noEmit
npx eslint .
npm run build
```

Die CSRF-Tests überprüfen POST-, PUT- und DELETE-Anfragen mit fremdem oder fehlendem Origin.

Die genannten Funktionstests wurden manuell beziehungsweise mithilfe eines lokalen PowerShell-Testskripts durchgeführt. Eine vollständige automatisierte Test-Suite ist als zukünftige Erweiterung vorgesehen.

## ☁️ Deployment

Die Anwendung wird auf Vercel bereitgestellt.

Die PostgreSQL-Datenbank wird über Neon gehostet.

Der Production Build generiert automatisch den Prisma Client und erstellt anschließend die Next.js-Anwendung.

```bash
npm run build
```

Für das Deployment werden die erforderlichen Umgebungsvariablen in Vercel konfiguriert. `APP_ORIGIN` muss mit der tatsächlichen Production-Domain übereinstimmen.

## 📈 Zukünftige Erweiterungen

- PDF-Prüfberichte
- QR-Code-basierte Geräteidentifikation
- Kalender für Prüftermine
- Automatische Erinnerungen und Benachrichtigungen
- Automatisierte Aktualisierung fälliger Gerätestatus
- Rollen- und Berechtigungsverwaltung
- Mandantenfähigkeit
- Login Rate Limiting
- Audit-Log und Änderungshistorie
- Automatisierte Unit-, Integration- und End-to-End-Tests
- Export von Prüfungsdaten
- Weitere Automatisierung von Geschäftsprozessen

## 🎯 Projektziel

Das Ziel dieses Projekts ist die Entwicklung einer praxisorientierten Full-Stack-Anwendung, die moderne Webtechnologien mit relationalen Datenbanken, serverseitiger Geschäftslogik und geschütztem Datenzugriff verbindet.

Der Schwerpunkt liegt auf:

- Strukturierter Softwarearchitektur
- Wiederverwendbaren Komponenten
- Typsicherer Entwicklung
- REST API Design
- Relationaler Datenmodellierung
- Datenintegrität
- Benutzerfreundlichkeit
- Versionsverwaltung und Cloud Deployment

## ℹ️ Hinweis

PrüfManager ist ein eigenständig entwickeltes Portfolio- und Demonstrationsprojekt mit fiktiven Beispieldaten.

Die Anwendung ist keine zertifizierte Prüfsoftware und nicht für den produktiven Einsatz bei sicherheitskritischen technischen Prüfungen vorgesehen.

## 👨‍💻 Entwickler

**Nazar Tarnavskyi**

Full-Stack Web Developer

Masterabschluss im Bereich Automatisierung und computerintegrierte Technologien.

Weiterbildung im Bereich Web Development mit KI.

Interessen:

- Moderne Webentwicklung
- Full-Stack-Anwendungen
- Digitalisierung von Geschäftsprozessen
- Datenbanken und REST APIs
- Softwarearchitektur
- Automatisierung

**GitHub:** https://github.com/TarnavskyiNazar

---

Entwickelt mit Next.js, TypeScript, PostgreSQL und Prisma.

© 2026 Nazar Tarnavskyi
