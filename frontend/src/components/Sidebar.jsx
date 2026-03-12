import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem('authToken');
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="w-64 bg-gray-800 h-screen fixed left-0 top-0 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-white"> Quantum AI</h1>
        <p className="text-gray-400 text-sm mt-1">Customer Analysis</p>
      </div>

      {/* User Profile */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">U</span>
          </div>
          <div>
            <p className="text-white font-medium">User Profile</p>
            <p className="text-gray-400 text-sm">Premium Plan</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          <li>
            <a
              href="/live-dashboard"
              className="flex items-center gap-3 px-4 py-3 bg-purple-600 rounded-lg text-white"
            >
              <span></span>
              <span>Live Dashboard</span>
            </a>
          </li>
          <li>
            <a
              href="/analytics"
              className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-700 rounded-lg"
            >
              <span></span>
              <span>Analytics</span>
            </a>
          </li>
          <li>
            <a
              href="/settings"
              className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-700 rounded-lg"
            >
              <span></span>
              <span></span>
            </a>
          </li>
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-white transition"
        >
          <span></span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;