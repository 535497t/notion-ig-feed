const { notion, clean, authorised, text, json } = require("./_notion");

const ALLOWED = ["Approved", "Needs changes"];

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "POST only" });
  if (!authorised(event)) return json(401, { error: "Wrong or missing key" });
  try {
    const { id, status, feedback, reviewer } = JSON.parse(event.body || "{}");
    if (!id || !ALLOWED.includes(status)) return json(400, { error: "Bad request" });
    if (status === "Needs changes" && !String(feedback || "").trim())
      return json(400, { error: "Please add a note explaining the changes" });

    // Only allow edits to pages that belong to the content plan database
    const page = await notion(`/pages/${id}`, "GET");
    const parent = clean(page.parent?.data_source_id);
    if (parent !== clean(process.env.NOTION_DATA_SOURCE_ID))
      return json(403, { error: "Not a content plan post" });
    if (page.properties["Status"]?.status?.name === "Posted")
      return json(403, { error: "This post is already posted and can't be changed here" });

    const properties = { "Status": { status: { name: status } } };

    const note = String(feedback || "").trim().slice(0, 1500);
    if (note) {
      const who = String(reviewer || "Client").trim().slice(0, 60);
      const stamp = new Date().toISOString().slice(0, 10);
      const old = text(page.properties["Feedback"]?.rich_text);
      const full = (old ? old + "\n" : "") + `[${stamp}] ${who}: ${note}`;
      const chunks = full.match(/[\s\S]{1,1900}/g);
      properties["Feedback"] = {
        rich_text: chunks.map((c) => ({ type: "text", text: { content: c } })),
      };
    }

    await notion(`/pages/${id}`, "PATCH", { properties });
    return json(200, { ok: true });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
