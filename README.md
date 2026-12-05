<p align="center">
  <img src="./public/logo.jpeg" alt="Cortex — Cognitive Workspace" width="600">
</p>

<h1 align="center">Cortex Workspace</h1>

<p align="center">Keep the sketch, the script, the numbers, and the notes for a project in one place.</p>

<p align="center">
  <a href="https://cortex-workspace.vercel.app"><strong>Open Cortex ↗</strong></a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a> &nbsp;·&nbsp;
  <a href="./design.md">Design notes</a>
</p>

## Inside the workspace

Imagine keeping a lab notebook. You sketch a circuit on a whiteboard, save the measurements in a table, and open the MATLAB script you used to plot them. In Cortex, each file opens in an editor suited to that part of the experiment.

| File | What you can do |
| --- | --- |
| **Notes** | Write up the experiment in a rich-text editor with images and tables. |
| **Code** | Edit scripts in Monaco, including syntax highlighting for MATLAB. |
| **Data** | Open CSV data in a grid and edit individual cells. |
| **Whiteboards** | Draw a diagram freehand and export it as an SVG. |

**Neo** can use workspace context to help you think through a question. Try asking, “What assumption in my experiment should I test first?” When you want a copy of your work, choose **Download ZIP** to export the workspace, including Markdown notes and whiteboard drawings.

## Run locally

Use Node.js 22 or later and npm. You’ll need a Supabase project for authentication and file sync.

```sh
git clone https://github.com/asinghal1be24-create/Cortex-workspace.git
cd Cortex-workspace
npm ci
cp .env.example .env.local
```

Set the following values in `.env.local`. Add the Google key if you plan to use Neo, voice intent, or the AI bridge.

| Variable | Used by |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | The browser and server clients that connect to your Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase sign-in and session handling |
| `SUPABASE_SERVICE_ROLE_KEY` | The server-side file sync API. Keep this key private. |
| `GOOGLE_GENERATIVE_AI_API_KEY` | The Gemini API routes. Add this variable alongside the Supabase settings. |

**Database setup.** File sync expects an existing `public.files` table. The [included migration](./supabase/migrations/01_enable_rls.sql) applies permissions and row-level security to that table. A fresh Supabase project also needs the base table schema, which is missing from the repository.

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000) in your browser.

## Explore the source

| Path | What lives here |
| --- | --- |
| [src/components](./src/components) | The note, code, data, and whiteboard editors, plus the Neo copilot |
| [src/app/api](./src/app/api) | File sync, chat, voice intent, and bridge routes |
| [android](./android) | The native Android project for the Capacitor wrapper |
| [Project report](./project_report.md) | Background on the editors, workspace architecture, and export formats |
