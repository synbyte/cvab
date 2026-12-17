import { getPublicDocuments } from "@/lib/queries/public";

export default async function FormsPage() {
  const documents = await getPublicDocuments();

  return (
    <main className="animate-slide-down items-center p-5 min-w-full min-h-screen pt-20">
      <div className="grid p-6 mx-auto text-center rounded-2xl shadow-lg bg-white border border-gray-200 md:w-5/6">
        <p className="pb-6 text-3xl font-semibold text-gray-800 heading">
          Forms and Documents
        </p>
        <p className="pb-4 text-sm text-gray-600">
          Drug Court / DOSA participant forms. Prefer the accessible view when
          available.
        </p>
        <div className="grid grid-cols-1 gap-2 text-left max-w-2xl mx-auto w-full">
          <p className="font-semibold text-blue-700 mb-2">
            Drug Court/DOSA Participant Forms
          </p>
          <ul className="text-gray-700 space-y-2">
            {documents.length === 0 ? (
              <li className="text-sm text-gray-500">
                No documents loaded yet. Run the database seed after deploying
                Supabase.
              </li>
            ) : (
              documents.map((doc) => (
                <li key={doc.id} className="text-sm border-b border-gray-100 pb-2">
                  <span className="font-medium">{doc.title}</span>
                  <div className="mt-1 flex flex-wrap gap-3">
                    <a
                      className="text-blue-600 hover:underline"
                      href={`/api/files/${doc.id}/accessible`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Accessible view
                    </a>
                    {doc.original_path ? (
                      <a
                        className="text-gray-600 hover:underline"
                        href={`/api/files/${doc.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Original file
                      </a>
                    ) : doc.external_url ? (
                      <a
                        className="text-gray-600 hover:underline"
                        href={doc.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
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
      </div>
    </main>
  );
}