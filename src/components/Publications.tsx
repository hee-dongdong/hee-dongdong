import { Fragment, useEffect, useRef, useState } from "react"
import { BookOpen, Check, Code2, Copy, FileText, Quote } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { bibtex, publicationGroups, paperUrl, type Paper } from "@/profile"

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState<"ready" | "copied" | "failed">("ready")
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  async function copy() {
    window.clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(value)
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
    timer.current = window.setTimeout(() => setStatus("ready"), 3000)
  }
  return (
    <div className="inline-flex flex-col items-center gap-2">
      <Button onClick={copy} variant="outline" aria-live="polite">
        {status === "copied" ? <Check /> : <Copy />}
        {status === "copied" ? "Copied" : label}
      </Button>
      {status === "failed" && <span role="alert" className="text-sm">
        Select the text and copy it manually.
      </span>}
    </div>
  )
}

function Citation({ paper }: { paper: Paper }) {
  const code = bibtex(paper)
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`BibTeX · ${paper.title}`}>
          <Quote />BibTeX
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Cite this paper</DialogTitle>
          <DialogDescription>BibTeX</DialogDescription>
        </DialogHeader>
        <pre tabIndex={0} className="max-h-[50dvh] overflow-auto rounded-md bg-muted p-4 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] select-all">{code}</pre>
        <DialogFooter>
          <CopyButton value={code} label="Copy BibTeX" />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function PaperRow({ paper }: { paper: Paper }) {
  const venue = paper.venue === "Preprint" && paper.arxiv ? "arXiv" : paper.venue
  return (
    <article className="paper">
      <div className="venue">
        {paper.workshopPaper ? (
          <a className="hover:underline" href={paper.workshopPaper.listing} target="_blank" rel="noreferrer">
            {venue} {paper.year}
          </a>
        ) : `${venue} ${paper.year}`}
        {!!paper.coFirstAuthors?.length && (
          <div className="mt-1 text-sm font-medium text-muted-foreground">
            <sup aria-hidden="true">*</sup> Co-first author
          </div>
        )}
      </div>
      <div>
        <h4>
          <a href={paperUrl(paper)} target="_blank" rel="noreferrer">{paper.title}</a>
        </h4>
        <p className="authors">
          {paper.authors.map((author, index) => (
            <Fragment key={author}>
              {index > 0 && ", "}
              <span className="whitespace-nowrap">
                {author === "Heedong Kim" ? <strong>{author}</strong> : author}
                {paper.coFirstAuthors?.includes(author) && (
                  <sup><span aria-hidden="true">*</span><span className="sr-only"> (co-first author)</span></sup>
                )}
              </span>
            </Fragment>
          ))}
        </p>
        <div className="mt-3 -ml-3 flex flex-wrap items-center gap-x-1 gap-y-2">
          {(paper.arxiv || paper.workshopPaper) && (
            <Button variant="ghost" size="sm" asChild>
              <a href={paperUrl(paper)} title={paper.workshopPaper?.title} target="_blank" rel="noreferrer">
                <FileText className="paper-icon" />Paper{paper.workshopPaper && ` · ${paper.workshopPaper.name}`}
              </a>
            </Button>
          )}
          {paper.project && (
            <Button variant="ghost" size="sm" asChild>
              <a href={paper.project} target="_blank" rel="noreferrer"><BookOpen />Project</a>
            </Button>
          )}
          {paper.code && (
            <Button variant="ghost" size="sm" asChild>
              <a href={paper.code} target="_blank" rel="noreferrer"><Code2 />Code</a>
            </Button>
          )}
          <Citation paper={paper} />
        </div>
      </div>
    </article>
  )
}

export function Publications() {
  return (
    <section id="publications" className="wrap section" aria-labelledby="paper-heading">
      <h2 id="paper-heading">Publications</h2>
      {publicationGroups.map(({ id, heading, papers }) => (
        <section className="paper-group" key={id} aria-labelledby={id}>
          <h3 id={id}>{heading}</h3>
          {papers.map((paper) => <PaperRow key={paper.id} paper={paper} />)}
        </section>
      ))}
    </section>
  )
}
