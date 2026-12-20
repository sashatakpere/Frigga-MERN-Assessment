import Icon from './Icon.jsx';

function TaskToolbar({ search, onSearchChange, status, onStatusChange, priority, onPriorityChange }) {
  return (
    <div className="task-toolbar">
      <label className="search-field">
        <Icon name="search" size={19} />
        <span className="visually-hidden">Search tasks</span>
        <input
          type="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        <kbd>⌘ K</kbd>
      </label>
      <div className="filter-group">
        <label className="select-wrap">
          <span className="visually-hidden">Filter by status</span>
          <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="All">All status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In progress</option>
            <option value="Completed">Completed</option>
          </select>
          <Icon name="chevron" size={16} />
        </label>
        <label className="select-wrap">
          <span className="visually-hidden">Filter by priority</span>
          <select value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
            <option value="All">All priority</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>
          <Icon name="chevron" size={16} />
        </label>
      </div>
    </div>
  );
}

export default TaskToolbar;
