FROM nginxinc/nginx-unprivileged:alpine

USER root
RUN apk update && apk upgrade --no-cache
USER 101:101

COPY index.html tokens.css styles.css favicon.svg robots.txt sitemap.xml privacy.html terms.html contact.html /usr/share/nginx/html/
COPY fonts /usr/share/nginx/html/fonts
COPY nginx.conf /etc/nginx/nginx.conf

RUN nginx -t

EXPOSE 8080
