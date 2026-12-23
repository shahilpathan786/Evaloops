
export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome to EvalOps
        </h1>

        <p className="mt-2 text-gray-500">
          Monitor, evaluate and improve your LLM applications.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-8">
        <h2 className="text-xl font-semibold text-gray-900">
          Your evaluation workspace
        </h2>

        <p className="mt-2 text-gray-500">
          Your projects and experiments will appear here.
          Start by creating your first project.
        </p>
      </div>
    </div>
  );
}
