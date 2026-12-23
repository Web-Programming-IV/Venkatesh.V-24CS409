# EXPERIMENT 03

## Title
Building the Frontend with React

## Student Details
- Name: Venkatesh V

## Aim
To design and develop a responsive frontend application using React.js with reusable components, state management and event handling for the EventSpot – Local Event Finder application.

## Algorithm

1. Start the experiment.
2. Create a React application using Vite.
3. Install the required dependencies.
4. Create the main App component.
5. Design the navigation bar with Home, Explore Events, Categories and Login links.
6. Create a hero section with the heading "Discover Amazing Events Near You".
7. Create reusable event cards to display event information.
8. Use React components to organize the application.
9. Implement useState to manage event data.
10. Implement useEffect to perform operations when the component loads.
11. Add search functionality to find events by name.
12. Apply CSS styling to improve the user interface.
13. Test the application in a web browser.
14. End the experiment.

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
npm create vite@latest eventspot -- --template react
cd eventspot
npm install
npm run dev
```

### 2. Create App.jsx

```jsx
import React, { useState } from 'react';
import './App.css';

function App() {
    const [search, setSearch] = useState('');

    const events = [
        {
            id: 1,
            title: 'Music Festival',
            category: 'Music',
            location: 'Chennai',
            date: '15 January 2027'
        },
        {
            id: 2,
            title: 'Technology Workshop',
            category: 'Technology',
            location: 'Coimbatore',
            date: '20 January 2027'
        },
        {
            id: 3,
            title: 'Sports Meet',
            category: 'Sports',
            location: 'Madurai',
            date: '25 January 2027'
        }
    ];

    const filteredEvents = events.filter(event =>
        event.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="container">

            <nav className="navbar">
                <h2>EventSpot</h2>

                <div>
                    <a href="#home">Home</a>
                    <a href="#events">Explore Events</a>
                    <a href="#categories">Categories</a>
                    <a href="#login">Login</a>
                </div>
            </nav>

            <section className="hero" id="home">
                <h1>Discover Amazing Events Near You</h1>
                <p>Find and explore exciting events in your city.</p>

                <input
                    type="text"
                    placeholder="Search events..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <button onClick={() =>
                    document.getElementById('events')
                        ?.scrollIntoView({ behavior: 'smooth' })
                }>
                    Explore Events
                </button>
            </section>

            <section className="events" id="events">
                <h2>Upcoming Events</h2>

                <div className="event-list">
                    {filteredEvents.map(event => (
                        <div className="event-card" key={event.id}>
                            <h3>{event.title}</h3>
                            <p>Category: {event.category}</p>
                            <p>Location: {event.location}</p>
                            <p>Date: {event.date}</p>
                            <button>View Details</button>
                        </div>
                    ))}
                </div>

                {filteredEvents.length === 0 && (
                    <p>No events found.</p>
                )}
            </section>

            <footer>
                <p>© 2027 EventSpot - Local Event Finder</p>
            </footer>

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
    color: white;
}

.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 40px;
    background: #15122f;
}

.navbar h2 {
    color: #a78bfa;
}

.navbar a {
    color: white;
    text-decoration: none;
    margin: 10px;
}

.hero {
    text-align: center;
    padding: 80px 20px;
    background: linear-gradient(120deg, #312e81, #6d28d9);
}

.hero h1 {
    font-size: 38px;
}

.hero input {
    padding: 12px;
    width: 250px;
    border-radius: 8px;
    border: none;
    margin: 10px;
}

button {
    padding: 12px 20px;
    background: #8b5cf6;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
}

.events {
    padding: 40px;
    text-align: center;
}

.event-list {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 20px;
}

.event-card {
    background: #1e1b4b;
    padding: 25px;
    border-radius: 12px;
    width: 220px;
    transition: transform 0.3s;
}

.event-card:hover {
    transform: translateY(-8px);
}

footer {
    text-align: center;
    padding: 20px;
    background: #15122f;
}

@media (max-width: 600px) {
    .navbar {
        flex-direction: column;
        gap: 15px;
    }

    .hero h1 {
        font-size: 26px;
    }

    .events {
        padding: 20px;
    }
}
```

## Output

### Browser Output

```text
             EventSpot

Home   Explore Events   Categories   Login

     Discover Amazing Events Near You

 Find and explore exciting events in your city.

         [Search events...]

          [Explore Events]

             Upcoming Events

 ---------------------------------
 | Music Festival                |
 | Category: Music               |
 | Location: Chennai             |
 | Date: 15 January 2027         |
 | [View Details]                |
 ---------------------------------

 ---------------------------------
 | Technology Workshop           |
 | Category: Technology          |
 | Location: Coimbatore           |
 | Date: 20 January 2027         |
 | [View Details]                |
 ---------------------------------

 ---------------------------------
 | Sports Meet                   |
 | Category: Sports              |
 | Location: Madurai             |
 | Date: 25 January 2027         |
 | [View Details]                |
 ---------------------------------

       © 2027 EventSpot
```

Attach screenshots of the React application running in the browser.

## Result

Thus, the frontend of the EventSpot – Local Event Finder application was successfully developed using React.js. Reusable components, state management, event searching and responsive styling were implemented successfully.

## Working MERN Implementation

The complete React application files are in [React-Frontend](./React-Frontend/README.md), including the Vite config, TypeScript app source, forms, and API-backed event views.

## Date of Submission

16/12/2026
