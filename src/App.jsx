import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [priority, setPriority] = useState("medium"); // high | medium | low
  const [editingIndex, setEditingIndex] = useState(null);
  const [editText, setEditText] = useState("");
  const [editPriority, setEditPriority] = useState("medium");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const priorityOrder = { high: 0, medium: 1, low: 2 };

  const addTask = () => {
    if (task.trim() === "") return;
    setTasks([
      ...tasks,
      {
        text: task,
        completed: false,
        priority: priority,
        createdAt: new Date(),
      },
    ]);
    setTask("");
    setPriority("medium");
  };

  const toggleTask = (index) => {
    setTasks(
      tasks.map((t, i) =>
        i === index ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const deleteTask = (index) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const clearCompleted = () => {
    setTasks(tasks.filter((t) => !t.completed));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") addTask();
  };

  const startEdit = (index, text, taskPriority) => {
    setEditingIndex(index);
    setEditText(text);
    setEditPriority(taskPriority);
  };

  const saveEdit = (index) => {
    if (editText.trim() === "") return;
    setTasks(
      tasks.map((t, i) =>
        i === index ? { ...t, text: editText.trim(), priority: editPriority } : t
      )
    );
    setEditingIndex(null);
    setEditText("");
  };

  const handleEditKeyDown = (e, index) => {
    if (e.key === "Enter") saveEdit(index);
    if (e.key === "Escape") {
      setEditingIndex(null);
      setEditText("");
    }
  };

  const handleBlur = (e, index) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      saveEdit(index);
    }
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;

  const filteredTasks = tasks
    .filter((t) => {
      if (filter === "active") return !t.completed;
      if (filter === "completed") return t.completed;
      return true;
    })
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="app-wrapper">
      <div className="container">
        {/* ── Header ── */}
        <div className="header">
          <div className="header-top">
            <div>
              <h1>My Tasks</h1>
              <p className="date-label">{dateStr}</p>
            </div>
            <div className="header-actions">
              <button
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
              <div className="header-badge">
                <span className="badge-number">{activeCount}</span>
                <span className="badge-label">pending</span>
              </div>
            </div>
          </div>

          {/* Progress */}
          {tasks.length > 0 && (
            <div className="progress-section">
              <div className="progress-label">
                <span>Progress</span>
                <span className="progress-pct">
                  {Math.round((completedCount / tasks.length) * 100)}%
                </span>
              </div>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${(completedCount / tasks.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Input ── */}
        <div className="input-box">
          <div className="input-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Add a new task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <select
            className="priority-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
          <button
            className="add-btn"
            onClick={addTask}
            disabled={!task.trim()}
          >
            Add
          </button>
        </div>

        {/* ── Filter tabs ── */}
        <div className="filter-bar">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="filter-count">
                {f === "all"
                  ? tasks.length
                  : f === "active"
                    ? activeCount
                    : completedCount}
              </span>
            </button>
          ))}
        </div>

        {/* ── Task list ── */}
        <ul className="task-list">
          {filteredTasks.map((t, index) => {
            const realIndex = tasks.indexOf(t);
            return (
              <li
                key={realIndex}
                className={`task-item ${t.completed ? "completed" : ""}`}
                style={{ animationDelay: `${index * 0.04}s` }}
              >
                <button
                  className="check-btn"
                  onClick={() => toggleTask(realIndex)}
                  aria-label="Toggle task"
                >
                  <svg
                    className="check-svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {t.completed && <polyline points="20 6 9 17 4 12" />}
                  </svg>
                </button>

                <div className="task-content">
                  <div
                    className="task-top-row"
                    onBlur={editingIndex === realIndex ? (e) => handleBlur(e, realIndex) : undefined}
                  >
                    {editingIndex === realIndex ? (
                      <>
                        <input
                          className="edit-input"
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={(e) => handleEditKeyDown(e, realIndex)}
                          autoFocus
                        />
                        <select
                          className="priority-select-inline"
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <option value="high">🔴</option>
                          <option value="medium">🟡</option>
                          <option value="low">🟢</option>
                        </select>
                      </>
                    ) : (
                      <>
                        <span className="task-text">{t.text}</span>
                        <span className={`priority-dot priority-${t.priority}`} />
                      </>
                    )}
                  </div>
                  <span className="task-time">{formatTime(t.createdAt)}</span>
                </div>

                <div className="task-actions">
                  {editingIndex !== realIndex && (
                    <button
                      className="edit-btn"
                      onClick={() => startEdit(realIndex, t.text, t.priority)}
                      aria-label="Edit task"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.85 2.85 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                      </svg>
                    </button>
                  )}
                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(realIndex)}
                    aria-label="Delete task"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {/* ── Empty state ── */}
        {filteredTasks.length === 0 && (
          <div className="empty-state">
            <div className="empty-illustration">
              {filter === "completed" ? "🏆" : filter === "active" ? "🎉" : "�"}
            </div>
            <p className="empty-title">
              {filter === "completed"
                ? "No completed tasks yet"
                : filter === "active"
                  ? "All tasks done!"
                  : "Nothing here yet"}
            </p>
            <p className="empty-sub">
              {filter === "all"
                ? "Type above to add your first task"
                : filter === "active"
                  ? "Great job — everything is finished"
                  : "Complete some tasks to see them here"}
            </p>
          </div>
        )}

        {/* ── Footer ── */}
        {completedCount > 0 && (
          <div className="footer">
            <button className="clear-btn" onClick={clearCompleted}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              </svg>
              Clear completed ({completedCount})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;