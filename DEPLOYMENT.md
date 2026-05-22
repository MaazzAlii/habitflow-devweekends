# Deployment Guide (Render + MongoDB Atlas)

This guide covers deploying the HabitFlow application (React Frontend + Express Backend) seamlessly as a monolithic Web Service on **Render**.

## 1. MongoDB Atlas Setup
1. Create a free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Build a **Free "M0" Cluster**.
3. Under **Database Access**, create a user and save the password securely.
4. Under **Network Access**, add `0.0.0.0/0` to allow all IP addresses.
5. Get your connection string (`MONGODB_URI`).

## 2. GitHub
Push this entire repository to a private GitHub repository.

## 3. Render Setup
1. Log into [Render](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub account and select your repository.
4. Configure:
   - **Name**: `habitflow`
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = *(your Atlas URI)*
   - `JWT_SECRET` = *(a strong random string)*
6. Click **Deploy**. Render will automatically build your Vite app and start your Express server!
