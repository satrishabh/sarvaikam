FROM nginxinc/nginx-unprivileged:alpine

USER root
RUN apk update && apk upgrade --no-cache
USER 101:101

COPY index.html about.html accessibility.html brand.html 404.html tokens.css styles.css favicon.svg og-image.png icon-512.png robots.txt sitemap.xml llms.txt index.md privacy.html terms.html contact.html /usr/share/nginx/html/
COPY brand /usr/share/nginx/html/brand
COPY fonts /usr/share/nginx/html/fonts
COPY nginx.conf /etc/nginx/nginx.conf

RUN nginx -t

EXPOSE 8080
