# 🏛️ System Architecture & Engineering Documentation

## 1. System Architecture Overview
The platform follows a **Decoupled Asynchronous Microservices Architecture**. This design ensures that the user-facing API remains highly responsive by offloading time-consuming computational tasks to a background processing layer.

- **Frontend (Presentation Layer)**: React 18 SPA optimized with Vite. Communicates via RESTful APIs and uses polling/WebSockets (extensible) for real-time status.
- **API Gateway/Backend (Coordination Layer)**: Node.js/Express service. Handles Auth, Validation, and Enqueueing. It acts as a "Producer" in the system.
- **Message Broker (Communication Layer)**: Redis instance using **BullMQ**. It ensures persistent and reliable message delivery between services.
- **Worker (Execution Layer)**: Python-based service specifically designed for data-intensive or AI-related tasks. It acts as a "Consumer".

---

## 2. Database Indexing Strategy (MongoDB)
To maintain high performance as the data grows, we implement a multi-layered indexing strategy:

- **Single Field Indexes**: 
  - `email` and `username`: Set as Unique Indexes to ensure data integrity and $O(1)$ lookup during authentication.
- **Compound Indexes**:
  - `{ userId: 1, createdAt: -1 }`: Optimizes the "My Tasks" dashboard queries where we filter by user and sort by the latest tasks.
- **TTL (Time To Live) Indexes**:
  - (Planned) For temporary logs or transient task data to keep the database size manageable.
- **Partial Indexes**:
  - Indexing only `status: "processing"` to speed up internal system cleanup jobs.

---

## 3. Worker Scaling Strategy
The system is designed for **Horizontal Scaling**:
- **Task Partitioning**: Workers listen to specific queues. We can spin up multiple instances of the same worker to process tasks in parallel.
- **Concurrency Control**: Each worker instance can handle multiple concurrent tasks (defined in BullMQ settings), optimizing CPU/Memory utilization.
- **Stateless Execution**: Workers do not store local state; all state transitions are committed to MongoDB/Redis, allowing pods to be killed and restarted without data loss.

---

## 4. High-Volume Request Handling
To prevent system degradation during traffic spikes:
- **Rate Limiting**: `express-rate-limit` prevents API abuse at the ingress level.
- **Queue Buffering**: High-volume task submissions are buffered in Redis. The backend responds immediately with a `202 Accepted` status, while the actual work happens at the worker's pace.
- **Load Balancing**: Kubernetes Ingress (Nginx) distributes traffic across multiple backend replicas.

---

## 5. Redis Failure Recovery
Redis is the backbone of our task management. We ensure reliability via:
- **Persistence**: Enabled RDB (Snapshotting) and AOF (Append Only File) to prevent data loss on container restart.
- **Automatic Retries**: BullMQ is configured with exponential backoff for failed tasks.
- **Idempotency**: Workers are designed to be idempotent; if a task is processed twice due to a network glitch, the final state remains consistent.

---

## 6. Security Practices
- **Network Security**: K8s Network Policies restrict traffic so only the Backend can talk to Redis/MongoDB.
- **API Security**: 
  - JWT for stateless auth.
  - Helmet.js for setting secure HTTP headers.
  - CORS strict-origin policy.
- **Data Protection**: Passwords hashed using **BcryptJS** with a salt factor of 10.
- **Secret Management**: Kubernetes Secrets and Environment Variables are used for sensitive keys (JWT Secret, DB URI).

---

## 7. CI/CD and GitOps Flow
We follow a **GitOps** philosophy:
- **CI (GitHub Actions)**: On every merge to `main`, images are built using multi-stage Dockerfiles (reducing image size by 60%) and pushed to the registry.
- **CD (Argo CD)**: Argo CD monitors the `/k8s` directory. If a manifest changes, it triggers a `RollingUpdate` in the cluster, ensuring zero-downtime deployment.

---

## 8. Multi-Environment Deployment
The project uses a structured environment approach:
- **Development**: Local Docker Compose with hot-reloading.
- **Staging**: K8s Namespace `staging` for UAT (User Acceptance Testing).
- **Production**: K8s Namespace `prod` with persistent storage and strict resource limits (CPU/Memory).

---

## 9. Kubernetes Scaling Strategy
- **HPA (Horizontal Pod Autoscaler)**: 
  - **Worker Pods**: Scaled based on **Custom Metrics** (Queue Depth). If the number of pending tasks > 50, K8s adds more worker pods.
  - **Backend Pods**: Scaled based on CPU utilization (> 70%).
- **Liveness & Readiness Probes**: Ensure that K8s doesn't route traffic to a service that is still booting or has crashed.

---

## 10. Monitoring & Observability
- **Logging**: Centralized logs using Winston (Node.js) and standard logging (Python) for easy debugging.
- **Metrics (Prometheus/Grafana)**: 
  - Tracking **Queue Latency** (Time from task creation to completion).
  - Monitoring **Error Rates** (5xx responses).
  - **Redis Throughput** monitoring.
- **Tracing**: (Future Roadmap) Integration with OpenTelemetry for distributed tracing across services.

---
*This document serves as the technical blueprint for the AI Task Processing Platform. For implementation details, refer to the source code and README.md.*
