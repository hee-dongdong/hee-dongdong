import { useEffect, useRef, useState } from "react"
import {
  GraduationCap, Github, Linkedin, Mail, Menu, Monitor, Moon, Sun,
  ArrowUpRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { CopyButton, Publications } from "@/components/Publications"
import { Sculpture } from "@/components/Sculpture"
import { education, experience, profile, type Milestone } from "@/profile"
import portrait from "@/assets/heedong-kim.png"
import { useTheme, type Theme } from "@/useTheme"

const sections = [
  { id: "profile", label: "About" },
  { id: "publications", label: "Publications" },
  { id: "contact", label: "Contact" },
]

function WaveBackground() {
  return (
    <svg className="waves" aria-hidden="true" viewBox="0 0 1600 180" preserveAspectRatio="none">
      <defs>
        <linearGradient id="tide">
          <stop stopColor="var(--wave-shadow)" />
          <stop offset=".35" stopColor="var(--wave-light)" />
          <stop offset=".66" stopColor="var(--wave-shadow)" />
          <stop offset="1" stopColor="var(--wave-light)" />
        </linearGradient>
      </defs>
      <g fill="url(#tide)">
        <path opacity=".13" d="M-400 -30H2000V80 C1620 250 1360 30 980 106 S250 194 -400 64Z" />
        <path opacity=".145" d="M-400 -30H2000V130 C1450 38 1280 212 830 125 S130 74 -400 160Z" />
        <path opacity=".125" d="M-400 -30H2000V118 C1590 180 1230 23 780 102 S100 112 -400 72Z" />
      </g>
    </svg>
  )
}

function Header({ prefs }: { prefs: ReturnType<typeof useTheme> }) {
  const { theme, setTheme, isDark } = prefs
  const [active, setActive] = useState(sections[0].id)
  const [atTop, setAtTop] = useState(true)

  useEffect(() => {
    const targets = sections.map(s => document.getElementById(s.id)!)
    function refresh() {
      setAtTop(window.scrollY < 12)
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
      const index = targets.filter(section => section.getBoundingClientRect().top <= 105).length - 1
      setActive(bottom ? "contact" : sections[Math.max(index, 0)].id)
    }
    refresh()
    window.addEventListener("scroll", refresh, { passive: true })
    window.addEventListener("resize", refresh)
    return () => {
      window.removeEventListener("scroll", refresh)
      window.removeEventListener("resize", refresh)
    }
  }, [])

  const navLink = (section: typeof sections[number]) => (
    <a key={section.id} href={`#${section.id}`} aria-current={active === section.id ? "location" : undefined}>
      {section.label}
    </a>
  )
  return (
    <header className={atTop ? "at-top" : undefined}>
      <div className="wrap header-row">
        <a href="#intro" className="wordmark">Heedong Kim<span>.</span></a>
        <nav aria-label="Main">{sections.map(navLink)}</nav>
        <div className="flex items-center gap-1">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" aria-label="Color theme">
                {isDark ? <Moon className="size-5" /> : <Sun className="size-5" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={theme} onValueChange={v => setTheme(v as Theme)}>
                <DropdownMenuRadioItem value="light"><Sun />Light</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark"><Moon />Dark</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system"><Monitor />System</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button className="md:hidden" size="icon" variant="ghost" aria-label="Menu">
                <Menu className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              {sections.map(s => <DropdownMenuItem asChild key={s.id}>{navLink(s)}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

function IntroName() {
  const name = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const text = name.current!
    const header = document.querySelector("header")!
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let distance = 1
    let previous = -1

    function update() {
      const progress = reduced.matches ? 0 : Math.max(0, Math.min(1, window.scrollY / distance))
      if (progress === previous) return
      previous = progress
      text.style.backgroundPositionX = `${progress * 100}%`
    }

    // Finish the colour sweep just as the name reaches the sticky navigation.
    function measure() {
      distance = Math.max(1, text.getBoundingClientRect().top + window.scrollY - header.offsetHeight)
      update()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.getElementById("intro")!)
    observer.observe(header)
    measure()
    window.addEventListener("scroll", update, { passive: true })
    reduced.addEventListener("change", update)
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", update)
      reduced.removeEventListener("change", update)
    }
  }, [])

  return <h1 id="intro-name">Hi, I’m<br /><span ref={name}>Heedong Kim</span>.</h1>
}

function SocialLinks() {
  return <div className="socials">
    {([
      ["Google Scholar", profile.scholar, GraduationCap],
      ["GitHub", profile.github, Github],
      ["LinkedIn", profile.linkedin, Linkedin],
    ] as const).map(([label, url, Icon]) => (
      <Tooltip key={label}>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-lg" asChild>
            <a href={url} aria-label={label} target="_blank" rel="noreferrer">
              <Icon strokeWidth={1.8} className="size-[1.375rem]" />
            </a>
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={6}>{label}</TooltipContent>
      </Tooltip>
    ))}
  </div>
}

function History({ heading, entries }: { heading: string; entries: Milestone[] }) {
  return (
    <div className="history">
      <h2>{heading}</h2>
      <ul>
        {entries.map(({ period, role, institution, url }) => (
          <li key={institution}>
            <span className="period">{period}</span>
            <strong>{role}</strong>
            <span className="institution">
              {url ? <a href={url} target="_blank" rel="noreferrer">{institution}<ArrowUpRight aria-hidden="true" /></a> : institution}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Profile() {
  return (
    <section id="profile" aria-label="About Heedong Kim" className="background">
      <div className="wrap resume">
        <img className="portrait" src={portrait} width={1181} height={1554} alt="Heedong Kim" />
        <div className="history-groups">
          <History heading="Education" entries={education} />
          <History heading="Experience" entries={experience} />
        </div>
        <div className="interests">
          <strong>Research interests</strong>
          <ul>
            <li>AI4Science</li>
            <li>Foundational Model Architecture</li>
            <li>Self-Evolving Multi-agent</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export function App() {
  const prefs = useTheme()
  const { isDark } = prefs
  return (
    <TooltipProvider delayDuration={300}>
      <a href="#intro" className="skip">Skip to content</a>
      <WaveBackground />
      <Header prefs={prefs} />
      <main>
        <section id="intro" className="hero wrap" aria-labelledby="intro-name" tabIndex={-1}>
          <div className="hero-copy">
            <p className="role">AI Researcher</p>
            <IntroName />
            <p className="bio">
              I’m interested in foundational model architectures and <span className="whitespace-nowrap">self-evolving</span> <span className="whitespace-nowrap">multi-agent</span> systems that accelerate scientific progress and help people.
            </p>
            <div className="hero-actions">
              <Button asChild size="lg" className="email-cta">
                <a href={`mailto:${profile.email}`}><Mail className="size-[1.125rem]" />Get in touch</a>
              </Button>
              <SocialLinks />
            </div>
          </div>
          <Sculpture dark={isDark} />
        </section>
        <Profile />
        <Publications />
      </main>
      <footer id="contact">
        <div className="wrap">
          <h2>Contact</h2>
          <div className="contact-line">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <CopyButton value={profile.email} label="Copy email" />
          </div>
          <div className="footer-base">
            <span>© {new Date().getFullYear()} Heedong Kim</span>
            <a href="#intro">Back to top</a>
          </div>
        </div>
      </footer>
    </TooltipProvider>
  )
}
