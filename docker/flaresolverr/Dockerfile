# syntax=docker/dockerfile:1

FROM python:3.11-slim-bookworm AS dummy-packages

RUN apt-get update \
    && apt-get install -y --no-install-recommends equivs \
    && equivs-control libgl1-mesa-dri \
    && printf 'Section: misc\nPriority: optional\nStandards-Version: 3.9.2\nPackage: libgl1-mesa-dri\nVersion: 99.0.0\nDescription: Dummy package for libgl1-mesa-dri\n' >> libgl1-mesa-dri \
    && equivs-build libgl1-mesa-dri \
    && mv libgl1-mesa-dri_*.deb /libgl1-mesa-dri.deb \
    && equivs-control adwaita-icon-theme \
    && printf 'Section: misc\nPriority: optional\nStandards-Version: 3.9.2\nPackage: adwaita-icon-theme\nVersion: 99.0.0\nDescription: Dummy package for adwaita-icon-theme\n' >> adwaita-icon-theme \
    && equivs-build adwaita-icon-theme \
    && mv adwaita-icon-theme_*.deb /adwaita-icon-theme.deb

FROM python:3.11-slim-bookworm

COPY --from=dummy-packages /*.deb /

WORKDIR /app

# Debian may expose /usr/bin/chromedriver as a root-owned symlink. FlareSolverr
# patches its private driver in place, so copy the target instead of the link.
RUN dpkg -i /libgl1-mesa-dri.deb \
    && dpkg -i /adwaita-icon-theme.deb \
    && apt-get update \
    && apt-get install -y --no-install-recommends \
        chromium chromium-common chromium-driver xvfb dumb-init \
        procps curl vim xauth \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /usr/lib/x86_64-linux-gnu/libmfxhw* \
    && rm -f /usr/lib/x86_64-linux-gnu/mfx/* \
    && useradd --home-dir /app --shell /bin/sh flaresolverr \
    && cp --dereference /usr/bin/chromedriver /app/chromedriver \
    && chown flaresolverr:flaresolverr /app /app/chromedriver \
    && chmod 0755 /app/chromedriver \
    && mkdir /config \
    && chown flaresolverr:flaresolverr /config

VOLUME /config

COPY --from=flaresolverr_source requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

USER flaresolverr

RUN mkdir -p "/app/.config/chromium/Crash Reports/pending" \
    && test ! -L /app/chromedriver \
    && test -w /app/chromedriver \
    && test -x /app/chromedriver

COPY --from=flaresolverr_source --chown=flaresolverr:flaresolverr src .
COPY --from=flaresolverr_source --chown=flaresolverr:flaresolverr package.json ../

EXPOSE 8191 8192

ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["/usr/local/bin/python", "-u", "/app/flaresolverr.py"]
