# ChatterUp

ChatterUp is a real-time chat application built with Node.js, Express, Socket.io, and MongoDB (cloud). It supports onboarding, online user presence, typing indicators, history sync, and persistent messages.

## Features

- Real-time bidirectional messaging using Socket.io
- ES module based modular backend architecture
- MongoDB persistence with Mongoose
- Chat history for newly joined users
- Online user count and notification panel
- Join/leave notifications in real time
- Typing indicator (`is typing...`)
- Profile avatars assigned consistently per username
- Message cards with avatar, username, content, and timestamp
- Audio notification for incoming messages from other users
- In-memory message cache for faster history delivery

## Tech Stack

- Node.js
- Express.js
- Socket.io
- MongoDB Atlas + Mongoose
- HTML, CSS, JavaScript

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and fill in MongoDB Atlas credentials.

3. Start in development mode:

```bash
npm run dev
```

4. Open:

- `http://localhost:3000/`

## Project Structure

```text
src/
  config/        # DB configuration
  controllers/   # Chat persistence logic
  models/        # Mongoose schemas
  services/      # User state + cache services
  sockets/       # Socket.io event handlers
  utils/         # Utility helpers
  server.js      # App bootstrap
public/
  css/
  js/
  assets/avatars/
  index.html
```

## Socket Events

- `user:join`
- `chat:history`
- `chat:message`
- `typing:start`
- `typing:stop`
- `typing:update`
- `users:update`
- `users:joined`
- `users:left`
- `chat:error`

## API

- `GET /` renders the chat UI
- `GET /api/health` returns health status
