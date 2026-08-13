# ClosedAI Frontend (HR Copilot)

Next.js App Router HR Copilot shell (Intake / Work / Automations / Systems / Chat)
wired to the HRAgents backend on port 8001.

## Stack

- **Next.js 16** + **React 19.2**
- Tailwind CSS v4 + shadcn/Radix UI
- Agent chat via `/api/chat` + WebSocket to `ws://127.0.0.1:8001`

## Routes

| Path | Page |
|------|------|
| `/` | Redirects to `/intake?view=decide` |
| `/intake` | Intake triage |
| `/intake/[clusterId]` | Cluster detail |
| `/work` | Work queue |
| `/work/[workId]` | Run detail |
| `/chat` | Live agent chat (HRAgents) |
| `/automations` | Automations library |
| `/systems` | Connected systems |

## Dev

Requires the backend (`HRAgent_Main\start_server.ps1`) on port 8001.

```sh
npm install
npm run dev
```

Copy `.env.local` from the startup guide (TokenRouter / Groq / OpenAI / Azure).
`chat_interface/` is retained as the previous UI reference and is not used at runtime.
