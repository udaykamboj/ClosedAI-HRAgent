require('dotenv').config({ path: '.env.local' });
const fs = require('fs');

// We need to transpile the TS file or just use ts-node.
// Since NextJS projects usually have ts-node or we can just compile it.
