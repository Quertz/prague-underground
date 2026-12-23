FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt && useradd --system --uid 10001 --create-home pu && mkdir -p /app/data && chown pu:pu /app/data
COPY backend /app/backend
COPY frontend /app/frontend
USER pu
ENV PU_MODE=demo PU_DEMO_DB=/app/data/demo.sqlite3
EXPOSE 8000
CMD ["python","-m","uvicorn","backend.app.asgi:app","--host","0.0.0.0","--port","8000"]
