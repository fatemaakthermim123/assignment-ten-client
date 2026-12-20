type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={`mb-8 flex flex-col gap-2 ${
        isCentered
          ? "mx-auto w-full items-center text-center"
          : "items-start text-left"
      }`}
    >
      <span className="text-xs font-semibold uppercase tracking-widest text-primary">
        {eyebrow}
      </span>
      <h2 className="text-2xl font-bold text-deepgreen md:text-3xl">{title}</h2>
      <p
        className={`text-sm text-muted-foreground md:text-base ${
          isCentered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"
        }`}
      >
        {subtitle}
      </p>
    </div>
  );
}
