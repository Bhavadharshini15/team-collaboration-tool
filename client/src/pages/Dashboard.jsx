import { useAuth } from '../hooks/useAuth.js';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-light">
      <nav className="bg-white shadow-sm p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary">TeamSync</h1>
          <div className="flex items-center gap-4">
            <span className="text-dark">{user?.name}</span>
            <button
              onClick={logout}
              className="px-4 py-2 bg-danger text-white rounded-lg hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-primary">0</div>
            <div className="text-gray-600">Tasks Completed</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-warning">0</div>
            <div className="text-gray-600">Pending Tasks</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-danger">0</div>
            <div className="text-gray-600">Overdue Tasks</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-secondary">0</div>
            <div className="text-gray-600">Team Members</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold text-dark mb-4">Welcome to TeamSync!</h2>
          <p className="text-gray-600">
            Get started by creating a project or joining a team. Dashboard features coming soon!
          </p>
        </div>
      </main>
    </div>
  );
}
