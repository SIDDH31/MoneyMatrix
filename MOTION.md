# MoneyMatrix motion guide

Open `/effects` from Motion Lab. All scenes use the same components as the site. Public demos show sample figures and do not need an account. Set individual entries in [config.ts](src/components/effects/config.ts) to `false` and rebuild to disable a scene. This also hides its lab section and jump link.

| Switch | Component under src/components/effects | Where to see it and what to change |
| --- | --- | --- |
| particles | particle-scatter.tsx | Home and desktop authentication. Change the SVG path, dot spacing or force radius. The vector remains when the canvas is disabled. |
| blueprint | blueprint-reveal.tsx | Home demo. Edit Preview once for both layers. Move horizontally or use the range input and Reset. |
| gravity | gravity-page.tsx | Lab. Edit tags, restitution and friction. The dynamic Matter.js import handles collisions, sleeping bodies and dragging. @types/matter-js is used during development. Only the sample labels move. Resize or rebuild to restore the page. |
| exploded | exploded-view.tsx | Lab. Edit layers and styles for the stack. Scroll to separate and reassemble. |
| jelly | jelly-scroll.tsx | Home feature links. Adjust velocity and damping inside the component. |
| road | page-road.tsx | Lab. Edit milestones. Narrow screens get an ordered list. |
| variants | variant-spin.tsx | Home demo. Edit variants to change values, colours and labels. Drag horizontally or select a button. Disabling the effect keeps the buttons. |
| tunnel | photo-tunnel.tsx | Lab. Edit the depth curve and final call to action. |
| spiral | spiral-gallery.tsx | Lab. Rotate via scroll, drag or arrow buttons. Tab to each destination. |
| portal | letter-portal.tsx | Lab. Edit the SVG mask, focal point and photo index. |

Shared viewport and motion logic lives in [use-scene.ts](src/components/effects/use-scene.ts). Styling is in [marketing.css](src/app/marketing.css), [lab.css](src/app/effects/lab.css) and [workspace.css](src/app/workspace.css). No WebGL or GSAP runtime is required. The particle layer caps device scale at 2 and points at 6,500. Scroll scenes use the document scrollbar. Reduced motion, data saving and devices reporting at most two logical processors get simplified scenes. No JavaScript frame loop runs while the particle canvas or physics stage is off-screen.

## Photos

The six local WebP images in `public/stories` are 800 × 600. The stories array supplies destinations and labels. Maintain the index order when replacing a file. Photo 2 also appears in Student Mode and photo 3 in the letter portal. These are complete images, not placeholders.

| File | Original on Unsplash |
| --- | --- |
| 0.webp | [Architecture](https://unsplash.com/photos/looking-up-at-the-side-of-a-tall-building-g6yEpOJ7M7k) |
| 1.webp | [Coins](https://unsplash.com/photos/silver-round-coins-on-blue-round-container-SoqG9RWd_FA) |
| 2.webp | [Student](https://unsplash.com/photos/student-studies-at-a-library-with-books-klbApl9mxr0) |
| 3.webp | [Mountain](https://unsplash.com/photos/sunlight-illuminates-a-misty-mountain-peak-with-trees-SLrqchyUWbo) |
| 4.webp | [House](https://unsplash.com/photos/a-house-in-the-middle-of-a-forest-EIrujiDfKlo) |
| 5.webp | [Markets](https://unsplash.com/photos/two-laptops-displaying-stock-market-charts-8Bm5eH5w7FE) |

## Verification

Install dependencies with `npm ci`. Run `npm run dev` with the existing local environment. The dashboard requires MongoDB and an Auth.js secret. The local AI advisor uses Docker and a GGUF model as described in [README.md](README.md). Run `npm run lint`, `npx tsc --noEmit --incremental false`, `npm test` and `npm run build` before release.

Check a 360px phone, a tablet and a desktop. Test tab order, dark and light workspace themes, and the reduced motion setting. Verify that a USD test entry appears in the dashboard after saving. The existing fixed conversion is ₹83 per dollar. The dashboard summary uses recorded transactions by UTC month. Budget-based planning, goals and financial health use profile estimates. Older amounts have no input currency metadata and are never automatically rewritten.
