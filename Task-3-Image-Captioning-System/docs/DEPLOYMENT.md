# Production Deployment Guide

This document describes how to deploy the **AI Image Captioning System** in production environments.

---

## 🐳 Containerized Deployment (Docker Compose)

The easiest way to run the entire backend stack (FastAPI app + PostgreSQL database) is via Docker Compose.

1. Ensure Docker and Docker Compose are installed on your host machine.
2. In the `backend` folder, verify that `.env` is configured with production secrets:
   ```env
   SECRET_KEY=generate-a-strong-random-key-here
   DATABASE_URL=postgresql://postgres:securepassword@db:5432/caption_db
   DEVICE=cpu # Set to 'cuda' if host has Docker GPU passthrough configured
   ```
3. Run the orchestration containers:
   ```bash
   docker-compose up -d --build
   ```
4. Verify the container is up and running by visiting `http://localhost:8000/`.

---

## 💾 Production PostgreSQL Database Integration

To hook up an external managed database (e.g. Supabase, AWS RDS, Neon, or Render PostgreSQL):

1. Retrieve the PostgreSQL connection string. Ensure it resembles:
   ```
   postgresql://<username>:<password>@<host>:<port>/<dbname>?sslmode=require
   ```
2. Update the `DATABASE_URL` key inside your production environment.
3. The FastAPI app automatically runs table check assertions on start and calls `Base.metadata.create_all` to generate tables.

---

## ⚛️ Frontend Hosting (Vercel)

The Next.js / React application is structured to be deployed directly to Vercel:

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Connect your repository to **Vercel**.
3. Configure the Root Directory to **`frontend`**.
4. Set the Build Command:
   ```bash
   npm run build
   ```
5. Set the Output Directory:
   ```
   .next
   ```
6. Add the following environment variable in Vercel Console:
   - **`NEXT_PUBLIC_API_URL`**: Set this to the production URL of your hosted FastAPI backend (e.g. `https://api.yourdomain.com/api`).
7. Click **Deploy**.

---

## 🐍 Backend Hosting (Render, AWS, or DigitalOcean)

To deploy the FastAPI python app to Render or AWS EC2:

### Option A: Render Web Service
1. Create a new **Web Service** on Render.
2. Connect your repository and set the root directory to **`backend`**.
3. Choose the Environment: **`Docker`**.
4. Set the Instance Type:
   - *If using CPU*: Standard starter instances.
   - *If using GPU models*: Select a GPU-enabled instance tier.
5. In **Environment Variables**, add:
   - `DATABASE_URL`: Your production PostgreSQL connection string.
   - `SECRET_KEY`: A strong JWT encryption secret key.
   - `DEVICE`: `cpu` (or `cuda` if GPU tier is enabled).
6. Click **Deploy**.

### Option B: AWS ECS / Fargate (Containerized)
1. Build and tag the Docker container image locally:
   ```bash
   docker build -t caption-backend ./backend
   ```
2. Push the built image to **AWS Elastic Container Registry (ECR)**.
3. Define a task inside **AWS ECS (Elastic Container Service)** referencing the ECR image URI.
4. Mount persistent storage (EFS) onto `/workspace/static/uploads` to store uploaded image files.
5. Configure target groups, load balancers, and open port `8000` inside your VPC.

---

## ⚙️ Hugging Face Model Optimization

To prevent downloading model weights (BLIP or ViT-GPT2) on every single container boot:

1. **Persistent Cache Volume**: Mount a persistent volume on Render/AWS under `/root/.cache/huggingface`.
2. **Pre-downloading during Build**: Add download scripts in Dockerfile layers if you want model weights compiled directly into the image:
   ```dockerfile
   RUN python -c "from transformers import BlipProcessor, BlipForConditionalGeneration; BlipProcessor.from_pretrained('Salesforce/blip-image-captioning-base'); BlipForConditionalGeneration.from_pretrained('Salesforce/blip-image-captioning-base')"
   ```
   *Note: This increases Docker image sizes by ~1GB, but makes boot speeds instantaneous.*
