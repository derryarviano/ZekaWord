FROM python:3.12-slim-bookworm AS release_assets
WORKDIR /staging
ARG WOPH_AUDIO_PROFILE=full
COPY scripts/release_audio.py /staging/release_audio.py
COPY prototype prototype
RUN if [ "$WOPH_AUDIO_PROFILE" = alpha ]; then option=--alpha; fi; python /staging/release_audio.py /staging/prototype/assets/audio $option

FROM python:3.12-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv/woph
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt && useradd --uid 10001 --create-home woph && mkdir /data && chown woph:woph /data
COPY backend backend
COPY app app
COPY --from=release_assets /staging/prototype prototype
COPY design/characters design/characters
USER 10001:10001
EXPOSE 4180
CMD ["python", "backend/run_production.py"]
