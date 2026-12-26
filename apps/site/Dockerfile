# The static site. The build context is the repository root because the pages
# load their counts from fixtures/; only build/ reaches the nginx image.
#
# Built and pushed to ghcr.io/pxmr/namecada-site by
# .github/workflows/site.yml; deployed from apps/site/compose.yaml.
FROM node:26-alpine AS build
WORKDIR /site

COPY apps/site/package.json apps/site/package-lock.json ./
RUN npm ci

COPY apps/site/ ./
# The site reads ../../fixtures from its directory; from /site that is
# /fixtures.
COPY fixtures/ /fixtures/
ARG VITE_REPO_URL
ARG RELEASE_MANIFEST_URL
ARG VITE_APP_URL
RUN npm run check && npm run build && npm run check:seo

FROM nginx:1.29-alpine

COPY apps/site/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/build/ /usr/share/nginx/html/
