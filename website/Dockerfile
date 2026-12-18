# Debian (nginx stable) instead of Alpine: busybox in Alpine 3.24 has CVE-2026-124747 and CVE-2026-38754, fixed in
# 1.37.0-r35, but on 2026-12-18 Alpine's aarch64 mirror still served r32 (index unchanged since 2026-12-15) and the
# AIO CI builds on arm64. Debian's arm64 updates are current. Same uid 101, port 8080 and paths as the alpine tag;
# go back to nginxinc/nginx-unprivileged:alpine once the aarch64 busybox is r35 or later (the image is ~20x smaller).
FROM nginxinc/nginx-unprivileged:stable

USER root
RUN apt-get update && apt-get -y upgrade && apt-get clean && rm -rf /var/lib/apt/lists/*
USER 101:101

COPY index.html about.html accessibility.html brand.html 404.html tokens.css styles.css favicon.svg og-image.png icon-512.png robots.txt sitemap.xml llms.txt index.md privacy.html terms.html contact.html /usr/share/nginx/html/
COPY brand /usr/share/nginx/html/brand
COPY fonts /usr/share/nginx/html/fonts
COPY nginx.conf /etc/nginx/nginx.conf

RUN nginx -t

EXPOSE 8080
