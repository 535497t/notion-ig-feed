# Notion feed preview + client approvals (Netlify)

Shows your "Instagram Content Plan" as a 3-column grid. Clients tap a post,
write a review and click Approve / Request changes. That writes to your
Notion database (Mates Status + Feedback).

## 1. Notion integration
1. notion.so/profile/integrations -> New integration (Internal). Copy the secret.
2. Open the Instagram Content Plan database -> ... -> Connections -> add your integration.

## 2. Deploy
Needs the Netlify CLI (drag-and-drop doesn't run functions):

    npm i -g netlify-cli
    cd notion-feed
    netlify login
    netlify init            # create & link a new site
    netlify env:set NOTION_TOKEN secret_xxx
    netlify env:set NOTION_DATA_SOURCE_ID 436e04fe-475a-80cc-ae62-000b9f4924e2
    netlify env:set ACCESS_KEY pick-a-long-random-string
    netlify deploy --prod

Or push the folder to GitHub, import it in Netlify, and add the 3 env vars
in Site settings -> Environment variables.

## 3. Embed in Notion
Paste  https://YOUR-SITE.netlify.app/?key=YOUR_ACCESS_KEY  into the Notion page,
choose "Create embed". Anyone viewing the page can use it.

Notes
- Keep NOTION_TOKEN only in Netlify env vars, never in the HTML.
- ACCESS_KEY is visible in the embed URL, so treat it like a shared password
  for that client. Use a different site/key per client.
- Image links from Notion expire after ~1 hour; Refresh reloads them.
- Change POST_LIMIT (env var) to show more than 12 posts.

