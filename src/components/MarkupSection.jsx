export function MarkupSection({ markup }) {
  return <section className="app-section" dangerouslySetInnerHTML={{ __html: markup }} />;
}
