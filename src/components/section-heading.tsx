export function SectionHeading({
  title,
  copy,
}: {
  title: string;
  copy?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-8">
      <div>
        <h2 className="max-w-3xl font-bold">{title}</h2>
      </div>
      {copy && (
        <p className="max-w-xl text-base leading-7 text-muted-foreground md:justify-self-end">
          {copy}
        </p>
      )}
    </div>
  );
}
