function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function requireObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw invalid('Request body must be a JSON object');
  }
}

function requiredText(value, field, maxLength) {
  if (typeof value !== 'string' || !value.trim()) {
    throw invalid(`${field} is required`);
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw invalid(`${field} must be ${maxLength} characters or fewer`);
  }
  return normalized;
}

function validateEventInput(body) {
  requireObject(body);
  const title = requiredText(body.title, 'Title', 120);
  const category = requiredText(body.category, 'Category', 60);
  const location = requiredText(body.location, 'Location', 120);
  const date = requiredText(body.date, 'Date', 10);
  const description = requiredText(body.description, 'Description', 2000);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw invalid('Date must use the YYYY-MM-DD format');
  }
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw invalid('Date must be a valid calendar date');
  }

  return { title, category, location, date: parsedDate, description };
}

function validateRegistrationInput(body) {
  requireObject(body);
  const name = requiredText(body.name, 'Name', 80);
  const email = requiredText(body.email, 'Email', 254).toLowerCase();
  const password = body.password;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw invalid('Enter a valid email address');
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw invalid('Password must contain at least 8 characters');
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw invalid('Password must be no more than 72 UTF-8 bytes');
  }

  return { name, email, password };
}

function validateLoginInput(body) {
  requireObject(body);
  const email = requiredText(body.email, 'Email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw invalid('Enter a valid email address');
  }
  if (typeof body.password !== 'string' || !body.password) {
    throw invalid('Password is required');
  }
  return { email, password: body.password };
}

module.exports = {
  validateEventInput,
  validateLoginInput,
  validateRegistrationInput,
};
