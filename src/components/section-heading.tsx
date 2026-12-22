export function SectionHeading({
  index,
  eyebrow,
  title,
  copy,
}: {
  index: string;
  eyebrow: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-8">
      <div>
        <p className="story-label mb-4 text-[13px]">
          {index} / {eyebrow}
        </p>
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
