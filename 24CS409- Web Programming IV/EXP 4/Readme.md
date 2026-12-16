# EXPERIMENT 04

## Title
User Authentication with JWT (JSON Web Token)

## Aim
To implement secure user registration and login functionality using Node.js, Express.js, MongoDB and JSON Web Token (JWT) for authentication and authorization in the EventSpot application.

## Algorithm

1. Start the experiment.
2. Create a Node.js project.
3. Install Express.js, MongoDB, Mongoose, bcryptjs and jsonwebtoken packages.
4. Establish a connection with MongoDB.
5. Create a User schema containing name, email and password.
6. Implement user registration functionality.
7. Encrypt the user password using bcryptjs.
8. Store the user details in MongoDB.
9. Implement user login functionality.
10. Verify the email and password.
11. Generate a JWT token after successful authentication.
12. Create middleware to verify the JWT token.
13. Protect authorized routes using authentication middleware.
14. Test registration and login APIs using Postman.
15. End the experiment.

## Software Required

- MongoDB
- Node.js
- Express.js
- React.js
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Visual Studio Code
- Postman

## Program

### 1. Install Required Packages

```bash
npm init -y
npm install express mongoose bcryptjs jsonwebtoken dotenv
```

### 2. Create .env File

```env
MONGO_URI=mongodb://127.0.0.1:27017/eventspot
JWT_SECRET=your_long_random_secret_key
PORT=5000
```

### 3. Create server.js

```javascript
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected Successfully'))
.catch(err => console.log(err));

// User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
});

const User = mongoose.model('User', userSchema);

// User Registration
app.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({
            message: 'User Registered Successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// User Login
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            message: 'Login Successful',
            token: token
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Authentication Middleware
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Access Denied'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (error) {
        res.status(401).json({
            message: 'Invalid or Expired Token'
        });
    }
};

// Protected Profile Route
app.get('/profile', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User Not Found'
            });
        }

        res.json({
            message: 'Authenticated Successfully',
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Start Server
app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});
```

### 4. Run the Application

```bash
node server.js
```

### 5. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /register | Register a new user |
| POST | /login | Authenticate user |
| GET | /profile | Access protected profile |

## Output

### Backend Output

```text
MongoDB Connected Successfully
Server running on port 5000
```

### Registration Response

```json
{
    "message": "User Registered Successfully"
}
```

### Login Response

```json
{
    "message": "Login Successful",
    "token": "JWT_TOKEN_GENERATED"
}
```

### Protected Profile Response

```json
{
    "message": "Authenticated Successfully",
    "user": {
        "name": "Arun",
        "email": "arun@example.com"
    }
}
```

Attach screenshots of successful user registration, login, generated JWT token and protected profile access in Postman.

## Result

Thus, user authentication using JSON Web Token (JWT) was successfully implemented using Node.js, Express.js and MongoDB. User registration, password encryption, login verification and protected route access were performed successfully.

## Working MERN Implementation

JWT registration/login and request authorization are implemented in [auth.js](<../EXP 1/EventSpot-MERN/server/src/routes/auth.js>) and [auth middleware](<../EXP 1/EventSpot-MERN/server/src/middleware/auth.js>); React auth state is managed in [AuthContext.tsx](<../EXP 1/EventSpot-MERN/src/context/AuthContext.tsx>).

## Date of Submission

16/12/2026
