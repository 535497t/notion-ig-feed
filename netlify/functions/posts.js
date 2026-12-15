const { notion, authorised, text, json } = require("./_notion");

exports.handler = async (event) => {
  if (!authorised(event)) return json(401, { error: "Wrong or missing key" });
  try {
    const data = await notion(
      `/data_sources/${process.env.NOTION_DATA_SOURCE_ID}/query`,
      "POST",
      {
        page_size: Number(process.env.POST_LIMIT || 12),
        sorts: [{ property: "Post date", direction: "descending" }],
      }
    );
    const posts = data.results.map((p) => {
      const pr = p.properties;
      const file = (pr["Media"]?.files || [])[0];
      return {
        id: p.id,
        name: text(pr["Name"]?.title),
        date: pr["Post date"]?.date?.start || null,
        status: pr["Status"]?.status?.name || "Draft",
        caption: text(pr["Caption"]?.rich_text),
        tags: text(pr["Tags"]?.rich_text),
        music: text(pr["Music"]?.rich_text),
        notes: text(pr["Type, Notes"]?.rich_text),
        feedback: text(pr["Feedback"]?.rich_text),
        image: file ? file.file?.url || file.external?.url || null : null,
      };
    });
    return json(200, { posts });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
