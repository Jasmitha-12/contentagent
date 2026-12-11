import React from "react";
import { Compass, Info, Users } from "lucide-react";
import type { TopicOpportunity } from "@/lib/topics";

interface TopicOpportunityCardProps {
  opportunity: TopicOpportunity;
}

const ACCENT_HEADERS: Record<1 | 2 | 3, string> = {
  1: "bg-ochre text-ink",
  2: "bg-denim text-white",
  3: "bg-eucalyptus text-white",
};

export function TopicOpportunityCard({ opportunity }: TopicOpportunityCardProps) {
  const badgeStyle =
    opportunity.evidenceStatus === "synthetic_demo_context"
      ? "bg-crimson text-white"
      : opportunity.evidenceStatus === "preliminary_with_analytics"
        ? "bg-eucalyptus-dark text-white"
        : "bg-paper-card text-ink";

  return (
    <article className="studio-card flex flex-col justify-between overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      <div>
        <div className={`border-b-2 border-ink px-5 py-4 ${ACCENT_HEADERS[opportunity.rank]}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-2xl leading-none">
              0{opportunity.rank}
            </span>
            <span
              className={`rounded-full border border-ink px-2.5 py-0.5 text-[10px] font-bold ${badgeStyle}`}
            >
              {opportunity.evidenceLabel}
            </span>
          </div>
          <h3 className="mt-2.5 font-heading text-lg font-extrabold leading-snug">
            {opportunity.topic}
          </h3>
        </div>

        <div className="p-5">
          <p className="text-sm leading-relaxed text-ink-soft">
            {opportunity.relevance}
          </p>

          <div className="mt-4 space-y-3 border-t border-line pt-4 text-xs">
            <div className="flex items-start gap-2">
              <Compass className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
              <div>
                <div className="font-bold text-ink">Suggested Angle</div>
                <p className="mt-0.5 leading-relaxed text-ink-soft">
                  {opportunity.suggestedAngle}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-denim" />
              <div>
                <div className="font-bold text-ink">Audience Connection</div>
                <p className="mt-0.5 leading-relaxed text-ink-soft">
                  {opportunity.audienceConnection}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-5 mb-5 flex items-start gap-2 rounded-xl border border-line bg-paper-light p-3 text-[11px] leading-relaxed text-ink-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-denim" />
        <span>{opportunity.evidenceSummary}</span>
      </div>
    </article>
  );
}
