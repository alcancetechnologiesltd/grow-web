export default function CertificatesPage() {
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Certificates</h1>
        <p className="text-sm text-gray-600 mb-4">
          This page will list your earned certificates. Integration with the
          certificates API will be added later.
        </p>

        <div className="border border-dashed border-gray-200 rounded-md p-6 text-center">
          <p className="text-gray-500">
            No certificates to show yet — coming soon.
          </p>
        </div>
      </div>
    </div>
  );
}
