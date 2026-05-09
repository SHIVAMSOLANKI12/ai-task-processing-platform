# 🚀 AI-Powered Task Processing Platform

A robust, scalable, and production-ready full-stack application designed to process complex AI tasks asynchronously. Built with a modular microservices-inspired architecture, featuring real-time task tracking, GitOps deployment, and automated CI/CD pipelines.

---

## 🏗️ Architecture Overview

The platform is designed for high scalability and separation of concerns:

```mermaid
graph TD
    A[Frontend: React + Vite] -->|REST API| B[Backend: Node.js/Express]
    B -->|Store Data| C[(MongoDB)]
    B -->|Enqueue Tasks| D[Redis Queue]
    E[Worker: Python] -->|Listen/Process| D
    E -->|Update Status| C
    E -->|Notify| B
```

---

## ✨ Key Features

- **Asynchronous Task Processing**: Decoupled architecture using Redis and BullMQ.
- **Real-time Updates**: Dynamic UI reflecting task states (Pending, Processing, Completed).
- **Secure Authentication**: JWT-based authentication with protected routes.
- **Microservices Design**: Separate Backend (Node.js) and Worker (Python) services.
- **Infrastructure as Code**: Full Kubernetes manifests with HPA and PVC support.
- **GitOps Ready**: Automated deployments via Argo CD.
- **Modern UI**: Built with Tailwind CSS v4 and Lucide icons for a premium feel.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, Axios, React Router.
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), Redis (BullMQ).
- **Worker**: Python 3.10+, Redis Client, PyMongo.
- **DevOps**: Docker, Docker Compose, Kubernetes (K8s), Helm (Optional).
- **CI/CD**: GitHub Actions, Argo CD (GitOps).

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Python 3.10+
- MongoDB (Running locally or on Atlas)
- Redis Server v5.0+

### 1. Local Setup (Without Docker)

**Backend Setup:**
```bash
cd backend
npm install
npm run dev
```

**Worker Setup:**
```bash
cd worker
pip install -r requirements.txt
python main.py
```

**Frontend Setup:**
```bash
cd frontend
npm install
npm run dev
```

### 2. Docker Setup
Run the entire stack with a single command:
```bash
docker-compose up --build
```

### 3. Kubernetes Deployment
Deploy to a cluster (Minikube/EKS/GKE):
```bash
kubectl apply -f k8s/base/
```

---

## 🔄 CI/CD & GitOps Flow

1. **Commit**: Developer pushes code to the `main` branch.
2. **Build (GitHub Actions)**: Builds Docker images for all services and pushes them to Docker Hub.
3. **Deploy (Argo CD)**: Argo CD detects changes in the `/k8s` folder and automatically synchronizes the cluster state.

---

## 🔐 Environment Variables

### Backend (`.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Port for the backend server | `5000` |
| `MONGODB_URI` | MongoDB Connection String | `mongodb://localhost:27017/...` |
| `REDIS_HOST` | Redis Server Host | `localhost` |
| `JWT_SECRET` | Secret key for JWT signing | `yoursecretkey` |
| `CORS_ORIGIN` | Allowed Frontend URL | `http://localhost:5174` |

### Frontend (`.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | API Endpoint for backend | `http://localhost:5000/api/v1` |

---

## 🔌 API Documentation

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/v1/auth/register` | `POST` | User registration |
| `/api/v1/auth/login` | `POST` | User login & JWT generation |
| `/api/v1/tasks` | `GET` | Fetch all tasks for the user |
| `/api/v1/tasks` | `POST` | Create a new AI processing task |
| `/api/v1/tasks/:id` | `GET` | Get status of a specific task |

---

## 📸 Screenshots Section
> *Attach high-quality screenshots here once deployed*
- [Dashboard View]
- [Task Processing Animation]
- [Login/Auth Page]

---

## 🛡️ Production Deployment Notes
- Ensure `JWT_SECRET` is set as a secret in Kubernetes/GitHub.
- Use Kubernetes **Secrets** for database credentials.
- Enable **Horizontal Pod Autoscaling (HPA)** for the Worker service to handle peak loads.
- Setup Prometheus/Grafana for monitoring task processing latency.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
Created with ❤️ by **[Your Name]**
