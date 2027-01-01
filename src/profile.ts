export const profile = {
  email: "heedongdong@yonsei.ac.kr",
  github: "https://github.com/hee-dongdong",
  linkedin: "https://www.linkedin.com/in/heedongkim/",
  scholar: "https://scholar.google.com/scholar?q=author%3A%22Heedong+Kim%22+%22Kyungwoo+Song%22",
  lab: "https://mlai.yonsei.ac.kr/team",
  previousLab: "https://ami.khu.ac.kr/people/students/HeedongKim/",
}

export type Milestone = {
  period: string
  role: string
  institution: string
  url?: string
}

export const education: Milestone[] = [
  { period: "2026–Present", role: "M.S. in Artificial Intelligence", institution: "Yonsei University" },
  { period: "2020–2026", role: "B.S. in Software Convergence", institution: "Kyung Hee University" },
]

export const experience: Milestone[] = [
  { period: "2025–Present", role: "Researcher", institution: "MLAI Lab, Yonsei University", url: profile.lab },
  { period: "2024–2025", role: "Undergraduate Researcher", institution: "AMI Lab, Kyung Hee University", url: profile.previousLab },
  { period: "2024–2025", role: "Machine Learning Engineer", institution: "SDIJ" },
  { period: "2021–2023", role: "RPA Engineer", institution: "Korea Air Force Academy" },
]

export type Paper = {
  id: string
  title: string
  authors: string[]
  year: number
  venue: string
  workshopPaper?: { name: string; title: string; url: string; listing: string }
  coFirstAuthors?: string[]
  arxiv?: string
  conference?: string
  project?: string
  code?: string
}

// Use one record per work. Main-conference acceptance replaces a workshop listing.
const records: Paper[] = [
  {
    id: "lim2026geometry",
    title: "Geometry-Adaptive Explainer for Faithful Dictionary-Based Interpretability under Distribution Shift",
    authors: ["Sungjun Lim", "Heedong Kim", "Andrew Lee", "Kyungwoo Song"],
    venue: "NeurIPS",
    conference: "Advances in Neural Information Processing Systems",
    year: 2026,
    arxiv: "2605.21849",
    project: "https://sungjun98.github.io/projects/gae/",
    code: "https://github.com/MLAI-Yonsei/GAE",
  },
  {
    id: "kim2026mattrace",
    title: "Reliable End-to-End Materials Literature Mining with Prediction Based OOD Detection",
    authors: ["Somin Kim", "Minhyeong Cho", "Heedong Kim", "Youngjae Kim", "Kyungwoo Song"],
    venue: "NeurIPS · AI4Mat Workshop",
    year: 2026,
    coFirstAuthors: ["Somin Kim", "Minhyeong Cho", "Heedong Kim"],
    workshopPaper: {
      name: "MatTRACE",
      title: "MatTRACE: End-to-End Materials Database Construction with Prediction-Based OOD Detection",
      url: "https://openreview.net/forum?id=pUGUaDg1Mh",
      listing: "https://sites.google.com/view/ai4mat/accepted-work#:~:text=MatTRACE",
    },
  },
  {
    id: "lee2026range",
    title: "Range-GRPO: Policy Optimization via Pairwise Relations among Reward Intervals",
    authors: ["Ryunyi Lee", "Kangjun Noh", "Somin Kim", "Heedong Kim", "Kyungwoo Song"],
    venue: "Preprint",
    year: 2026,
    arxiv: "2610.01548",
  },
  {
    id: "byun2026rrd",
    title: "RRD: Routing-and-Residual Distillation for Efficient MoE Recovery in Large Language Models",
    authors: ["Hoyoon Byun", "Kangjun Noh", "SoMin Kim", "Heedong Kim", "Jaeyoon Shim", "Sungjun Lim", "Youngjun Choi", "Kyungwoo Song"],
    venue: "ICML · HiLD Workshop",
    conference: "ICML Workshop on High-dimensional Learning Dynamics (HiLD)",
    year: 2026,
    code: "https://github.com/MLAI-Yonsei/routing_and_residual_distillation",
  },
]

// Keep preprints first and preserve the curated order within each section.
export const publicationGroups = [
  { id: "preprints", heading: "Preprints", papers: records.filter(p => p.venue === "Preprint") },
  { id: "conferences", heading: "Conferences & Workshops", papers: records.filter(p => p.venue !== "Preprint") },
].filter(group => group.papers.length > 0)

export function paperUrl(paper: Paper) {
  return paper.arxiv ? `https://arxiv.org/abs/${paper.arxiv}` : paper.workshopPaper?.url || paper.project || paper.code
}

export function bibtex(paper: Paper) {
  const fields = {
    title: `{${paper.workshopPaper?.title ?? paper.title}}`,
    author: paper.authors.join(" and "),
    year: paper.year,
    booktitle: paper.conference,
    note: paper.workshopPaper ? `${paper.venue.replace(" · ", " ")} ${paper.year}` : undefined,
    eprint: paper.arxiv,
    archivePrefix: paper.arxiv ? "arXiv" : undefined,
    url: paperUrl(paper),
  }
  const body = Object.entries(fields)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `  ${key} = {${value}}`)
    .join(",\n")
  return `@${paper.conference ? "inproceedings" : "misc"}{${paper.id},\n${body}\n}`
}
