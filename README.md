# Social App Frontend

A Facebook-style social network built with React. Share posts and photos, react with six emojis, comment and reply, and get live notifications.

**Live demo:** https://social-frontend-alpha-teal.vercel.app/

**Backend API:** https://social-backend-gray.vercel.app/api/docs (Swagger documentation)

> Create your own account on the demo to try it. The first request after a quiet period can take a few seconds while the backend wakes up.

## Features

- **Landing page** for visitors, with a hero section and feature overview. Logged-in users go straight to the feed
- **Authentication:** register, log in, log out, and automatic token refresh so you stay signed in
- **Feed** with infinite scroll (newest first)
- **Posts:** text and up to 4 photos, edit the text, delete your own posts
- **Photo shrinking:** pictures are resized in the browser before upload, so uploads are fast and stay under the host's request size limit
- **Reactions:** LIKE, LOVE, HAHA, WOW, SAD and ANGRY, with live totals. Change or remove yours anytime
- **Comments and replies:** one level of replies, edit and delete your own, and a post's author can delete any comment on their post
- **Profiles:** view anyone's profile and posts, edit your name and bio, upload, change or remove your profile picture
- **Live notifications:** a bell with an unread badge, a notifications page, mark as read, and instant updates over WebSocket. The browser tab title shows the unread count
- **Friendly errors and loading states,** and a 404 page

## Tech stack

| Area | Technology |
| --- | --- |
| UI | React 19 with TypeScript |
| Build tool | Vite |
| Routing | React Router |
| Styling | Tailwind CSS |
| HTTP | Axios, with an interceptor that refreshes expired tokens |
| Real-time | Socket.IO client |
| State | React hooks (`useState`, `useEffect`) and Context, with no state library |
| Hosting | Vercel |

## Getting started

### Prerequisites

- Node.js 22 or newer
- The [backend API](https://github.com/michael-lfc/social-backend) running locally, or use the deployed one

### Setup

```bash
git clone https://github.com/michael-lfc/social-frontend.git
cd social-frontend
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`. That address must be allowed by the backend's `FRONTEND_URL` setting, which it is by default.

### Environment variable

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Address of the backend API, ending in `/api/v1`. Local: `http://localhost:3000/api/v1`. Deployed: `https://social-backend-gray.vercel.app/api/v1` |

Vite builds this value into the app, so changing it needs a new build.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Check the code with ESLint |

## Pages

| Address | Page | Who can see it |
| --- | --- | --- |
| `/` | Landing page (logged-in users are sent to `/feed`) | Everyone |
| `/login`, `/register` | Sign in and create an account | Logged-out visitors |
| `/feed` | The feed and the post form | Logged-in users |
| `/users/:id` | A profile and its posts | Logged-in users |
| `/posts/:id` | A single post (where notifications link to) | Logged-in users |
| `/notifications` | Notifications list | Logged-in users |

## Project structure

```
src/
├── api/             requests to the backend, one file per area, plus the Axios client
├── components/      reusable pieces: PostCard, PostForm, ReactionBar, comments, navbar...
│   └── landing/     the landing page sections
├── context/         AuthProvider and NotificationsProvider (shared state)
├── pages/           one component per page
├── types/           TypeScript shapes of the API data
├── utils/           small helpers: time formatting, image shrinking, reactions
├── App.tsx          the routes
└── main.tsx         app entry point
```

## How it works

- **Sessions:** after logging in, the access token (15 minutes) and refresh token (7 days) are saved in the browser. The Axios client attaches the access token to every request. When it expires, the client uses the refresh token to get a new pair and repeats the failed request. If that fails, the user is signed out
- **Route guards:** protected pages redirect visitors to the login page, and the login and register pages redirect signed-in users away
- **Pagination:** lists load in batches using a cursor from the backend. The feed loads the next batch automatically as you scroll
- **Notifications:** a Socket.IO connection authenticates with the access token and receives events as they happen. After a dropped connection, the list is refetched so nothing is missed
- **Uploads:** photos are resized to at most 1600 pixels (profile pictures 800) and compressed before upload

## Deployment

The app is deployed on [Vercel](https://vercel.com):

1. Import the repository. Vercel detects Vite automatically
2. Set `VITE_API_URL` to the backend address, ending in `/api/v1`
3. The included `vercel.json` sends every address to `index.html`, so refreshing a page such as `/feed` does not give a 404
4. On the backend, set `FRONTEND_URL` to the deployed frontend address (no trailing slash), so the browser is allowed to call the API

## Related

- **Backend:** [michael-lfc/social-backend](https://github.com/michael-lfc/social-backend)

## Author

Michael Agwogie ([@michael-lfc](https://github.com/michael-lfc))
