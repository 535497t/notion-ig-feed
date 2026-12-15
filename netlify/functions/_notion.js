const VERSION = "2025-09-03";
const clean = (s) => String(s || "").replace(/-/g, "");

async function notion(path, method, body) {
  const res = await fetch("https://api.notion.com/v1" + path, {
    method,
    headers: {
      Authorization: "Bearer " + process.env.NOTION_TOKEN,
      "Notion-Version": VERSION,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Notion error " + res.status);
  return data;
}

// Shared "key" in the URL keeps random visitors out (set ACCESS_KEY in Netlify)
function authorised(event) {
  const need = process.env.ACCESS_KEY;
  if (!need) return true;
  return (event.headers["x-access-key"] || "") === need;
}

const text = (arr) => (arr || []).map((t) => t.plain_text).join("");
const json = (code, obj) => ({
  statusCode: code,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(obj),
});

module.exports = { notion, clean, authorised, text, json };
