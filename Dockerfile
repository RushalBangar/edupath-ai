# Multi-stage Dockerfile for EduPathAI (Next.js Frontend + FastAPI ML Backend)
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim AS runner
WORKDIR /app

# Install Node.js for Next.js standalone server
RUN apt-get update && apt-get install -y --no-install-recommends nodejs ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Python ML dependencies
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r ./backend/requirements.txt

# Copy backend code and pre-generate datasets
COPY backend/ ./backend/
RUN python -c "import sys; sys.path.insert(0, '/app/backend'); from ml_engine import ml_engine; print('Models ready')"

# Copy Next.js standalone build
COPY --from=frontend-builder /app/frontend/.next/standalone ./frontend/
COPY --from=frontend-builder /app/frontend/.next/static ./frontend/.next/static

ENV NODE_ENV=production
ENV PORT=8080
ENV HOSTNAME=0.0.0.0
ENV BACKEND_URL=http://127.0.0.1:8000
EXPOSE 8080

CMD ["sh", "-c", "uvicorn main:app --app-dir /app/backend --host 127.0.0.1 --port 8000 & HOSTNAME=0.0.0.0 node /app/frontend/server.js"]
