const assert = require('node:assert/strict');
const test = require('node:test');
const {
  validateEventInput,
  validateLoginInput,
  validateRegistrationInput,
} = require('../src/utils/validation');

test('event input is trimmed and a date-only value is normalized to UTC', () => {
  const result = validateEventInput({
    title: '  Music Night ',
    category: ' Music ',
    location: ' Chennai ',
    date: '2027-01-15',
    description: '  Live music  ',
    ignored: 'not persisted',
  });

  assert.equal(result.title, 'Music Night');
  assert.equal(result.category, 'Music');
  assert.equal(result.location, 'Chennai');
  assert.equal(result.description, 'Live music');
  assert.equal(result.date.toISOString(), '2027-01-15T00:00:00.000Z');
  assert.equal(Object.hasOwn(result, 'ignored'), false);
});

test('event input rejects missing required fields and impossible dates', () => {
  assert.throws(() => validateEventInput({}), /Title is required/);
  assert.throws(() => validateEventInput({
    title: 'Meetup',
    category: 'Technology',
    location: 'Chennai',
    date: '2027-02-30',
    description: 'A meetup',
  }), /valid calendar date/);
});

test('registration normalizes email and rejects short or oversized passwords', () => {
  const result = validateRegistrationInput({
    name: ' Student ',
    email: ' STUDENT@example.com ',
    password: 'strongpass1',
  });
  assert.equal(result.name, 'Student');
  assert.equal(result.email, 'student@example.com');

  assert.throws(() => validateRegistrationInput({
    name: 'Student',
    email: 'student@example.com',
    password: 'short',
  }), /at least 8 characters/);
  assert.throws(() => validateRegistrationInput({
    name: 'Student',
    email: 'student@example.com',
    password: 'a'.repeat(73),
  }), /72 UTF-8 bytes/);
});

test('login rejects invalid email and missing password', () => {
  assert.throws(() => validateLoginInput({ email: 'not-an-email', password: 'secret' }), /valid email/);
  assert.throws(() => validateLoginInput({ email: 'student@example.com', password: '' }), /Password is required/);
});
