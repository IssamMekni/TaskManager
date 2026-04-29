import { useState, useEffect } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';

const TaskDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title) return;
    try {
      await api.post('/tasks', { title, description });
      setTitle('');
      setDescription('');
      fetchTasks();
      setError('');
    } catch (err) {
      if (err.response?.data?.errors) {
         setError(err.response.data.errors.join(', '));
      } else {
         setError('Failed to create task.');
      }
    }
  };

  const toggleComplete = async (id, currentStatus) => {
    try {
      await api.put(`/tasks/${id}`, { completed: !currentStatus });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 mt-8">
        <h1 className="text-3xl font-bold mb-8 text-white">Your Tasks</h1>
        
        {/* Create Task Form */}
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Create New Task</h2>
          {error && <div className="text-red-400 text-sm mb-4">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Task Title"
                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <textarea
                placeholder="Task Description (optional)"
                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none h-24"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2 px-6 rounded-lg transition-colors shadow-md"
            >
              Add Task
            </button>
          </form>
        </div>

        {/* Task List */}
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No tasks yet. Create one above!</p>
          ) : (
            tasks.map((task) => (
              <div 
                key={task.id} 
                className={`flex items-start justify-between p-5 rounded-xl border transition-all ${
                  task.completed 
                    ? 'bg-slate-800/40 border-slate-700/50 opacity-60' 
                    : 'bg-slate-800 border-slate-600 shadow-md hover:border-slate-500'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task.id, task.completed)}
                    className="w-5 h-5 mt-1 rounded border-slate-600 text-cyan-500 focus:ring-cyan-500 bg-slate-900 cursor-pointer"
                  />
                  <div>
                    <h3 className={`text-lg font-medium ${task.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className={`mt-1 text-sm ${task.completed ? 'line-through text-slate-500' : 'text-slate-400'}`}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-400/10 p-2 rounded transition-colors"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDashboard;
