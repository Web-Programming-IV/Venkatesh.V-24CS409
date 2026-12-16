# EXPERIMENT 02

## Title
Building REST APIs with Express.js and MongoDB

## Aim
To develop RESTful APIs using Express.js and MongoDB to perform CRUD (Create, Read, Update and Delete) operations on event data.

## Algorithm

1. Start the experiment.
2. Create a Node.js project.
3. Install Express.js, Mongoose and CORS packages.
4. Import the required modules.
5. Establish a connection with MongoDB.
6. Create an Event schema and model using Mongoose.
7. Create an Express server.
8. Define REST API routes for event management.
9. Implement POST method to add new events.
10. Implement GET method to retrieve all events.
11. Implement PUT method to update event details.
12. Implement DELETE method to remove events.
13. Test the APIs using Postman.
14. Display the API responses.
15. End the experiment.

## Software Required

- MongoDB
- Node.js
- Express.js
- Mongoose
- Visual Studio Code
- Postman
- Web Browser

## Program

### 1. Install Required Packages

```bash
npm init -y
npm install express mongoose cors
```

### 2. Create server.js

```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/eventspot')
.then(() => console.log('MongoDB Connected Successfully'))
.catch(err => console.log(err));

// Event Schema
const eventSchema = new mongoose.Schema({
    title: String,
    category: String,
    location: String,
    date: String,
    description: String
});

// Event Model
const Event = mongoose.model('Event', eventSchema);

// CREATE - Add Event
app.post('/events', async (req, res) => {
    try {
        const event = new Event(req.body);
        await event.save();

        res.status(201).json({
            message: 'Event Added Successfully',
            event
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// READ - Get All Events
app.get('/events', async (req, res) => {
    try {
        const events = await Event.find();
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE - Update Event
app.put('/events/:id', async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({
                message: 'Event Not Found'
            });
        }

        res.json({
            message: 'Event Updated Successfully',
            event
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE - Remove Event
app.delete('/events/:id', async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: 'Event Not Found'
            });
        }

        res.json({
            message: 'Event Deleted Successfully'
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Start Server
app.listen(5000, () => {
    console.log('Server running on port 5000');
});
```

### 3. Run the Application

```bash
node server.js
```

### 4. REST API Endpoints

| HTTP Method | API Endpoint | Operation |
|---|---|---|
| POST | /events | Add Event |
| GET | /events | View Events |
| PUT | /events/:id | Update Event |
| DELETE | /events/:id | Delete Event |

## Output

### Backend Output

```text
MongoDB Connected Successfully
Server running on port 5000
```

### API Response – POST

```json
{
    "message": "Event Added Successfully",
    "event": {
        "title": "Music Festival",
        "category": "Music",
        "location": "Chennai",
        "date": "2027-01-15",
        "description": "Live music event"
    }
}
```

### API Response – GET

```json
[
    {
        "title": "Music Festival",
        "category": "Music",
        "location": "Chennai",
        "date": "2027-01-15",
        "description": "Live music event"
    }
]
```

### API Response – PUT

```json
{
    "message": "Event Updated Successfully"
}
```

### API Response – DELETE

```json
{
    "message": "Event Deleted Successfully"
}
```

Attach screenshots of the executed REST API requests and responses in Postman and the MongoDB database.

## Result

Thus, REST APIs were successfully developed using Express.js and MongoDB. CRUD operations such as Create, Read, Update and Delete were implemented and tested successfully.

## Working MERN Implementation

The Express event CRUD routes and Mongoose event schema are implemented in [events.js](<../EXP 1/EventSpot-MERN/server/src/routes/events.js>) and [Event.js](<../EXP 1/EventSpot-MERN/server/src/models/Event.js>). The runnable app setup is documented in [EventSpot-MERN](<../EXP 1/EventSpot-MERN/README.md>).

## Date of Submission
16/12/2026
