// In-memory Canvas State Store for V1
// Keys: conversationId
// Values: The generated Canvas blocks

// In a real production deployment on Vercel, this would be Redis/KV, 
// because standard globals don't persist across serverless functions.
// But for local development, a Node global works perfectly.

const globalAny = global as any;
if (!globalAny.__canvasState) {
  globalAny.__canvasState = new Map<string, any[]>();
}
if (!globalAny.__canvasEvents) {
  globalAny.__canvasEvents = new Map<string, any[]>();
}

export const canvasStateStore = globalAny.__canvasState as Map<string, any[]>;
export const canvasEventsStore = globalAny.__canvasEvents as Map<string, any[]>;
