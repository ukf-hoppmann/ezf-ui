# NOTE-007
Summary: Port-Übersicht der ET-Entwicklungsumgebung: welches Tool auf welchem Port läuft
Status: waiting
Topic: TOPIC-004
Review: 2026-11-13T11:45:07.978632Z
Mode: any
Created: 2026-10-14T11:45:07.979589Z
Updated: 2026-10-14T11:45:07.979589Z
Archived: false
Deleted: 2026-10-14T11:46:54.520937Z

Stand 2026-10-14. Quellen: Repo EZF-Docker (docker-compose, `config/*/*.env`, `config/proxy/nginx.conf`) und ezf-ui (`configs/vite`, `Docker/DOCKERFILE`, `docs/techdocs/operations.md`).

## Ports je Tool

| Tool | Container-Port (intern) | Host-Port (nur 127.0.0.1) | Einstellung | Adresse / Bemerkung |
|---|---|---|---|---|
| Proxy (nginx) | 80 (Weiterleitung), 443 (TLS) | 443 | `PROXY_HOST_PORT` in `config/proxy/proxy.env` | Einstiegspunkt für alles: `https://et.localhost` (UI), `https://backend.et.localhost` (Backend), `https://keycloak.localhost` (Keycloak) |
| Frontend (ezf-ui, Vite-Dev-Server bzw. nginx) | 5173 | 5173 | `FRONTEND_HOST_PORT` in `config/frontend/frontend.env` | Im Alltag über den Proxy aufrufen, nicht direkt über `localhost:5173` (Cookie-Domain). Image-Variante: nginx hört ebenfalls auf 5173 |
| Backend (EZF-Backend) | 8081 | 8081 | `BACKEND_HOST_PORT` in `config/backend/backend.env` | Proxy leitet `backend.et.localhost` auf `<PROXY_BACKEND_LOCATION>:8081`; für ein lokal laufendes Backend ist das `host.docker.internal` (`proxy-local-backend.env`). Lokales Beispiel in der Doku: `http://localhost:8081/ezfBackend` |
| Datenbank (MS SQL Server) | 1433 | 1433 | `DB_HOST_PORT` in `config/db/db.env` | nur lokal erreichbar |
| Keycloak | 443 (HTTPS) | 8085 | `KC_HTTPS_PORT`, `KC_HOST_PORT` in `config/keycloak/keycloak.env` | direkt `https://localhost:8085`, über den Proxy `https://keycloak.localhost` |
| Keycloak-Datenbank (Postgres) | Standard (5432) | – | `docker/keycloak/docker-compose.yml` | nicht nach außen veröffentlicht, nur im Docker-Netz |
| ToDo-Viewer (Backlog und Notes) | – | 5411 | `.claude-harness/config.toml` (`api_url`) | gehört nicht zum ET-Stack, sondern zur Entwicklungsumgebung: `http://localhost:5411/api/v2` |

## Hinweise

- Alle Host-Ports sind an `127.0.0.1` gebunden, von außen ist nichts erreichbar.
- In `00-run_docker.sh` (ezf-ui) stehen auskommentiert `-p 127.0.0.1:5173:5173` und ein Beispiel mit 8008; 8008 wird sonst nirgends verwendet.
- Alte Selenium-Tests in `src_old` gehen von `http://localhost:5173` aus; das entspricht nicht mehr dem Aufruf über `https://et.localhost`.
- Die Adressen `et.localhost`, `backend.et.localhost` und `keycloak.localhost` lösen auf 127.0.0.1 auf und brauchen den Proxy auf 443.