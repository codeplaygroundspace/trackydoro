import type { LucideIcon } from 'lucide-react';

/** The glass card every analytics section sits in. */
export const panelClass =
  'bg-card/50 backdrop-blur-sm rounded-xl p-5 shadow-sm border border-border/20 md:p-6';

interface PanelProps {
  title: string;
  /** A short line under the title, e.g. what period the numbers cover. */
  note?: string;
  children: React.ReactNode;
  className?: string;
}

export function Panel({ title, note, children, className = '' }: PanelProps) {
  return (
    <section className={`${panelClass} ${className}`}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {note && <p className="text-xs text-muted-foreground mt-0.5">{note}</p>}
      </div>
      {children}
    </section>
  );
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  hint: string;
}

export function EmptyState({ icon: Icon, title, hint }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center text-muted-foreground">
      <Icon aria-hidden="true" className="size-6 opacity-60" />
      <p className="text-sm font-medium text-foreground/80">{title}</p>
      <p className="text-xs max-w-64">{hint}</p>
    </div>
  );
}
