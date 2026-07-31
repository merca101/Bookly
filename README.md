# Bookly

Gestionale prenotazioni per piccole attività (parrucchieri, studi, personal trainer...). I clienti prenotano da soli su una pagina pubblica; il proprietario gestisce servizi, operatori, calendario e statistiche da una dashboard privata.

## Stack

- Next.js 16 (App Router, Server Actions)
- TypeScript + Tailwind CSS
- Supabase (Postgres, Auth, Storage, Row Level Security)
- Resend (email di conferma prenotazione, opzionale)

## Funzionalità

- **Pagina pubblica** (`/b/[slug]`): il cliente sceglie servizio, (eventuale operatore), giorno e orario disponibile e prenota senza registrarsi.
- **Auth proprietario**: signup crea account + attività in un colpo solo; reset password via email.
- **Operatori** (facoltativi): se ne aggiungi almeno uno, i clienti scelgono con chi prenotare e ogni operatore ha calendario indipendente. Senza operatori l'attività è un unico calendario condiviso. Ogni operatore può avere una bio breve e una foto profilo.
- **Orari per giorno**: ogni giorno della settimana ha propri orari di apertura/chiusura o può essere segnato come chiuso.
- **Dashboard** (`/dashboard`): panoramica con statistiche, gestione servizi (CRUD), gestione operatori, calendario prenotazioni con possibilità di annullare, impostazioni orari.
- **Anti-spam**: honeypot + limite di richieste ripetute dalla stessa email sulla pagina pubblica.
- **Email di conferma reale** (opzionale, richiede Resend): il cliente riceve un'email quando prenota.

## Setup

### 1. Crea un progetto Supabase

Vai su [supabase.com](https://supabase.com), crea un nuovo progetto gratuito, poi apri **SQL Editor** ed esegui, in ordine:

1. [`supabase/schema.sql`](./supabase/schema.sql) — schema completo (businesses, orari, operatori, servizi, prenotazioni, RLS, storage per le foto profilo).

Se invece hai già un progetto Bookly esistente dalle versioni precedenti, esegui in ordine i file dentro [`supabase/migrations`](./supabase/migrations) che non hai ancora applicato.

Poi:

2. In **Authentication → Providers → Email**, per velocizzare i test disattiva "Confirm email" (altrimenti dopo la registrazione l'utente deve confermare via email prima di poter accedere).
3. In **Project Settings → API**, copia `Project URL` e la chiave **publishable** (`sb_publishable_...`). Non serve mai la chiave **secret**: bypassa la sicurezza del database e non va usata in questo progetto.

### 2. (Opzionale) Email di conferma reali

Crea un account gratuito su [resend.com](https://resend.com) → **API Keys** → **Create API Key**, copia la chiave (`re_...`). Senza questo passaggio il sito funziona lo stesso, semplicemente non invia l'email di conferma.

### 3. Configura le variabili d'ambiente

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
RESEND_API_KEY=re_xxxxx   # opzionale
```

### 4. Avvia il progetto

```bash
npm install
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000).

## Flusso di prova

1. Vai su `/signup`, crea un'attività (es. "Barbiere Luca").
2. In `/dashboard/services` aggiungi un paio di servizi (es. "Taglio", 30 min, 20€).
3. (Facoltativo) In `/dashboard/staff` aggiungi uno o più operatori, con bio e foto.
4. In `/dashboard/settings` imposta gli orari di apertura per ogni giorno.
5. Apri `/b/<slug-attività>` in incognito (o disconnettiti) e prova a prenotare come cliente.
6. Torna in `/dashboard/bookings` per vedere e annullare la prenotazione.
7. Prova anche `/forgot-password` per il reset della password.

## Deploy

Funziona su Netlify o Vercel: collega la repo, imposta le stesse variabili d'ambiente nel pannello del provider, deploy.

Se l'app è dietro un proxy che nasconde l'host reale, imposta anche `NEXT_PUBLIC_SITE_URL` (es. `https://tuosito.it`) così i link di reset password puntano al dominio corretto.
