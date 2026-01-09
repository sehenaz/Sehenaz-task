import { useEffect, useState } from "react";
import "./App.css";
import { useAuth } from "./context/AuthContext.jsx";
import { createTask, deleteTask, fetchTasks, updateTask } from "./api.js";
import LoginForm from "./components/LoginForm.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";

function App() {
  const { user, token, login, logout, authError, authLoading } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    fetchTasks(token)
      .then((data) => {
        if (active) setTasks(data);
      })
      .catch((err) => setMessage(err.message))
      .finally(() => setLoading(false));
    return () => {
      active = false;
    };
  }, [token]);

  const handleLogin = async (username, password) => {
    setMessage("");
    try {
      await login(username, password);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleCreate = async (payload) => {
    setMessage("");
    try {
      const created = await createTask(token, payload);
      setTasks((prev) => [created, ...prev]);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleUpdate = async (id, payload) => {
    setMessage("");
    try {
      const updated = await updateTask(token, id, payload);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleDelete = async (id) => {
    setMessage("");
    try {
      await deleteTask(token, id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!token) {
    return (
      <div className="login-page">
        <LoginForm onLogin={handleLogin} loading={authLoading} error={authError} />
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="header-info">
            <div className="header-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19ZM17 12H7V10H17V12ZM15 16H7V14H15V16ZM17 8H7V6H17V8Z" fill="currentColor"/>
              </svg>
            </div>
            <div>
              <p className="eyebrow">Task Manager</p>
              <h1>Welcome back, {user?.username}!</h1>
              <p className="muted">Organize your work and stay productive</p>
            </div>
          </div>
          <button className="btn-logout" onClick={logout}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 7L15.59 8.41L18.17 11H8V13H18.17L15.59 15.59L17 17L22 12L17 7ZM4 5H12V3H4C2.9 3 2 3.9 2 5V19C2 20.1 2.9 21 4 21H12V19H4V5Z" fill="currentColor"/>
            </svg>
            Logout
          </button>
        </div>
      </header>

      <main className="app-main">
        {message && (
          <div className="alert alert-info">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
            </svg>
            {message}
          </div>
        )}
        {loading && (
          <div className="alert alert-loading">
            <svg className="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeDasharray="32" strokeDashoffset="32" opacity="0.3"/>
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeDasharray="32" strokeDashoffset="24"/>
            </svg>
            Loading tasks...
          </div>
        )}

        <TaskForm onCreate={handleCreate} creating={loading} />
        <TaskList tasks={tasks} onUpdate={handleUpdate} onDelete={handleDelete} />
      </main>
    </div>
  );
}

export default App;
