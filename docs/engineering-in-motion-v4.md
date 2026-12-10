# RiverFlow — Engineering in Motion (V4)

## Scope and audit

Baseline: main README blob 565f397e96111f6e300dc8a4f551dc3677b9ae48. The previous design used a terminal-style hero, an external typing image and badges, a dense 960 px technology panel, four similarly styled conceptual project covers, a duplicate architecture panel, a short pipeline and two contribution images. The request explicitly requires a redesigned English profile, real proof, mobile legibility, accessible motion and no merge.

Research was conducted from source READMEs in the earlier benchmark, the current repository contents, portfolio data and public web sources. The 20 GitHub profiles are curated design references, not a statistically ranked top 20; the original observations are documented in [motion-benchmark-v3.md](motion-benchmark-v3.md). Their lessons were re-evaluated for this redesign:

| Profile | Principle retained or rejected |
| --- | --- |
| abdessamadbettal | Give project evidence precedence over badges; reject repetitive typing. |
| ari-hacks | Reserve motion for a specific purpose; no decorative GIF collection. |
| BrunnerLivio | Make assets feel like one personal identity. |
| darshan-jain | Tie motion to concepts rather than adding unrelated illustrations. |
| MasonSlover | Convey identity succinctly; replace terminal conventions with a monogram. |
| RaghavK16 | Keep recognizable tool marks, avoid dense small icon rows. |
| SuperSupeng | Use custom editorial hero, not a banner service. |
| terrytangyuan | Compact and descriptive contact links. |
| trinib | Reject continual animated dividers and repeating typing. |
| AHMEDALIGHORI | Keep consistent art direction, not a full-page collection of animated widgets. |
| fnky | Ownable identity instead of generic components. |
| lowlighter | Reproducible local graphics and real metrics. |
| Platane | Keep contribution data collection; retire the snake as the visible centerpiece. |
| rahul-jha98 | Animate a technology system rather than a flat stack list. |
| DenverCoder1 | Make navigation and role immediately readable as text. |
| orhun | Distinct developer identity; avoid simulated status indicators. |
| jh3y | Custom motion tied to a single metaphor. |
| anuraghazra | Real metrics only; no external stat-image dependence. |
| mokkapps | Use genuine project imagery when available. |
| tw93 | Product-led positioning with clear links. |

## Ten developer and design-engineer portfolio references

Direct pages reviewed for content/structure; motion behavior, mobile and exact visual performance were not independently recorded in a browser. Visual characteristics also informed by [UI Design Studio's curated descriptions](https://www.ui-design.studio/websites) and [Hostinger's portfolio survey](https://www.hostinger.com/tutorials/web-developer-portfolio/).

| Reference | Design principle | RiverFlow application |
| --- | --- | --- |
| [Bruno Simon](https://bruno-simon.com/) | Site embodies the creator's technical craft | Data currents express the identity, no simulated game. |
| [Brittany Chiang](https://brittanychiang.com/) | Immediate role, text-first accessible positioning | Native H1, concise introduction and descriptive project links. |
| [Rauno Freiberg](https://rauno.me/) | Craft, consistency, intentional details | Minimal visual grammar and consistent connection motif. |
| [Emil Kowalski](https://emilkowal.ski/) | Product-first projects, restrained text | Featured tool first, concise project rationale. |
| [Paco Coursey](https://paco.me/) | Simple project descriptions and clear routes to source | Direct source and methodology links. |
| [Josh W. Comeau](https://www.joshwcomeau.com/) | Technical material as the portfolio | Authentic project outputs and workflow documentation. |
| [Dennis Snellenberg](https://dennissnellenberg.com/) | Work-led presentation with clear contact | Editorial project sequence and final CTA. |
| [Adham Dannaway](https://www.adhamdannaway.com/) | Distinguishable roles without information overload | Text-first positioning and four architecture layers. |
| [Jhey Tompkins](https://jhey.dev/) | Experiments demonstrate craft | Original path-based motion with a purpose. |
| [Olivier Larose](https://blog.olivierlarose.com/) | Paths, masks and perspective as motion vocabulary | Use path movement; avoid scroll scripting in README. |

## Motion and accessibility references

- [IBM Carbon motion](https://v10.carbondesignsystem.com/guidelines/motion/overview/): distinguish expressive and productive motion.
- [Atlassian motion](https://atlassian.design/foundations/motion): shared tokens, consistent and purposeful timing.
- [Fluent 2 motion](https://fluent2.microsoft.design/motion/): physical consistency and inclusive motion.
- [Material duration and easing](https://m1.material.io/motion/duration-easing.html): meaningful acceleration/deceleration.
- [Apple HIG motion](https://developer.apple.com/design/human-interface-guidelines/motion): motion supports feedback, avoid excess.
- [MDN SVG animateMotion](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/animateMotion) and [CSS motion path](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Motion_path): considered alongside stroke-dashoffset; CSS-only SVG chosen for predictable static fallback.
- [GitHub theme-aware images](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/quickstart-for-writing-on-github): picture/source with prefers-color-scheme.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [SC 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide): no endless auto-start decorative animation without pause. All displayed original SVG animations run once and settle within five seconds; reduced-motion CSS disables them. The native snake file is retained for data generation, not embedded.

## Concept alternatives (design exploration, not three rendered mockups)

| Concept | Strength | Weakness | Decision |
| --- | --- | --- | --- |
| Cinematic neural atlas | Strong graphic impact, central network | Dense wide SVG and poor mobile type; repeats generic AI aesthetic | Reject |
| Terminal OS | Familiar to developer audience | Repeats previous terminal trope and faked status | Reject |
| Engineering in Motion | Data currents + editorial proof + modular system diagrams | More vertical scroll; intentional mobile stacking | Select |

## Visual system and implementation

- Dark ink #080e19; surface #13253a; light ink #e8f1ff; secondary #adc0d9; divider #34506a; cyan #38bdf8; mint #5eead4; violet #a78bfa; amber #f9c985.
- Light hero: #f7fbff and #e8f4fb background; #12364b ink; #08766d mint, #0369a1 cyan and #6d28d9 violet. Other panels are intentionally self-contained dark illustrations with high-contrast labels on both page themes.
- System sans serif and monospace for technical categories. 484px modular graphic coordinate system, 18px outer radius, 9–12px card radius, 18–24px spacing. Native Markdown headings and paragraph text carry the narrative.
- Motion tokens: single 3.9s hero path traversal, 62ms stagger; 4s circuit signal with 200–800ms offsets; 3.4s contribution line draw. No infinite animation in displayed SVGs, no script and no fake real-time state. Static end states, reduced-motion media query. Signals indicate conceptual relationships, not telemetry.
- The four technology illustrations use four nodes on a common routing spine and separate outputs. Technologies are retained from the current profile and portfolio; portfolio source confirms React/TypeScript/Python/Django/Docker. Other technologies reflect the existing self-reported stack, not verified proficiency or simultaneous use.
- Retained the four representative repositories after reviewing public repository inventory and READMEs. Weather App and resources-web are less representative of engineering/AI, Restaurant-Page and Kosmo00 had no README at the inspected path, markitdown was not selected as evidence of original ownership.
- SDD takes editorial priority; the diagram is explicitly conceptual and grounded in its published methodology. TodoList screenshot and UML PNG are unmodified copies: source blobs cfeaf3cfa4e10eec976307a3341d50d21b15d8e0 and 7f36be2d28a196eca7537920084a1e1c5617614b. FreeMarket uses text and source instead of an invented interface. Demo/LinkedIn URLs are present in the public portfolio JSON; independent live access could not be confirmed by the web tool.
- The contribution workflow was extended in V4 to stage the explicit static dashboard alongside the animated dashboard and original source SVG; schedule, permissions and generator pin are unchanged. The renderer validates source class/intensity mapping and writes a temporary SVG before atomic rename. A failed regeneration cannot commit new contribution assets. The visible chart shows active days, not commit counts, with a clear partial-week caveat. Data are derived from the actual checked-in GitHub contribution SVG.
- Old V1–V3 SVGs remain versioned as historical resources; they are no longer referenced in the active README. No destructive cleanup of older documented artifacts. The active visual assets are reproducible from scripts/render-motion.mjs and brand-icons.json. Original brand path data inherited from the previous Simple Icons-derived assets, two textual symbols for OpenAI and REST.

## Quality and limitations

CI workflow Profile visual quality runs reproducibility and malformed contribution-input tests; parses local image XML, checks image existence and alt text, requires textual H1, rejects remote image embeds, tests actual Chromium image decode and overflow at 1920/1440/1280/768/390/320 px with dark/light modes, compares hero frames under normal and reduced motion, and uploads full before/after screenshots, desktop/mobile comparisons, individual mobile images and report.json. It renders actual repository files using a GitHub-like CSS approximation rather than GitHub's proprietary sanitizer and full sidebar/header layout. External requests are intentionally blocked in the baseline preview, so old external images may be missing; this is not evidence of their actual availability on GitHub. CI evidence must be inspected and the real GitHub rendered preview manually checked before declaring all visual acceptance criteria satisfied.

The local sandbox has Chromium and Playwright but cannot resolve github.com; source was retrieved via GitHub connector. The visual CI is the intended exact-file validation path. No subagent execution capability was available. No merge, no modifications to other repositories, no paid services. Do not assign a 9.5/10 without independent visual review.
