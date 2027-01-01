# Heedong Kim’s homepage

## Run locally

Use Node.js 24 and npm. From this folder, run `npm ci` once and `npm run dev` to start Vite. The default port is 3000. Set `PORT` to choose another port.

Run `npm run build` to type-check and create the static site in `dist/`. After stopping the development server, `npm start` serves that directory with Hono. The site has no database or API. All fonts, styles, and scripts are served locally.

## Publish to both GitHub Pages sites

Push changes to `main` in `hee-dongdong/hee-dongdong`. The primary site is [hee-dongdong.github.io](https://hee-dongdong.github.io/). The [project URL](https://hee-dongdong.github.io/hee-dongdong/) serves the same build.

On a fresh clone, run `npm ci` once with Node.js 24, Git 2.29 or newer, and tar available. The prepare script sets the local Git hooks path to `.githooks` in this repository. It preserves any existing custom hooks. Use a Git account with push access to both repositories. No deployment secrets are stored in the project.

- After a successful command-line push to `origin/main`, the hooks build the exact pushed commit in a temporary directory. Uncommitted work stays local. Keep the terminal open until the publish step finishes.
- The build goes to `hee-dongdong.github.io:main` and `hee-dongdong:gh-pages`. Treat both publishing branches as generated files. Check [root deployments](https://github.com/hee-dongdong/hee-dongdong.github.io/actions) and [project deployments](https://github.com/hee-dongdong/hee-dongdong/actions) for the final result.
- This is local push automation. GitHub web edits, server-side merges and clients that skip Git hooks do not run it. To publish an existing remote commit or retry after an error, run `git fetch origin main` and `npm run deploy` in a trusted checkout. A failed build leaves the published sites unchanged. A publishing error after one branch updates may require a retry.
- To disable the hooks in this clone, run `git config --local core.hooksPath .git/hooks`.

## Content

The [original research profile](https://heedong-kim-research.heedonggpu.chatgpt.site/) supplied the initial biography and publication records. Heedong supplied the current research interests, email address and the [portrait](src/assets/heedong-kim.png). The portrait has its original pixels with ancillary metadata removed.

The public [LinkedIn profile](https://www.linkedin.com/in/heedongkim/) lists Yonsei University and the 2020–2026 Kyung Hee University education dates. Some role details are hidden. [MLAI at Yonsei](https://mlai.yonsei.ac.kr/team) lists the 2026 master’s cohort. [AMI Lab](https://ami.khu.ac.kr/people/students/HeedongKim/) confirms the undergraduate internship and the Department of Software Convergence. The [Lacuna researcher profile](https://lacuna.tiptreesystems.com/author/heedong-kim-gns3) supplies the 2025 MLAI research start, the AMI end year, and the SDIJ and Korea Air Force Academy roles and years. The MLAI entry covers research from the undergraduate period through graduate study.

- Edit the introduction and research interests in [App.tsx](src/App.tsx). The name gradient follows scroll until the heading reaches the header. Reduced motion keeps the original colours fixed. Edit education, experience, contact details, social links and papers in [profile.ts](src/profile.ts).

## Publication rules

Keep the heading **Publications**. Edit the `records` array in [profile.ts](src/profile.ts). Each work needs a unique citation key and at least one link.

1. Use a single entry per paper. When a main conference accepts it, including as an official poster, replace the workshop venue and remove workshop metadata. For example, [GAE](https://sungjun98.github.io/projects/gae/) lists only NeurIPS 2026. Keep workshop details for workshop-only papers.
2. Set `venue` to `"Preprint"` for unpublished preprints. The page shows **Preprints** first, followed by **Conferences & Workshops**. Empty groups are hidden. The order within each group follows the source records. An arXiv link alone does not determine publication status.
3. Put every confirmed co-first author's exact name in `coFirstAuthors`. [Publications.tsx](src/components/Publications.tsx) adds a superscript asterisk to each matching name and shows the key beside the venue. Keep `authors` free of symbols for BibTeX. Check contribution statements separately from corresponding author notes.

[MLAI publications](https://mlai.yonsei.ac.kr/publications) supplies the materials paper title and author order. The [AI4Mat list](https://sites.google.com/view/ai4mat/accepted-work) uses the title MatTRACE and links to OpenReview. Its BibTeX uses the workshop title and a non-archival workshop note.

## Motion

- The top background in [App.tsx](src/App.tsx) takes inspiration from the [layered waves on Daeun Choi’s website](https://github.com/CheddarChoi/cheddarchoi.github.io/tree/main/src/components/Wave). Three decorative SVG paths drift independently in [index.css](src/index.css). Reduced motion keeps them still.
- [Sculpture.tsx](src/components/Sculpture.tsx) mounts a branching Three.js sculpture. [neurites.ts](src/lib/neurites.ts) generates bundles of 3D Bézier curves and their tips from a fixed seed, inspired by the Neurones reference Heedong supplied. [network.ts](src/lib/network.ts) frames the sculpture and handles interaction. The [vertex](src/lib/network.vert.glsl) and [fragment](src/lib/network.frag.glsl) shaders draw fine strokes and luminous points. Each signal travels from the centre along the branches. The sculpture uses no images or textures.
- While visible, the sculpture turns once every 100 seconds. The first signal starts after 3 seconds. Further signals start 8–12 seconds apart. Animation pauses when the sculpture is off screen or the tab is hidden.
- Drag or use the arrow keys to rotate. Automatic rotation resumes after 1.2 seconds. Click, tap or press Enter or Space to send a brighter signal and restart the interval. Double-click or press Home to reset. Reduced motion disables automatic effects, makes manual rotation direct and replaces each requested wave with a stationary highlight. Browsers without WebGL 2 keep the portrait, text and links.

## UI sources

The project-local [create-ui skill](.agents/skills/create-ui/SKILL.md) is from [Su-Yong/skills](https://github.com/Su-Yong/skills/tree/17e5718b1eb1c13fb622c502e529a43b2897aaf6/create-ui). Its theme variables and license are in `src/styles/`. The interface uses [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9 variable font subsets, Lucide icons, and [shadcn/ui’s Radix components](https://github.com/shadcn-ui/ui/tree/8e277dbcc3cb2753c3f0354455338f68443e63f8/apps/v4/registry/new-york-v4/ui) with local imports.

The shadcn.io previews did not render in the available viewer. The catalog descriptions informed the layout.

| Region | Reference | Adaptation |
| --- | --- | --- |
| Navigation | [Animated Underline Navbar](https://www.shadcn.io/blocks/navbar-animated-underline) | One row of section links, with a colour change for the current section and a menu on small screens. |
| Introduction | [Author Profile](https://www.shadcn.io/blocks/blog-author) | A short bio and links beside an interactive sculpture. |
| Profile | [Work Experience Timeline](https://www.shadcn.io/blocks/timeline-work-experience) | A portrait beside two lists ordered by start date. On phones the role and institution share one column. |
| Publications | [Compact List](https://www.shadcn.io/blocks/blog-list-compact) | Shared venue and title columns with space for author names, source links and citations. |
| Contact | [Availability Portfolio Footer](https://www.shadcn.io/blocks/footer-portfolio) | Email and copy action with no repeated biography. |

The [shadcn.io Clipboard](https://www.shadcn.io/ui/clipboard) source required sign-in. Copy actions use the browser Clipboard API with a shadcn/ui Button. No shadcn.io block or extension code is bundled.
