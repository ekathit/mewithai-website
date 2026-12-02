# Aceternity UI — MeWithAI end-product adaptations

Source: https://ui.aceternity.com . Official manual/source installation of Aurora Background, Spotlight and Glowing Effect, retrieved 23 November 2026. Registry snapshots and hashes live in `output/aceternity-home/`; the website imports the adapted React components in this directory.

License: **Aceternity License**, https://ui.aceternity.com/licence . This is not MIT. The official terms allow use/modification in personal/commercial end products and restrict redistribution of component/source files and marketplace/theme/template resale. These components are used internally in the MeWithAI website, not offered as a component library/template. No Pro component or subscription was obtained. Retain these notices and review the upstream terms before distributing sources separately.

Upstream sources:
- https://ui.aceternity.com/registry/aurora-background.json
- https://ui.aceternity.com/registry/spotlight.json
- https://ui.aceternity.com/registry/glowing-effect.json

Changes: TypeScript annotations removed for the existing JSX/Vite stack; utility classes translated into scoped CSS; existing design tokens/palette exposed through wrappers. Aurora retains the layered repeating gradients, difference blend and radial mask, using slow compositor transforms rather than fixed-background/background-position movement. No viewport-height layout wrapper or second main landmark. Spotlight retains the SVG ellipse/filter geometry with unique IDs and static visibility. Glowing Effect retains pointer/center/proximity/angle geometry, using CSS interpolation rather than Motion, a border-only mask and cyan/purple palette. Pointer events are parent-local, one pending RAF, and disabled for coarse pointers/reduced motion/hidden documents; no perpetual JS animation. Original unused lucide-react registry declaration was not installed.

No Tailwind/reset, Motion, clsx, tailwind-merge, icon library or other package was added. The component registry's dependencies list is not sufficient on its own: Glowing Effect's actual source imports motion/react even though its registry only declares lucide-react; imports were reviewed directly.

Internal wrappers live in `../MeWithAIEffects.jsx`. Shared options: `intensity` (0–1.5), `opacity` (0–1), `blur` (0–60 px), `speed` (8–120 seconds), `cyan`, `purple`, `animated`. `MeWithAIAmbientBackground` automatically pauses for reduced motion, hidden documents, offscreen placement and mobile widths. `MeWithAIGlowBorder` accepts `interactive`; disabling it preserves the static edge. This is an internal website integration, not a distributable UI package.
