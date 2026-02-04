# Distributed Task System

A simple system for distributing tasks to multiple worker nodes. Only the node assigned to a task can execute it.

## 🚀 Quick Start (Docker)

The easiest way to run the whole system (Db, Server, 3 Workers) is using Docker.

**Start everything:**
```bash
npm run docker:up
```

**Check logs:**
```bash
npm run docker:logs
```

**Stop everything:**
```bash
npm run docker:down
```

---

## 💻 Running Locally

If you want to run the code on your machine for development.

### 1. Prerequisites
You need PostgreSQL running locally. Update your `.env` file with your DB credentials if needed.

### 2. Setup Database
```bash
# Generate client and push schema to DB
npm run db:generate
npm run db:push
```

### 3. Start Server
Open a terminal and run:
```bash
npm run dev:server
```
*   API running at: `http://localhost:8000`
*   Swagger Docs: `http://localhost:8000/docs`

### 4. Start a Worker
Open a **new terminal** and run:
```bash
npm run dev:worker
```

## 🛠 Commands

*   `npm run build`: Compile TypeScript to JavaScript.
*   `npm run start:server`: Run the built server.
*   `npm run start:worker`: Run the built worker.
