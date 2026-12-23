# EXPERIMENT 01

## Title
Introduction to MERN Stack

## Student Details
- Name: Venkatesh V

## Aim
To study and understand the MERN Stack technology and its components used for developing modern, dynamic and responsive web applications.

## Algorithm

1. Start the experiment.
2. Understand the concept of MERN Stack.
3. Study the four major technologies used in MERN Stack.
4. Learn the role of MongoDB for database management.
5. Understand Node.js for server-side JavaScript execution.
6. Study Express.js for developing backend applications and APIs.
7. Understand React.js for developing interactive user interfaces.
8. Study how the frontend, backend and database communicate with each other.
9. Identify the advantages and applications of MERN Stack.
10. End the experiment.

## Software Required

- MongoDB
- Node.js
- Express.js
- React.js
- Visual Studio Code
- Google Chrome

## Program

### 1. Backend – server.js

```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/eventspot')
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

app.get('/', (req, res) => {
    res.send('Welcome to MERN Stack Application');
});

app.get('/events', (req, res) => {
    res.json([
        {
            id: 1,
            name: 'Music Festival',
            location: 'Chennai'
        },
        {
            id: 2,
            name: 'Technology Workshop',
            location: 'Coimbatore'
        }
    ]);
});

app.listen(5000, () => {
    console.log('Server running on port 5000');
});
```

### 2. Frontend – App.jsx

```jsx
import React, { useEffect, useState } from 'react';

function App() {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        fetch('http://localhost:5000/events')
            .then(response => response.json())
            .then(data => setEvents(data))
            .catch(error => console.log(error));
    }, []);

    return (
        <div>
            <h1>EventSpot - Local Event Finder</h1>

            <h2>Upcoming Events</h2>

            {events.map(event => (
                <div key={event.id}>
                    <h3>{event.name}</h3>
                    <p>Location: {event.location}</p>
                </div>
            ))}
        </div>
    );
}

export default App;
```

### 3. Install Required Packages

```bash
npm install express mongoose cors
```

## Output

### Backend Output

```text
MongoDB Connected
Server running on port 5000
```

### Frontend Output

```text
EventSpot - Local Event Finder

Upcoming Events

Music Festival
Location: Chennai

Technology Workshop
Location: Coimbatore
```

Attach screenshots of the running backend server and React application.

## Result

Thus, the MERN Stack and its four components (MongoDB, Express.js, React.js and Node.js) were studied successfully. A basic MERN Stack application was developed to understand frontend and backend communication.

## Working MERN Implementation

The runnable EventSpot MERN application, setup instructions, and complete client/server code are in [EventSpot-MERN](./EventSpot-MERN/README.md).

## Date of Submission

16/12/2026
