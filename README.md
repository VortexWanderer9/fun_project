# Jarves (local)

This project contains a React frontend and a small Express backend for a demo AI chatbot.

Quick start

1. Install frontend deps and run Vite dev server:

```bash
npm install
npm run dev
```

2. Install and run the backend (in a separate terminal):

```bash
cd server
npm install
# copy .env.example to .env and add HF_API_KEY or OPENAI_API_KEY if you have one
npm run dev
```

3. The frontend expects the backend at `/api/chat` (proxy via dev server). In production, serve the frontend and backend appropriately.

Notes

- By default the server will mock responses if no API key is provided. To enable real models, set `HF_API_KEY` (Hugging Face Inference) or `OPENAI_API_KEY`.
- Set `HF_MODEL` or `OPENAI_MODEL` in the server `.env` to change model.
