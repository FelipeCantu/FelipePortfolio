# felipecantujr.com

My portfolio site, and the private portal where my clients follow their projects.

[**Live site**](https://felipecantujr.com) · [Services and prices](https://felipecantujr.com/services) · [LinkedIn](https://www.linkedin.com/in/felipe-cantu-jr-308bab457/)

![Homepage of felipecantujr.com](docs/homepage.jpg)

## What's inside

- **Portfolio and blog**: case studies and posts, with content managed in Sanity
- **Services page**: pick a website and extras, watch the preview and price update, then carry the plan into the Get Started form
- **Get Started form**: a step-by-step request form that saves as it goes
- **Client portal**: project progress, approvals, files, messages, documents to sign, and invoices paid through Stripe
- **Admin area**: clients, projects, requests and billing in one place, with two-step sign-in

The portal is described in [CLIENT_PORTAL.md](CLIENT_PORTAL.md), and the visual design in [DESIGN.md](DESIGN.md).

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 18, TypeScript |
| Styling and motion | Tailwind CSS, Framer Motion |
| Content | Sanity |
| Data and files | Upstash Redis, Vercel Blob |
| Payments and email | Stripe, Resend |
| Hosting | Vercel |

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000. The public pages run without any keys. Email, payments and the portal need the variables listed in `.env.example` and [CLIENT_PORTAL.md](CLIENT_PORTAL.md).

Other commands: `npm run build` for a production build, and `npm run lint` to check the code. The Sanity Studio lives in `portfoliosanity/`.
