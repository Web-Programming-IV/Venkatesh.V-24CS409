function serializeUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    full_name: user.full_name,
    city: user.city,
    is_admin: user.is_admin,
    created_at: user.created_at,
  };
}

function serializeEvent(event) {
  const category = event.category_id && typeof event.category_id === 'object'
    ? event.category_id
    : null;
  return {
    id: String(event._id),
    title: event.title,
    description: event.description,
    image_url: event.image_url,
    start_at: event.start_at,
    end_at: event.end_at,
    venue: event.venue,
    address: event.address,
    city: event.city,
    latitude: event.latitude,
    longitude: event.longitude,
    organizer_name: event.organizer_name,
    organizer_email: event.organizer_email,
    seats_total: event.seats_total,
    seats_available: event.seats_available,
    is_featured: event.is_featured,
    category_id: category ? String(category._id) : event.category_id ? String(event.category_id) : null,
    categories: category
      ? { id: String(category._id), name: category.name, slug: category.slug, icon: category.icon }
      : null,
    created_at: event.created_at,
  };
}

module.exports = { serializeEvent, serializeUser };
