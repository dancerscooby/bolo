# Bolo is static files. There is no backend, no build step, no package manager
# and no runtime dependency, so the image is a web server with the app copied
# into it - nothing is fetched or compiled when this builds.
FROM nginx:alpine

# Our own server config, replacing the image's default outright. Patching the
# stock config with sed would quietly stop working if the base image ever
# changed its wording, leaving nginx on port 80 and the published port
# answering with nothing. See nginx.conf.
COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY index.html app.js dishes.js deck.html /usr/share/nginx/html/

EXPOSE 3000

# Fail the container rather than serve a blank port, so a broken image is
# obvious immediately instead of looking like a working one.
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://localhost:3000/ || exit 1
