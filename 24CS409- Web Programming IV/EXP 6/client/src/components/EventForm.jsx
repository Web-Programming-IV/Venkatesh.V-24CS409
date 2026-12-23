import { useState } from 'react';

const emptyEvent = {
  title: '',
  category: '',
  location: '',
  date: '',
  description: '',
};

export default function EventForm({ event, onSave, onCancel }) {
  const [values, setValues] = useState(() => event ? { ...event } : emptyEvent);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(eventObject) {
    const { name, value } = eventObject.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError('');
  }

  async function submit(eventObject) {
    eventObject.preventDefault();
    const payload = {
      title: values.title.trim(),
      category: values.category.trim(),
      location: values.location.trim(),
      date: values.date,
      description: values.description.trim(),
    };

    if (Object.entries(payload).some(([key, value]) => key !== 'description' && !value)) {
      setError('Complete the title, category, location and date fields.');
      return;
    }
    if (!payload.description) {
      setError('Add a short event description.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(payload);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this event.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="form-panel" aria-labelledby="event-form-title">
      <div className="form-heading">
        <div>
          <p className="eyebrow">{event ? 'EVENT MANAGEMENT' : 'SHARE WITH YOUR CITY'}</p>
          <h2 id="event-form-title">{event ? 'Update event' : 'Create an event'}</h2>
        </div>
        <button className="icon-button" type="button" onClick={onCancel} aria-label="Close event form">×</button>
      </div>
      {error && <p className="notice error" role="alert">{error}</p>}
      <form className="event-form" onSubmit={submit}>
        <label>
          <span>Event title</span>
          <input name="title" value={values.title} onChange={update} maxLength="120" required />
        </label>
        <div className="form-row">
          <label>
            <span>Category</span>
            <input name="category" value={values.category} onChange={update} maxLength="60" placeholder="Music, Technology…" required />
          </label>
          <label>
            <span>Location</span>
            <input name="location" value={values.location} onChange={update} maxLength="120" placeholder="City or venue" required />
          </label>
        </div>
        <label>
          <span>Date</span>
          <input name="date" type="date" value={values.date} onChange={update} required />
        </label>
        <label>
          <span>Description</span>
          <textarea name="description" value={values.description} onChange={update} rows="4" maxLength="2000" required />
        </label>
        <div className="form-actions">
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : event ? 'Save changes' : 'Publish event'}
          </button>
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
