import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Sidebar from '../components/Sidebar.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';
import TaskToolbar from '../components/TaskToolbar.jsx';
import { createTask, deleteTask as removeTask, getTasks, updateTask } from '../services/taskService.js';

function formatDueDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  const today = new Date();
  if (date.toDateString() === today.toDateString()) return 'Today';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function mapTask(task) {
  const dateValue = new Date(task.dueDate).toISOString().slice(0, 10);
  return {
    id: task._id,
    title: task.title,
    description: task.description || '',
    dateValue,
    dueDate: formatDueDate(task.dueDate),
    priority: task.priority,
    status: task.status,
  };
}

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [mutationError, setMutationError] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const loadTasks = useCallback(async (signal) => {
    setLoading(true);
    setLoadError('');
    try {
      const result = await getTasks({ search, status: statusFilter, priority: priorityFilter, signal });
      setTasks(result.map(mapTask));
    } catch (error) {
      if (error.name !== 'AbortError') setLoadError(error.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [search, statusFilter, priorityFilter]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => loadTasks(controller.signal), 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [loadTasks]);

  const filteredTasks = useMemo(() => tasks, [tasks]);

  const total = tasks.length;
  const pending = tasks.filter((task) => task.status === 'Pending').length;
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length;
  const completed = tasks.filter((task) => task.status === 'Completed').length;
  const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());

  function openCreateForm() {
    setEditingTask(null);
    setMutationError('');
    setFormOpen(true);
  }

  function openEditForm(task) {
    setEditingTask(task);
    setMutationError('');
    setFormOpen(true);
  }

  async function saveTask(values) {
    setSaving(true);
    setMutationError('');
    try {
      if (editingTask) {
        await updateTask(editingTask.id, values);
      } else {
        await createTask(values);
      }
      setFormOpen(false);
      await loadTasks();
    } catch (error) {
      setMutationError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(id) {
    setMutationError('');
    try {
      await removeTask(id);
      await loadTasks();
    } catch (error) {
      setMutationError(error.message);
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onChangeView={setActiveView}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}>
            <span className="menu-lines"><i /><i /><i /></span>
          </button>
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{activeView === 'dashboard' ? 'Dashboard' : 'All Tasks'}</strong></div>
          <div className="topbar-right">
            <span className="today-label">{dateLabel}</span>
            <div className="topbar-avatar">JD</div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-row">
            <div>
              <div className="welcome-kicker"><span className="welcome-dot" /> YOUR PERSONAL WORKSPACE</div>
              <h1>Good morning, Jamie <span className="wave">✦</span></h1>
              <p>Here’s what’s happening with your tasks today.</p>
            </div>
            <button className="button button--primary add-task-button" onClick={openCreateForm}>
              <Icon name="plus" size={19} /> Add task
            </button>
          </section>

          <section className="summary-grid" aria-label="Task summary">
            <SummaryCard label="Total tasks" value={total} note="Across your workspace" icon={<Icon name="tasks" size={20} />} tone="blue" percentage={100} />
            <SummaryCard label="Pending" value={pending} note="Ready when you are" icon={<span className="summary-symbol">◷</span>} tone="amber" percentage={total ? Math.round((pending / total) * 100) : 0} />
            <SummaryCard label="In progress" value={inProgress} note="Keep up the momentum" icon={<span className="summary-symbol">↗</span>} tone="purple" percentage={total ? Math.round((inProgress / total) * 100) : 0} />
            <SummaryCard label="Completed" value={completed} note="Look at you go!" icon={<Icon name="check" size={20} />} tone="green" percentage={total ? Math.round((completed / total) * 100) : 0} />
          </section>

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <div className="section-title-row"><h2>{activeView === 'dashboard' ? 'Your tasks' : 'All tasks'}</h2><span className="task-count">{tasks.length}</span></div>
                <p>A little progress each day adds up to big results.</p>
              </div>
              <button className="button button--outline section-add-button" onClick={openCreateForm}><Icon name="plus" size={17} /> New task</button>
            </div>
            <TaskToolbar
              search={search}
              onSearchChange={setSearch}
              status={statusFilter}
              onStatusChange={setStatusFilter}
              priority={priorityFilter}
              onPriorityChange={setPriorityFilter}
            />
            {mutationError && !formOpen && <div className="request-error mutation-error" role="alert">{mutationError}</div>}
            <TaskList
              tasks={filteredTasks}
              onEdit={openEditForm}
              onDelete={deleteTask}
              onAddTask={openCreateForm}
              loading={loading}
              error={loadError}
              onRetry={() => loadTasks()}
            />
            {!loading && !loadError && filteredTasks.length > 0 && (
              <div className="task-list-footer">
                <span>Showing <strong>{filteredTasks.length}</strong> of <strong>{tasks.length}</strong> tasks</span>
                <span className="footer-note"><Icon name="spark" size={15} /> You’re making great progress</span>
              </div>
            )}
          </section>
          <footer className="page-footer"><span>© 2026 TaskFlow</span><span>Made for your best work <i>✦</i></span></footer>
        </div>
      </main>
      <TaskForm
        open={formOpen}
        task={editingTask}
        onClose={() => setFormOpen(false)}
        onSave={saveTask}
        saving={saving}
        error={mutationError}
      />
    </div>
  );
}

export default Dashboard;
