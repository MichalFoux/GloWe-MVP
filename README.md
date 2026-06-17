# GloWe MVP

GloWe MVP: a digital-human space for applied knowledge, wishes, opportunities, organizations, profiles, and collaboration.

## Run With Backend

```powershell
C:\Users\micha\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe backend\server.js
```

Open:

```text
http://127.0.0.1:8091/
```

Backend API:

- `GET /api/health`
- `GET /api/profile`
- `PUT /api/profile`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/opportunities`
- `POST /api/opportunities`
- `GET /api/posts`
- `POST /api/posts`
- `POST /api/cloudinary/signature`

## Cloudinary Setup

Set these environment variables before starting the server:

```powershell
$env:CLOUDINARY_CLOUD_NAME="your_cloud_name"
$env:CLOUDINARY_API_KEY="your_api_key"
$env:CLOUDINARY_API_SECRET="your_api_secret"
$env:PORT="8091"
C:\Users\micha\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe backend\server.js
```

When configured, profile image upload in the personal area uses Cloudinary signed upload.

## Supabase Setup

Run the SQL in [`supabase/schema.sql`](supabase/schema.sql) inside the Supabase SQL Editor. It creates:

- Supabase Auth-backed profiles
- Projects
- Opportunities
- Community posts
- Comments
- Saved items
- Applications
- Row Level Security policies

Then update [`app/js/backend-config.js`](app/js/backend-config.js):

```js
window.GLOWE_BACKEND_CONFIG = {
  supabaseUrl: 'https://your-project-ref.supabase.co',
  supabaseAnonKey: 'your-publishable-or-anon-key',
  supabaseCdn: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
};
```

Do not put a Supabase `service_role` key in the frontend. Use only the publishable/anon key in `backend-config.js`.

When Supabase is configured, login, registration, profiles, projects, posts, opportunities, saved items, comments, and applications write to Supabase. When it is not configured, the MVP keeps working through `localStorage` and the local JSON backend.

## Static Prototype

You can still open `app/index.html` directly in a browser. In static mode, the app falls back to browser `localStorage`.

## Current Features

- Home page with GloWe content and professional visual style
- Wishing Well with sample wishes and support flow
- Organizations and profiles
- Community posts with inline composer
- Opportunities board with opportunity publishing
- Personal Area for profile editing, projects, opportunities, and activity
- Local backend API with JSON persistence
- Cloudinary signature endpoint for media uploads
- Supabase-ready frontend adapter with RLS schema

## User Stories

- [Visitor selecting an opportunity and registration](userStories/visitor_selecting_an_opportunity_and_registration.md)
- [Registered user applying for volunteering](userStories/registered_user_applying_for_volunteering.md)
- [Organizer reviewing an application](userStories/organizer_reviewing_an_application.md)
- [Registered user receives application decision](userStories/registered_user_receives_application_decision.md)
