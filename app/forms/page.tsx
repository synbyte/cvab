import { getPublicDocuments } from "@/lib/queries/public";

export default async function FormsPage() {
  const documents = await getPublicDocuments();

  return (
    <main className="tc-page">
      <section className="tc-card">
        <h1 className="tc-card-title mb-6 text-center">Forms and Documents</h1>
        <div className="tc-banner-password mx-auto mb-8 max-w-xl">
          🔒 Password: TSC-COURT
        </div>
        <p className="tc-muted mx-auto mb-6 max-w-2xl text-center text-sm">
          Drug Court / DOSA participant forms. Prefer the accessible view when
          available.
        </p>
        <div className="mx-auto max-w-2xl">
          <p className="tc-section-title">Drug Court/DOSA Participant Forms</p>
          <ul className="space-y-3">
            {documents.length === 0 ? (
              <li className="tc-muted text-sm">
                No documents loaded yet. Run the database seed in Supabase.
              </li>
            ) : (
              documents.map((doc) => (
                <li key={doc.id} className="border-b border-brand-100 pb-3">
                  <p className="font-medium text-ink">{doc.title}</p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <a
                      href={`/api/files/${doc.id}/accessible${
                        doc.updated_at
                          ? `?v=${encodeURIComponent(doc.updated_at)}`
                          : ""
                      }`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tc-link-inline"
                    >
                      Accessible view
                    </a>
                    {doc.original_path ? (
                      <a
                        href={`/api/files/${doc.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tc-link-inline text-ink-muted"
                      >
                        Original file
                      </a>
                    ) : doc.external_url ? (
                      <a
                        href={doc.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tc-link-inline text-ink-muted"
                      >
                        Original file (external)
                      </a>
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </main>
  );
}