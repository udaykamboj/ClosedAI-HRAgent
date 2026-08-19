import { stripUiBlocks } from "./lib/chat-parser";
import { parseCanvasBlocks } from "./lib/canvas-parser";

const testString = `Priya Nair is Director of Product & Engineering in the Product department (Seattle, WA), reporting to Dana Whitfield, start date 2019-01-07.

\`\`\`ui-block
{
  "type": "employee-card-compact",
  "version": 1,
  "props": {
    "name": "Priya Nair",
    "title": "Director of Product & Engineering",
    "initials": "PN"
  }
}
\`\`\`

If you want, I can also pull compensation and PTO balance for her.`;

console.log("=== RUNNING CHAT PIPELINE ===");
const chatResult = stripUiBlocks(testString);
console.log("\nChat final output:\n", chatResult);

console.log("\n=== RUNNING CANVAS PIPELINE ===");
const canvasResult = parseCanvasBlocks(testString);
console.log("\nCanvas final output:\n", JSON.stringify(canvasResult, null, 2));
