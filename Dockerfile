# Bolo is static files. There is no backend, no build step, no package manager
# and no runtime dependency, so the image is a web server with the app copied
# into it - nothing is fetched or compiled when this builds.
FROM nginx:alpine

COPY index.html app.js dishes.js deck.html /usr/share/nginx/html/

# Serve on 3000 so the container port and the published port in
# docker-compose.yml are the same number, leaving nothing to interpret. The
# stock config listens on 80 for both IPv4 and IPv6; both lines are rewritten.
RUN sed -i 's/listen\(.*\)80;/listen\13000;/g' /etc/nginx/conf.d/default.conf

EXPOSE 3000
