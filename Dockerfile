# Single all-in-one image: React frontend + Spring Boot (content, Core) + NestJS + Go behind nginx.
# The default (last) stage has no database and expects an external PostgreSQL (EMBEDDED_DB=false + DB_HOST).
# For a self-contained local demo with an embedded PostgreSQL: docker build --target demo -t sarvaikam-demo .
# Build from the repo root:  docker build -t sarvaikam .   (Kaniko: default --dockerfile=Dockerfile, --context=repo root)

# ---------- content-service (Java / Spring Boot) ----------
FROM maven:3.9-eclipse-temurin-21 AS content
WORKDIR /src
COPY services/content-service/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY services/content-service/src ./src
RUN mvn -q -B -DskipTests package

# ---------- Sarvaikam Core (Java / Spring Modulith) ----------
FROM maven:3.9-eclipse-temurin-21 AS core
WORKDIR /src
COPY services/core/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY services/core/src ./src
RUN mvn -q -B -DskipTests package

# ---------- auth-service (NestJS / TypeScript) ----------
FROM node:24-alpine3.24 AS auth
WORKDIR /src
COPY services/auth-service/package*.json ./
RUN npm ci --no-audit --no-fund
COPY services/auth-service/tsconfig.json ./
COPY services/auth-service/src ./src
RUN npm run build

# Fresh production-only install: "npm prune" can leave build tools behind (e.g. TypeScript 7's native tsc binary).
FROM node:24-alpine3.24 AS auth-deps
WORKDIR /src
COPY services/auth-service/package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund

# ---------- progress-service (Go) ----------
FROM golang:1.27.5-alpine3.24 AS progress
WORKDIR /src
COPY services/progress-service/go.mod services/progress-service/go.sum ./
RUN go mod download
COPY services/progress-service/*.go ./
RUN CGO_ENABLED=0 go build -ldflags="-s -w" -o /out/progress-service .

# ---------- frontend (React / Vite) ----------
FROM node:24-alpine3.24 AS web
WORKDIR /src
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---------- runtime (shared by demo and the default image) ----------
# Debian 13 (trixie) instead of Alpine: Alpine's arm64 builders (3.24 and 3.25) lag weeks behind on busybox and
# sqlite fixes, and the CI builds on arm64, so the Trivy gate kept failing on packages we could not upgrade.
# Debian has no busybox; Node is the official glibc binary (its own sqlite built in), and s6 supervises the services.
FROM debian:trixie-slim AS runtime
# Everything runs as uid/gid 10001 so the image works under runAsNonRoot + drop ALL capabilities.
# Changing this line also invalidates Kaniko's cached layer so apt fetches current packages.
# create_main_cluster=false: postgresql-17 must not create a cluster at install time (/entrypoint.sh runs initdb).
# The snakeoil key from ssl-cert (a postgresql-17 dependency) is unused and is a secret-scan finding.
RUN mkdir -p /usr/share/man/man1 /etc/postgresql-common \
    && echo 'create_main_cluster = false' > /etc/postgresql-common/createcluster.conf \
    && apt-get update \
    && apt-get upgrade -y --no-install-recommends \
    && apt-get install -y --no-install-recommends openjdk-21-jre-headless nginx s6 postgresql-17 libpq5 \
       libstdc++6 tzdata wget ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /etc/ssl/private/ssl-cert-snakeoil.key /etc/ssl/certs/ssl-cert-snakeoil.pem \
    && groupadd -g 10001 app && useradd -u 10001 -g app -M -d /nonexistent -s /usr/sbin/nologin app \
    && mkdir -p /data /tmp/runtime \
    && chown -R 10001:10001 /data /tmp/runtime \
    && chmod 0775 /data
# Debian keeps the PostgreSQL server binaries (initdb, pg_ctl, postgres) out of PATH.
ENV PATH=/usr/lib/postgresql/17/bin:$PATH

COPY --from=content  /src/target/content-service-1.0.0.jar /app/content/app.jar
COPY --from=core     /src/target/core-1.0.0.jar /app/core/app.jar
COPY --from=auth-deps /src/node_modules /app/auth/node_modules
COPY --from=auth     /src/dist /app/auth/dist
COPY --from=auth     /src/package.json /app/auth/package.json
# Applied by auth-service at startup (dist/migrate.js).
COPY services/auth-service/migrations /app/auth/migrations
COPY --from=progress /out/progress-service /app/progress/progress-service
COPY --from=web      /src/dist /usr/share/nginx/html

COPY --from=node:24-trixie-slim /usr/local/bin/node /usr/local/bin/node
COPY docker/nginx.conf.template docker/proxy_headers /etc/sarvaikam/
COPY docker/s6 /etc/sarvaikam/s6
COPY docker/entrypoint.sh /entrypoint.sh
# Guard against CRLF line endings from Windows checkouts.
RUN sed -i 's/\r$//' /entrypoint.sh /etc/sarvaikam/nginx.conf.template /etc/sarvaikam/proxy_headers \
       /etc/sarvaikam/s6/*/* /etc/sarvaikam/s6/.s6-svscan/* \
    && chmod 0755 /entrypoint.sh /etc/sarvaikam/s6/*/run /etc/sarvaikam/s6/.s6-svscan/SIGTERM && node --version

# Only non-secret defaults live in the image. Environment-specific defaults and validation
# (dev / staging / prod) are applied by /entrypoint.sh from APP_ENV.
ENV APP_ENV=dev \
    PORT=8080 \
    POSTGRES_DB=sarvaikam \
    POSTGRES_USER=sarvaikam

USER 10001:10001
EXPOSE 8080
VOLUME /data
HEALTHCHECK --interval=30s --timeout=5s --start-period=120s CMD wget -qO- http://127.0.0.1:${PORT}/ready || exit 1
ENTRYPOINT ["/entrypoint.sh"]

# ---------- demo: adds an embedded PostgreSQL for one-container local runs ----------
FROM runtime AS demo
# The runtime stage already has postgresql-17 (initdb on PATH), so /entrypoint.sh defaults dev to EMBEDDED_DB=true.

# ---------- default image (Kaniko/CI build this): no database server inside ----------
FROM runtime AS app
