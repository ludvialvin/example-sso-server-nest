# SSO Server Nest

SSO (Single Sign-On) server dibangun dengan [NestJS](https://nestjs.com/) versi 11, menampilkan halaman login server-side (Handlebars) dengan Tailwind CSS, autentikasi JWT berbasis cookie HttpOnly, PostgreSQL dengan TypeORM, serta dashboard admin untuk analitik aktivitas login.

## Fitur

- **Halaman login SSO** (`GET /login`) dengan dukungan parameter `?redirect=`
- **Autentikasi JWT** — access token (15 menit) dikirim di body respons, refresh token (7 hari) disimpan dalam cookie HttpOnly (`sso_refresh_token`)
- **Silent authentication** — halaman `GET /silent-check` (iframe tersembunyi) untuk SSO lintas domain via `postMessage`
- **Middleware auth global** — melindungi semua route kecuali daftar public path; pengguna yang sudah login diarahkan ke dashboard masing-masing
- **Dashboard user** — ubah nama & password
- **Dashboard admin** — statistik total users, total login, pengguna aktif, login hari ini, grafik login 14 hari, pengguna teratas, dan riwayat login terbaru
- **Login log** — pencatatan IP, user-agent, dan waktu login setiap sukses login
- **Rate limiting** — Throttler (100 request/menit) dan Helmet hanya aktif pada mode produksi
- **Role-based** — `user` dan `admin` (pengalihan halaman dilakukan inline, tanpa guard terpisah)

## Arsitektur Teknologi

| Komponen | Teknologi |
|---|---|
| Framework | NestJS 11 |
| Database | PostgreSQL |
| ORM | TypeORM (migration + seed) |
| Auth | JWT (`@nestjs/jwt`), cookie HttpOnly |
| View engine | Handlebars (`hbs`) |
| Styling | Tailwind CSS v4 |
| Keamanan | Helmet (prod), Throttler (prod), bcrypt |
| Package manager | pnpm |

## Struktur Proyek

```
src/
├── admin/          # Dashboard admin + statistik analitik
├── auth/           # Login, silent-check, silent-refresh, logout, middleware auth
├── dashboard/      # Dashboard user + update profil
├── database/       # Data source, migration, seed
├── login-log/      # Entitas & service analitik login
├── public/         # Aset statis + Tailwind (input.css, styles.css)
├── users/          # Entitas & service User/UserGroup
├── views/          # Template Handlebars (login, silent-check, dashboard, admin-dashboard)
├── app.module.ts   # Registrasi modul, throttler, middleware
└── main.ts         # Bootstrap, cookie-parser, helmet, CORS, view engine
```

## Prasyarat

- Node.js ≥ 22
- pnpm
- PostgreSQL

## Setup Proyek

```bash
$ pnpm install
```

## Konfigurasi Environment

Buat file `.env` di root proyek. Semua variabel memiliki nilai default.

| Variabel | Default | Deskripsi |
|---|---|---|
| `NODE_ENV` | `development` | `production` mengaktifkan Helmet, throttler, cookie `secure`, dan strict CORS |
| `PORT` | — (hardcoded `3001`) | Port server |
| `DB_HOST` | `localhost` | Host PostgreSQL |
| `DB_PORT` | `5432` | Port PostgreSQL |
| `DB_USER` | `postgres` | User database |
| `DB_PASSWORD` | `postgres` | Password database |
| `DB_NAME` | `sso_db` | Nama database |
| `DB_MIGRATIONS_RUN` | `false` | Set `true` untuk auto-run migration saat app start |
| `JWT_SECRET` | `super-secret-access-key` | Secret access token |
| `JWT_REFRESH_SECRET` | `super-secret-refresh-key` | Secret refresh token |
| `COOKIE_DOMAIN` | `localhost` | Domain cookie (contoh prod: `.domain.com`) |
| `SEED_ADMIN_EMAIL` | `admin@domain.com` | Email akun admin seed |
| `SEED_ADMIN_PASSWORD` | `admin1234` | Password akun admin seed |
| `SEED_ADMIN_NAME` | `Administrator` | Nama akun admin seed |
| `SEED_USER_EMAIL` | `user@domain.com` | Email akun user seed |
| `SEED_USER_PASSWORD` | `password123` | Password akun user seed |
| `SEED_USER_NAME` | `SSO User` | Nama akun user seed |

> **Penting:** Ganti semua secret dan credential default sebelum dipakai di produksi.

## Menjalankan Migrasi

```bash
# Jalankan semua migration
$ pnpm migration:run

# Generate migration baru dari perubahan entity
$ pnpm migration:generate src/database/migrations/<NamaMigration>

# Buat migration kosong
$ pnpm migration:create src/database/migrations/<NamaMigration>

# Revert migration terakhir
$ pnpm migration:revert
```

## Menjalankan Seed

Seed membuat grup `admin` & `user`, lalu akun awal (upsert):

```bash
# Semua seed
$ pnpm seed

# Seed spesifik (contoh: InitialUser)
$ pnpm seed -- InitialUser
```

## Menjalankan Aplikasi

```bash
# development (watch mode, build CSS otomatis)
$ pnpm dev

# production mode
$ pnpm build
$ pnpm start:prod
```

Aplikasi berjalan di **http://localhost:3001**.

## Build CSS

```bash
# Build sekali
$ pnpm build:css

# Watch mode
$ pnpm watch:css
```

## Menjalankan Test

```bash
# unit tests
$ pnpm test

# e2e tests
$ pnpm test:e2e

# test coverage
$ pnpm test:cov

# lint (dengan auto-fix)
$ pnpm lint

# format
$ pnpm format
```

## API Endpoints

| Metode | Path | Deskripsi |
|---|---|---|
| GET | `/login` | Halaman login (menerima `?redirect=`) |
| GET | `/silent-check` | Halaman silent-auth lintas domain |
| POST | `/api/auth/login` | Login, body: `{ email, pass }`; set cookie refresh token; return `{ message, accessToken, user }` |
| POST | `/api/auth/silent-refresh` | Rotasi refresh token dari cookie; return `{ accessToken, user }` |
| POST | `/api/auth/logout` | Hapus cookie `sso_refresh_token` |
| GET | `/` | Redirect ke `/dashboard` (atau `/admin/dashboard` untuk admin) |
| GET | `/dashboard` | Dashboard user |
| PATCH | `/api/user/profile` | Ubah nama/password |
| GET | `/admin/dashboard` | Dashboard admin (role `admin`) |

## Akun Default (hasil seed)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@domain.com` | `admin1234` |
| User | `user@domain.com` | `password123` |

## Alur SSO Lintas Domain

1. Aplikasi klien mengarahkan pengguna ke `GET /login?redirect=<url-aplikasi>`.
2. Setelah login sukses, cookie refresh token diset untuk domain SSO.
3. Aplikasi klien memuat iframe `GET /silent-check` yang memanggil `POST /api/auth/silent-refresh`, lalu menerima `{ accessToken, user }` via `window.parent.postMessage`.
4. Access token digunakan untuk memanggil API aplikasi klien; refresh token dirotasi secara otomatis.

## Deployment

Untuk produksi:

1. Jalankan migration & seed (`pnpm migration:run`, `pnpm seed`).
2. Set `NODE_ENV=production`, secret yang kuat, dan `COOKIE_DOMAIN` yang sesuai.
3. Pastikan origin aplikasi klien diizinkan oleh CORS callback di `src/main.ts`.

## Lisensi

UNLICENSED
