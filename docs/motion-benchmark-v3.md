# RiverFlow V3 — motion-first design benchmark

Review date: 2026-12-09. This is a curated comparison of 20 profile README source files, not an official popularity ranking or a browser-rendered visual contest. Source Markdown was inspected, including 10 additional profiles for this iteration.

Reference galleries: [Animation and other categories](https://github.com/nitr0yukkuri/awesome-github-profile-gallery), [Awesome GitHub Profile README](https://github.com/abhisheknaiidu/awesome-github-profile-readme), [Design-led profile templates](https://github.com/beydemirfurkan/awesome-github-profile).

| Profile | Observed feature | Applied in RiverFlow V3 |
| --- | --- | --- |
| [abdessamadbettal](https://github.com/abdessamadbettal/abdessamadbettal) | Typing, animated portfolio preview, project table | Typing and illustrated project cards |
| [ari-hacks](https://github.com/ari-hacks/ari-hacks) | Animated GIF and compact social icons | Small targeted motion and compact navigation |
| [BrunnerLivio](https://github.com/BrunnerLivio/BrunnerLivio) | Custom hero, GIFs, creative layout | Custom local visual assets throughout |
| [darshan-jain](https://github.com/darshan-jain/darshan-jain) | Motion illustrations and icon links | Animated technical illustrations |
| [MasonSlover](https://github.com/MasonSlover/MasonSlover) | Animated visual biography | Terminal-style identity |
| [RaghavK16](https://github.com/RaghavK16/RaghavK16) | Typing animation and tech icons | Animated technology tiles |
| [SuperSupeng](https://github.com/SuperSupeng/SuperSupeng) | Custom editorial SVG hero | Bespoke hero instead of banner service |
| [terrytangyuan](https://github.com/terrytangyuan/terrytangyuan) | Custom contact and credential icons | Compact visual contact CTA |
| [trinib](https://github.com/trinib/trinib) | Typing, animated dividers and GIFs | Moving footer divider and typing |
| [AHMEDALIGHORI](https://github.com/AHMEDALIGHORI/AHMEDALIGHORI) | Cinematic banner and animated SVG sections | Full-page motion system |
| [fnky](https://github.com/fnky/fnky) | Unified retro GIF identity | Consistent lab-inspired identity |
| [lowlighter](https://github.com/lowlighter/lowlighter) | Modular SVG panels | Technology lab and architecture panels |
| [Platane](https://github.com/Platane/Platane) | Contribution snake | Daily real contribution animation |
| [rahul-jha98](https://github.com/rahul-jha98/rahul-jha98) | Custom animated tech-stack illustration | Independently moving skill tiles |
| [DenverCoder1](https://github.com/DenverCoder1/DenverCoder1) | Typing SVG, banner, navigation | Typing SVG and header |
| [orhun](https://github.com/orhun/orhun) | Animated terminal-style logo | Terminal window with blinking cursor |
| [jh3y](https://github.com/jh3y/jh3y) | Custom animated SVG | Original motion graphics |
| [anuraghazra](https://github.com/anuraghazra/anuraghazra) | Integrated stats and technology icons | Coordinated stats cards |
| [mokkapps](https://github.com/mokkapps/mokkapps) | Product visual previews | Four clickable project covers |
| [tw93](https://github.com/tw93/tw93) | Projects-first positioning | Clear links and concise product descriptions |

## Implementation and constraints

- New hero with animated waves, terminal cursor and staggered status lights; 16 skill tiles with independently staggered motion, category scanlines and 14 actual Simple Icons paths (OpenAI and REST use labeled symbols). Technology names remain accessible in plain text.
- Four original project illustrations with animated connectors, progress, checkmarks, product controls and class relationships; they are not app screenshots.
- Animated system architecture, existing pipeline, animated contact banner, and typing widget.
- Contribution snake uses Platane/snk pinned to a verified v3 commit. Workflow is scoped to main, uses the standard GitHub token and commits only the generated SVG. First refresh must succeed after merge; placeholder explicitly indicates pending status. No fabricated contribution data.
- Brand icon paths in tech-lab.svg from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0 project; individual marks may have trademark restrictions). Skill Icons and GitHub metrics are optional remote embeds.
- All local decorative CSS animations include reduced-motion handling. External widgets and generated snake have their own behavior. The images remain readable if animation is not supported.
- Spanish body retained. English panel labels are intentional. No private repository details, new paid services or credentials.
- Source validation does not establish actual browser animation playback, remote endpoint availability or workflow success.
