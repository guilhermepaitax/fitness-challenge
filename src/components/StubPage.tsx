export function StubPage({
  ordinal,
  title,
  subtitle,
  description,
}: {
  ordinal: string;
  title: string;
  subtitle?: string;
  description: string;
}) {
  return (
    <div className="grid gap-12 lg:grid-cols-12 items-start">
      <div className="lg:col-span-2 font-mono text-display-lg tabular-nums text-subtle-foreground/40 leading-none">
        {ordinal}
      </div>
      <div className="lg:col-span-10 space-y-6">
        <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
          ── {subtitle ?? "Em construção"}
        </span>
        <h1 className="font-display text-display-xl tracking-[-0.035em] leading-[0.95]">
          {title}
        </h1>
        <p className="text-body-lg text-muted-foreground max-w-xl">
          {description}
        </p>
      </div>
    </div>
  );
}
