# EXPERIMENT 05

## Title
Form Validation and Error Handling in React

## Aim
To design and develop a form validation and error handling system using React.js to validate user input, display appropriate error messages and ensure correct data submission in the EventSpot application.

## Algorithm

1. Start the experiment.
2. Create a React application using Vite.
3. Create a user registration form.
4. Add input fields for name, email and password.
5. Initialize form data using the useState hook.
6. Create a validation function to check user inputs.
7. Validate that the name field is not empty.
8. Validate the email format.
9. Validate the password length.
10. Display appropriate error messages for invalid inputs.
11. Prevent form submission if validation fails.
12. Display a success message when all inputs are valid.
13. Implement error handling using try-catch.
14. Test the form with valid and invalid inputs.
15. End the experiment.

## Software Required

- React.js
- Node.js
- JavaScript
- HTML
- CSS
- Visual Studio Code
- Google Chrome

## Program

### 1. Create React Application

```bash
npm create vite@latest form-validation -- --template react
cd form-validation
npm install
npm run dev
```

### 2. Create App.jsx

```jsx
import React, { useState } from 'react';
import './App.css';

function App() {

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const validateForm = () => {

        let newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
        ) {
            newErrors.email = 'Enter a valid email address';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password =
                'Password must contain at least 8 characters';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        setMessage('');

        try {
            if (validateForm()) {
                setMessage('Registration Successful!');

                setFormData({
                    name: '',
                    email: '',
                    password: ''
                });

                setErrors({});
            }
        } catch (error) {
            setMessage('Something went wrong. Please try again.');
        }
    };

    return (
        <div className="container">

            <form onSubmit={handleSubmit}>

                <h1>EventSpot Registration</h1>

                <label>Name</label>
                <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                />

                {errors.name && (
                    <p className="error">{errors.name}</p>
                )}

                <label>Email</label>
                <input
                    type="text"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                />

                {errors.email && (
                    <p className="error">{errors.email}</p>
                )}

                <label>Password</label>
                <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                />

                {errors.password && (
                    <p className="error">{errors.password}</p>
                )}

                <button type="submit">
                    Register
                </button>

                {message && (
                    <p className="success">{message}</p>
                )}

            </form>

        </div>
    );
}

export default App;
```

### 3. Create App.css

```css
body {
    margin: 0;
    font-family: Arial, sans-serif;
    background: #0b1026;
}

.container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
}

form {
    background: #1e1b4b;
    padding: 30px;
    border-radius: 12px;
    width: 320px;
    color: white;
}

h1 {
    text-align: center;
    color: #a78bfa;
}

label {
    display: block;
    margin-top: 15px;
}

input {
    width: 100%;
    padding: 10px;
    margin-top: 8px;
    box-sizing: border-box;
    border: none;
    border-radius: 6px;
}

button {
    width: 100%;
    padding: 12px;
    margin-top: 20px;
    background: #8b5cf6;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.error {
    color: #ff6b6b;
    font-size: 13px;
}

.success {
    color: #4ade80;
    text-align: center;
}
```

### 4. Run the Application

```bash
npm run dev
```

## Output

### Valid Input

```text
EventSpot Registration

Name: Arun
Email: arun@example.com
Password: ********

[Register]

Registration Successful!
```

### Invalid Input

```text
EventSpot Registration

Name:
Email: arunexample.com
Password: 123

[Register]

Name is required
Enter a valid email address
Password must contain at least 8 characters
```

Attach screenshots of successful form submission and validation error messages displayed in the browser.

## Result

Thus, form validation and error handling were successfully implemented using React.js. User inputs were validated, appropriate error messages were displayed and successful form submission was performed.

## Working MERN Implementation

Client-side registration and login validation/error messages are implemented in [Register.tsx](<../EXP 1/EventSpot-MERN/src/pages/Register.tsx>) and [Login.tsx](<../EXP 1/EventSpot-MERN/src/pages/Login.tsx>). Server-side credential validation is implemented in [auth.js](<../EXP 1/EventSpot-MERN/server/src/routes/auth.js>).

## Date of Submission

16/12/2026
