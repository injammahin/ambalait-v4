# Ambala IT — Homepage

React 19 + Vite + Tailwind CSS v4 + shadcn/ui + Font Awesome + Framer Motion.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in /dist
```

## Where things live

- `src/data/site.js` — all copy: services, process, products, tech stack, offices, contact details. Edit text here.
- `src/index.css` — design tokens (colours, fonts, radius) and shadcn CSS variables.
- `src/components/ui/` — shadcn components (button, input, textarea, label, badge, tabs). `components.json` is set up, so `npx shadcn@latest add <component>` works for more.
- `src/components/sections/` — page sections: Navbar, Hero, Services, Process, Products, Offices, Contact, Footer.

## Design notes

- Colours: Porcelain `#EDF0F5`, Frost `#F8FAFC`, Ink `#0D1530`, Slate `#556079`, Cobalt `#3D5AFE`, Ion `#7FE3D2`.
- Type: Unbounded (headings) + Figtree (body), self-hosted via Fontsource.
- The hero schematic is the signature moment: circuit traces draw in on load, data pulses flow into the core,
  and clicking a module (ERP, LMS, Custom software, Websites) opens that service in the tabs below.
- All motion respects the visitor's "reduce motion" setting.

## Before going live

- Replace `hello@ambalait.com` and the social links in `src/data/site.js`.
- Wire the contact form: see the `TODO` in `src/components/sections/Contact.jsx`.
