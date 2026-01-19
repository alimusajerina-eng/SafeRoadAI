// Deprecated compatibility file.
// Use server.js as the primary entrypoint. This file now re-exports
// the app from server.js to avoid starting a second server instance.
module.exports = require("./server");
