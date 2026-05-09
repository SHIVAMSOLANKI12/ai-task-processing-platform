FROM python:3.11-slim-buster

WORKDIR /app

# Security: Non-root user
RUN useradd -m workeruser
USER workeruser

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Set environment variables
ENV PYTHONUNBUFFERED=1

CMD ["python", "main.py"]
