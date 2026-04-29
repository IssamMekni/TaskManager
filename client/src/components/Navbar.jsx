import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null;

  return (
    <nav className="bg-slate-800/80 backdrop-blur-md border-b border-slate-700/50 p-4 sticky top-0 z-50 shadow-md">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
          SecureTaskApp
        </Link>
        <div className="flex items-center space-x-6">
          <span className="text-slate-300 text-sm hidden md:inline-block">
            Welcome, <span className="font-semibold text-white">{user.firstname}</span>!
          </span>
          {user.role === 'admin' && (
            <Link to="/admin" className="text-sm font-medium text-pink-400 hover:text-pink-300 transition-colors">
              Admin Panel
            </Link>
          )}
          <button
            onClick={logout}
            className="text-sm bg-slate-700 hover:bg-slate-600 text-white py-1.5 px-4 rounded-lg transition-colors border border-slate-600"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
