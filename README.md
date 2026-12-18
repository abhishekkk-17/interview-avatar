# Interview Avatar

Practise job interviews out loud. An animated AI interviewer asks you questions in a spoken voice, listens to your answers, scores each one and writes a final report.

**Live demo:** Live demo: https://interview-avatar.vercel.app

![Interview Avatar](screenshot.png)

## What it does

- Pick a role (Frontend, Backend, Full Stack, Java, Data Analyst or an HR round), a level and 3, 5 or 7 questions.
- The avatar reads each question aloud. Its mouth moves while it talks, and its face reacts to your score.
- Answer by speaking (browser speech recognition) or by typing.
- Every answer gets a score out of 10, short spoken feedback, one thing to improve and a model answer.
- At the end you get an overall score, strengths, areas to improve and a practice plan for the week.

## Tech

- **Client:** React 18, TypeScript, Vite, Tailwind CSS, Web Speech API (speech synthesis and recognition), an animated SVG avatar.
- **Server:** Node.js, Express, Google Gemini API.
- Rate limiting, input validation, and retries with model fallback when the AI is busy.
- Candidate answers are treated as untrusted data in the prompts, to resist prompt injection.
- If the AI is busy at the end, the report falls back to a local summary so the user still gets a result.
- Nothing is stored. There is no database.

## Run it locally

```bash
# server
cd server
cp .env.example .env        # then put your Gemini key in .env
npm install
npm run dev                 # http://localhost:5003
npm test

# client (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

Voice answers work in Chrome and Edge. In other browsers you can still listen to the questions and type your answers.

## Deploy

Server on Render (root directory `server`, build `npm install`, start `npm start`, env vars `GEMINI_API_KEY`, `CLIENT_URL`, `GEMINI_MODEL`). Client on Vercel (root directory `client`, env var `VITE_API_URL` set to the Render URL).
