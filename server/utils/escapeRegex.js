// Search boxes pass user text straight into `new RegExp(...)`.
// Characters like ( [ * + would either crash the request (invalid
// pattern) or let someone craft a catastrophically slow pattern.
// Escaping turns the text into a plain "contains this" match.
export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Query-string values can arrive as arrays/objects (?a[$ne]=x),
// which Mongo would treat as operators. Force them to plain strings.
export function queryString(value, maxLength = 100) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}
