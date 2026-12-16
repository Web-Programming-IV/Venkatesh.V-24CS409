# Experiment 5 — React Form Validation and Error Handling

This runnable Vite + React example validates name, email, city, password length, and password confirmation. Valid submissions call the JWT registration API from [EXP 4](../../EXP%204/JWT-Authentication/README-JWT.md); client and API errors are displayed in the form.

## Run

1. Start the JWT API from [EXP 4](../../EXP%204/JWT-Authentication/README-JWT.md) on port 5001.
2. In this folder, run:

   ```powershell
   npm install
   npm run dev
   ```

Vite proxies `/api` to the authentication API.
