# CineWave - Movie Ticket Booking Management Application

CineWave is a modern, feature-rich web application built with Vanilla HTML, CSS, and JavaScript that replicates the premium, content-heavy experience of top-tier ticketing platforms like BookMyShow. 

## 🚀 Features

### Customer Features
- **Location-Based Sorting**: Automatically detects user location via browser Geolocation API and dynamically sorts nearby theaters using the Haversine formula.
- **Dynamic Booking Flow**: Seamless transition from selecting a movie -> choosing a theater/showtime -> interactive seat mapping -> confirming booking.
- **Interactive Seat Map**: Real-time seat selection with dynamic pricing calculation and occupancy blocking.
- **Multi-Language Support**: Browse and filter movies by language.
- **My Bookings Dashboard**: Track all your past and present ticket bookings along with their statuses (Pending, Confirmed, Cancelled).

### Admin / Staff Features
- **Intelligent Request Routing**: VIP and IMAX ticket requests automatically bypass the standard queue and are routed to a Priority Queue for expedited processing.
- **Strict SLA Enforcement**: Every new booking triggers a 15-minute Service Level Agreement (SLA). Pending requests feature real-time countdown badges that alert staff if an SLA is breached.
- **Data Management**: Staff can dynamically add new movies and shows directly from the admin panel to update the live catalog.
- **Ticket Approval Workflow**: One-click approval or cancellation of pending ticket requests.

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3 (Custom CSS Variables, Flexbox/Grid), Vanilla JavaScript (ES6+).
- **State Management**: Client-side `localStorage` for robust, schema-versioned mock data persistence (no backend required for demonstration).
- **Architecture**: Single Page Application (SPA) architecture utilizing custom JS routing.

## 💻 Running Locally

Since this project relies on Vanilla web technologies, running it is incredibly simple.

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/cinewave.git
   ```
2. Navigate to the project directory:
   ```bash
   cd cinewave
   ```
3. Start a local server. You can use Python's built-in HTTP server:
   ```bash
   python -m http.server 8000
   ```
4. Open your browser and navigate to `http://localhost:8000`.

## 📸 Design Aesthetics
The UI was meticulously designed to feature a bright, vibrant e-commerce layout featuring:
- A responsive Top Navigation Bar with a mock Search integration.
- Sub-category navigation (Movies, Events, Plays, Sports).
- A promotional carousel banner.
- Auto-generated movie placeholders via `placehold.co` to ensure a consistent, non-breaking visual experience without relying on external API keys.

---
*Built as a comprehensive demonstration of Vanilla JS capabilities, state management, and modern UI/UX design.*
