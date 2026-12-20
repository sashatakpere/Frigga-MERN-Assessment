import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

const blankTask = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'Medium',
  status: 'Pending',
};

function TaskForm({ open, task, onClose, onSave, saving = false, error = '' }) {
  const [form, setForm] = useState(blankTask);

  useEffect(() => {
    if (open) {
      setForm(task ? {
        title: task.title,
        description: task.description,
        dueDate: task.dateValue,
        priority: task.priority,
        status: task.status,
      } : blankTask);
    }
  }, [open, task]);

  if (!open) return null;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submitForm(event) {
    event.preventDefault();
    onSave(form);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-form-title">
        <div className="modal-heading">
          <div>
            <span className="modal-eyebrow">{task ? 'UPDATE YOUR WORKSPACE' : 'MAKE IT HAPPEN'}</span>
            <h2 id="task-form-title">{task ? 'Edit task' : 'Create a task'}</h2>
            <p>{task ? 'A few changes can make all the difference.' : 'Break your goals into manageable steps.'}</p>
          </div>
          <button type="button" className="icon-button" aria-label="Close form" onClick={onClose} disabled={saving}><Icon name="close" /></button>
        </div>
        <form className="task-form" onSubmit={submitForm}>
          {error && <p className="request-error form-error" role="alert">{error}</p>}
          <label className="form-field">
            <span>Task title <b>*</b></span>
            <input name="title" value={form.title} onChange={updateField} maxLength="120" placeholder="e.g. Prepare project proposal" required autoFocus />
          </label>
          <label className="form-field">
            <span>Description <small>Optional</small></span>
            <textarea name="description" value={form.description} onChange={updateField} maxLength="2000" rows="3" placeholder="Add a few details about this task..." />
          </label>
          <div className="form-row">
            <label className="form-field">
              <span>Due date <b>*</b></span>
              <input name="dueDate" type="date" value={form.dueDate} onChange={updateField} required />
            </label>
            <label className="form-field">
              <span>Priority</span>
              <select name="priority" value={form.priority} onChange={updateField}>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </label>
          </div>
          <label className="form-field">
            <span>Status</span>
            <select name="status" value={form.status} onChange={updateField}>
              <option>Pending</option><option>In Progress</option><option>Completed</option>
            </select>
          </label>
          <div className="form-actions">
            <button type="button" className="button button--outline" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="button button--primary" disabled={saving}>
              <Icon name={task ? 'check' : 'plus'} size={17} />{saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TaskForm;
