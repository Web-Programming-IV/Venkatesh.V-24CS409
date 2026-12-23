function formatDate(value) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default function EventCard({ event, canManage, onView, onEdit, onDelete }) {
  return (
    <article className="event-card">
      <div className="event-card-top">
        <span className="category-pill">{event.category}</span>
        <span className="event-date">{formatDate(event.date)}</span>
      </div>
      <h3>{event.title}</h3>
      <p className="event-location"><span aria-hidden="true">⌖</span> {event.location}</p>
      <p className="event-description">{event.description}</p>
      <div className="event-card-actions">
        <button className="button button-secondary" onClick={() => onView(event)}>Details</button>
        {canManage && (
          <>
            <button className="button button-quiet" onClick={() => onEdit(event)}>Edit</button>
            <button className="button button-danger" onClick={() => onDelete(event)}>Delete</button>
          </>
        )}
      </div>
    </article>
  );
}
