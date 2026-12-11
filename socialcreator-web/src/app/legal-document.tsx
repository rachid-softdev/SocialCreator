import { LEGAL_CONTENT, type LegalDocKey } from "./legal-content";

export function LegalDocument({
  doc,
  locale = "fr",
}: {
  doc: LegalDocKey;
  locale?: string;
}) {
  const lang = locale.toLowerCase().startsWith("fr") ? "fr" : "en";
  const content = LEGAL_CONTENT[lang][doc];

  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-16">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">{content.title}</h1>
        <p className="text-sm text-muted-foreground">{content.updated}</p>
      </header>
      {content.sections.map((section) => (
        <section key={section.title} className="space-y-3">
          <h2 className="text-lg font-semibold">{section.title}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index} className="leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
          {section.bullets ? (
            <ul className="list-disc space-y-2 pl-6 leading-relaxed text-muted-foreground">
              {section.bullets.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </main>
  );
}
