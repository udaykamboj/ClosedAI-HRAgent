# Recent Bug Fixes (August 2026)

## 1. Next.js Hydration Crash (Missing Responses)

**Symptom:**
When a message was sent, the UI would go blank or fail to update with the incoming streaming responses. The browser console showed a Next.js Hydration Error (`A tree hydrated but some attributes of the server rendered HTML didn't match the client properties`). 

**Root Cause:**
The Radix UI `DropdownMenuTrigger` components within `chat_interface/components/app-sidebar.tsx` were dynamically generating random IDs during Server-Side Rendering (SSR) that didn't match the IDs generated on the client. This mismatch caused React's virtual DOM to crash, preventing any subsequent UI updates (like rendering the AI responses).

**Fix:**
Explicit, stable `id` properties were added to the `DropdownMenuTrigger` elements in the sidebar to ensure consistency between SSR and client renders:
- Added `id="sidebar-new-chat-trigger"` to the New Chat dropdown trigger.
- Added `id="sidebar-user-menu-trigger"` to the User Profile dropdown trigger.

## 2. Azure AI Search Startup Delay (~30s Buffering)

**Symptom:**
Sending a message in a new conversation would result in a ~30 second buffering delay before the agent began to process or respond to the request.

**Root Cause:**
The backend's MCP tool loader uses the `@ignitionai/azure-ai-search-mcp` package, which automatically connects to the configured Azure Search resource on startup to list available indexes as tools. The `.env` file had `AZURE_SEARCH_ENDPOINT` set to `https://closedai-dev-search.search.windows.net`, which was an invalid/placeholder hostname. The Node.js `getaddrinfo` DNS resolution for this nonexistent host takes approximately 30 seconds to time out, blocking the agent from starting its task.

**Fix:**
1. Queried the Azure CLI for the correct instance within the `Closed_AI` resource group, discovering it was actually named `closedai-search`.
2. Extracted the admin key for this valid instance.
3. Updated the `.env` file to use the correct endpoint and key, enabling the MCP server to connect instantly without timing out:
   - `AZURE_SEARCH_ENDPOINT=https://closedai-search.search.windows.net`
   - `AZURE_SEARCH_API_KEY=...`
   - `AZURE_SEARCH_INDEX=hr-policies`
