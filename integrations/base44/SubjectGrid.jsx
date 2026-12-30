import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Play } from "lucide-react";
import { SUBJECTS } from "@/lib/subjects";

// Use this production launcher only after verifying the GitHub Pages deployment.
const WORLD_URL = "https://eric-711.github.io/atcg-sustainability-learning-academy/interactive-worlds.html";
const MISSIONS = { math: "Balance Lab", science: "Watershed Lab", reading: "Story Architect", history: "Time Capsule", geography: "Map Navigator", coding: "Robot Programmer", arts: "Color Studio", health: "Preparedness Planner" };

export default function SubjectGrid({ band, counts }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {SUBJECTS.map((subject) => {
        const Icon = subject.icon;
        const runs = counts?.[subject.slug] ?? 0;
        const params = new URLSearchParams({ world: subject.slug });
        if (band) params.set("band", band);
        const href = WORLD_URL + "?" + params.toString();
        return (
          <article
            key={subject.slug}
            className={`group relative flex min-h-[238px] flex-col justify-between overflow-hidden border border-border/80 bg-card p-4 transition-colors ${subject.edge}`}
          >
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${subject.tint} opacity-80 transition-opacity duration-300 group-hover:opacity-100`} />
            <div className="relative flex items-start justify-between">
              <Icon className={`h-7 w-7 ${subject.accent}`} strokeWidth={1.6} />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {runs} existing {runs === 1 ? "run" : "runs"}
              </span>
            </div>
            <div className="relative mt-4">
              <p className="font-heading text-xl font-semibold leading-tight">{subject.label}</p>
              <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{subject.kicker}</p>
              <a href={href} className={`mt-3 inline-flex min-h-11 items-center gap-2 font-semibold ${subject.accent} hover:underline focus-visible:outline focus-visible:outline-2`}>
                <Play className="h-4 w-4" /> Play {MISSIONS[subject.slug] || "mission"}
              </a>
              <Link to="/subjects/$subject" params={{ subject: subject.slug }} search={{ band }} className="flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:underline focus-visible:outline focus-visible:outline-2">
                Existing runs <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
