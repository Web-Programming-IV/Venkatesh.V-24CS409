require('dotenv').config();
const app = require('./src/app');
const connectDatabase = require('./src/config/database');

const port = Number(process.env.PORT) || 5000;

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`EventSpot API listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Could not start EventSpot API:', error.message);
    process.exitCode = 1;
  });
