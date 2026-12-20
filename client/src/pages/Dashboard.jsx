import { useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Sidebar from '../components/Sidebar.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';
import TaskToolbar from '../components/TaskToolbar.jsx';

const initialTasks = [
  { id: '1', title: 'Finalize brand guidelines', description: 'Review the final color palette and typography with the design team.', dateValue: '2026-12-22', dueDate: 'Today', priority: 'High', status: 'In Progress' },
  { id: '2', title: 'Prepare monthly report', description: 'Gather key metrics and prepare the December performance overview.', dateValue: '2026-12-24', dueDate: 'Dec 24, 2026', priority: 'Medium', status: 'Pending' },
  { id: '3', title: 'Review homepage wireframes', description: 'Share feedback on the latest homepage explorations.', dateValue: '2026-12-26', dueDate: 'Dec 26, 2026', priority: 'Low', status: 'Completed' },
  { id: '4', title: 'Schedule team planning', description: 'Set up the kickoff for next month’s roadmap and priorities.', dateValue: '2026-12-29', dueDate: 'Dec 29, 2026', priority: 'Medium', status: 'Pending' },
];

function Dashboard() {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeView, setActiveView] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.trim().toLowerCase());
    const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  }), [tasks, search, statusFilter, priorityFilter]);

  const total = tasks.length;
  const pending = tasks.filter((task) => task.status === 'Pending').length;
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length;
  const completed = tasks.filter((task) => task.status === 'Completed').length;
  const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());

  function openCreateForm() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEditForm(task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  function saveTask(values) {
    const formattedDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
      .format(new Date(`${values.dueDate}T12:00:00`));

    if (editingTask) {
      setTasks((current) => current.map((task) => task.id === editingTask.id
        ? { ...task, ...values, dueDate: formattedDate, dateValue: values.dueDate }
        : task));
    } else {
      setTasks((current) => [{
        id: crypto.randomUUID(),
        ...values,
        dueDate: formattedDate,
        dateValue: values.dueDate,
      }, ...current]);
    }
    setFormOpen(false);
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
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
            <TaskList tasks={filteredTasks} onEdit={openEditForm} onDelete={deleteTask} onAddTask={openCreateForm} />
            {filteredTasks.length > 0 && (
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
      />
    </div>
  );
}

export default Dashboard;
