import { useState } from "react";

const STATUSES = ["pending", "in-progress", "done"];

const STATUS_CONFIG = {
  pending: { label: "Pending", color: "#f59e0b", bg: "#fef3c7" },
  "in-progress": { label: "In Progress", color: "#3b82f6", bg: "#dbeafe" },
  done: { label: "Done", color: "#10b981", bg: "#d1fae5" }
};

function TaskList({ tasks, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState("");

  const startEdit = (task) => {
    setEditingId(task.id);
    setDraft({
      title: task.title,
      description: task.description,
      status: task.status
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft({});
    setError("");
  };

  const handleSave = async (taskId) => {
    if (!draft.title?.trim()) {
      setError("Title is required");
      return;
    }
    setError("");
    await onUpdate(taskId, {
      title: draft.title.trim(),
      description: draft.description?.trim() || "",
      status: draft.status
    });
    cancelEdit();
  };

  if (tasks.length === 0) {
    return (
      <div className="card empty-state">
        <div className="empty-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" fill="currentColor" opacity="0.3"/>
          </svg>
        </div>
        <h3>No tasks yet</h3>
        <p className="muted">Create your first task above to get started!</p>
      </div>
    );
  }

  return (
    <div className="card tasks-card">
      <div className="card-title-section">
        <div className="card-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19ZM17 12H7V10H17V12ZM15 16H7V14H15V16ZM17 8H7V6H17V8Z" fill="currentColor"/>
          </svg>
        </div>
        <h2>My Tasks</h2>
        <span className="task-count-badge">{tasks.length}</span>
      </div>
      {error && (
        <div className="alert error">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
          </svg>
          {error}
        </div>
      )}
      <div className="task-grid">
        {tasks.map((task) => {
          const isEditing = editingId === task.id;
          const statusConfig = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
          return (
            <div key={task.id} className={`task-card ${task.status}`}>
              {isEditing ? (
                <input
                  className="task-input-edit"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Task title"
                />
              ) : (
                <h3 className="task-title">{task.title}</h3>
              )}
              
              <div className="task-status-row">
                <StatusBadge
                  value={isEditing ? draft.status : task.status}
                  onChange={(status) =>
                    isEditing
                      ? setDraft({ ...draft, status })
                      : onUpdate(task.id, { status })
                  }
                />
                <span className="task-date">
                  {new Date(task.updated_at).toLocaleDateString()}
                </span>
              </div>

              {isEditing ? (
                <textarea
                  className="task-textarea-edit"
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Task description"
                />
              ) : (
                <p className="task-description">{task.description || "No description provided"}</p>
              )}

              <div className="task-actions">
                {isEditing ? (
                  <>
                    <button className="btn-icon btn-save" onClick={() => handleSave(task.id)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z" fill="currentColor"/>
                      </svg>
                      Save
                    </button>
                    <button className="btn-icon btn-cancel" onClick={cancelEdit}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="currentColor"/>
                      </svg>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn-icon btn-edit" onClick={() => startEdit(task)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C21.1 6.65 21.1 6.02 20.71 5.63L18.37 3.29C17.98 2.9 17.35 2.9 16.96 3.29L15.12 5.13L18.87 8.88L20.71 7.04Z" fill="currentColor"/>
                      </svg>
                      Edit
                    </button>
                    <button className="btn-icon btn-delete" onClick={() => onDelete(task.id)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z" fill="currentColor"/>
                      </svg>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ value, onChange }) {
  const config = STATUS_CONFIG[value] || STATUS_CONFIG.pending;
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="status-select"
      style={{
        backgroundColor: config.bg,
        color: config.color,
        borderColor: config.color
      }}
    >
      {STATUSES.map((status) => {
        const s = STATUS_CONFIG[status];
        return (
          <option key={status} value={status} style={{ backgroundColor: '#fff', color: '#000' }}>
            {s.label}
          </option>
        );
      })}
    </select>
  );
}

export default TaskList;


