require('dotenv').config();
const connectDatabase = require('../src/config/database');
const User = require('../src/models/User');

async function promoteAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Usage: npm run make-admin -- user@example.com');
  await connectDatabase();
  const user = await User.findOneAndUpdate({ email }, { is_admin: true }, { new: true });
  if (!user) throw new Error(`No account found for ${email}`);
  console.log(`${user.email} now has admin access`);
}

promoteAdmin()
  .catch((error) => {
    console.error('Could not grant admin access:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = require('mongoose');
    await mongoose.disconnect();
  });
