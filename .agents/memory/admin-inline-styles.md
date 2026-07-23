---
name: Admin app inline styles vs Tailwind
description: Both inline styles and Tailwind work in artifacts/admin; new HQ pages use inline styles
---

Tailwind IS properly configured in `artifacts/admin` via `@tailwindcss/vite` plugin. Older components (MetricCard, SectionHeader, DocumentTable, _nav.jsx) use Tailwind classes and render correctly.

All new HQ pages written in the second build session use **inline styles only** (no Tailwind classes). This was intentional for portability and to avoid the earlier false-alarm that Tailwind wasn't set up.

**Why:** An audit incorrectly flagged Tailwind as broken; investigation confirmed it works. New pages used inline styles to be safe, but either approach is valid.

**How to apply:** Either style system works. When editing existing components that use Tailwind, keep using Tailwind. New pages can use either approach — inline styles are preferred for new HQ shell pages to stay consistent with the pattern established in this session.
