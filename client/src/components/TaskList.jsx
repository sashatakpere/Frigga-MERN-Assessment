import Icon from './Icon.jsx';

function TaskList({ tasks, onEdit, onDelete, onAddTask, loading, error, onRetry }) {
  if (loading) {
    return <div className="request-state" role="status"><span className="loading-spinner" />Loading your tasks…</div>;
  }

  if (error) {
    return (
      <div className="request-state request-state--error" role="alert">
        <h3>We couldn’t load your tasks</h3>
        <p>{error}</p>
        <button className="button button--outline" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-illustration">
          <span className="empty-sun" />
          <div className="empty-paper">
            <span /><span /><span />
            <i><Icon name="check" size={15} /></i>
          </div>
          <span className="empty-spark empty-spark--one">✦</span>
          <span className="empty-spark empty-spark--two">✧</span>
        </div>
        <h3>No tasks found</h3>
        <p>Nothing on your list just yet. Add a task to get your day moving.</p>
        <button className="button button--primary" onClick={onAddTask}>
          <Icon name="plus" size={18} /> Add your first task
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="task-table-wrap">
        <table className="task-table">
          <thead>
            <tr>
              <th scope="col">Task name</th>
              <th scope="col">Due date</th>
              <th scope="col">Priority</th>
              <th scope="col">Status</th>
              <th scope="col"><span className="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <div className="task-name-cell">
                    <span className={`task-check task-check--${task.status.toLowerCase().replace(' ', '-')}`}>
                      {task.status === 'Completed' && <Icon name="check" size={14} />}
                    </span>
                    <div className="task-copy">
                      <strong>{task.title}</strong>
                      <span>{task.description || 'No description'}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`due-date ${task.dueDate === 'Today' ? 'due-date--today' : ''}`}>
                    <Icon name="calendar" size={15} />{task.dueDate}
                  </span>
                </td>
                <td><span className={`priority-badge priority-badge--${task.priority.toLowerCase()}`}><i />{task.priority}</span></td>
                <td><span className={`status-badge status-badge--${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span></td>
                <td>
                  <div className="row-actions">
                    <button className="icon-button" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}>
                      <Icon name="edit" size={17} />
                    </button>
                    <button className="icon-button icon-button--danger" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task.id)}>
                      <Icon name="trash" size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="task-card-list">
        {tasks.map((task) => (
          <article className="mobile-task-card" key={task.id}>
            <div className="mobile-task-heading">
              <span className={`task-check task-check--${task.status.toLowerCase().replace(' ', '-')}`}>
                {task.status === 'Completed' && <Icon name="check" size={14} />}
              </span>
              <div className="task-copy"><strong>{task.title}</strong><span>{task.description || 'No description'}</span></div>
            </div>
            <div className="mobile-task-meta">
              <span className="due-date"><Icon name="calendar" size={15} />{task.dueDate}</span>
              <span className={`priority-badge priority-badge--${task.priority.toLowerCase()}`}><i />{task.priority}</span>
              <span className={`status-badge status-badge--${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span>
            </div>
            <div className="mobile-task-actions">
              <button className="button button--quiet" onClick={() => onEdit(task)}><Icon name="edit" size={16} /> Edit</button>
              <button className="button button--quiet button--delete" onClick={() => onDelete(task.id)}><Icon name="trash" size={16} /> Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export default TaskList;
