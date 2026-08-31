// Main Application Logic

const app = document.getElementById('main-content');
let currentContext = {};
let userLocation = null;
let currentLanguageFilter = 'All';
let staffTab = 'queue';

// Simple Router
const routes = {
    'home': renderMovies,
    'movies': renderMovies,
    'booking': renderBooking,
    'bookings': renderMyBookings,
    'staff': renderStaffPortal
};

function navigate(route, context = {}) {
    currentContext = context;
    app.innerHTML = '';
    
    if (routes[route]) {
        routes[route]();
    }
}

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div style="font-size: 1.5rem">${type === 'success' ? '✅' : '❌'}</div>
        <div>${message}</div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- Location Features --- //
function calculateDistance(lat1, lon1, lat2, lon2) {
    if ((lat1 == lat2) && (lon1 == lon2)) return 0;
    const radlat1 = Math.PI * lat1/180;
    const radlat2 = Math.PI * lat2/180;
    const theta = lon1-lon2;
    const radtheta = Math.PI * theta/180;
    let dist = Math.sin(radlat1) * Math.sin(radlat2) + Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
    if (dist > 1) dist = 1;
    dist = Math.acos(dist);
    dist = dist * 180/Math.PI;
    dist = dist * 60 * 1.1515; // miles
    return dist; 
}

function detectLocation() {
    const locBtn = document.getElementById('current-location');
    locBtn.innerText = "Detecting...";
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    lat: position.coords.latitude,
                    lon: position.coords.longitude
                };
                
                const theaters = DB.getTheaters();
                theaters.forEach(t => {
                    t.lat = userLocation.lat + (Math.random() - 0.5) * 0.2;
                    t.lon = userLocation.lon + (Math.random() - 0.5) * 0.2;
                });
                localStorage.setItem('cinewave_theaters', JSON.stringify(theaters));

                locBtn.innerText = "Current Location";
                showToast("Location detected successfully!");
                if (currentContext.movieId) {
                    renderBooking();
                }
            },
            (error) => {
                locBtn.innerText = "Unknown";
                showToast("Could not detect location.", "error");
            }
        );
    } else {
        showToast("Geolocation is not supported by this browser.", "error");
    }
}

// --- Views --- //

function renderMovies() {
    const allMovies = DB.getMovies();
    const languages = ['All', ...new Set(allMovies.map(m => m.language).filter(Boolean))];
    
    const movies = currentLanguageFilter === 'All' 
        ? allMovies 
        : allMovies.filter(m => m.language === currentLanguageFilter);

    const getRating = () => (Math.random() * 2 + 7).toFixed(1);
    const getVotes = () => Math.floor(Math.random() * 90 + 10) + 'K';

    app.innerHTML = `
        <div class="promo-carousel">
            <img src="https://images.unsplash.com/photo-1543599538-a6c4f6cc5c05?auto=format&fit=crop&q=80&w=1600&h=300" alt="Promo 1">
        </div>

        <div class="container">
            <div class="flex justify-between align-center mb-1">
                <h2>Recommended Movies</h2>
                <select style="padding:0.4rem; border-color:var(--border-color); border-radius:4px; color:var(--text-main);" onchange="currentLanguageFilter = this.value; renderMovies();">
                    ${languages.map(l => `<option value="${l}" ${currentLanguageFilter === l ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
            </div>

            <div class="movie-grid">
                ${movies.map(m => `
                    <div class="movie-card" onclick="navigate('booking', { movieId: '${m.id}' })">
                        <div class="movie-card-img-wrapper">
                            <img src="${m.image}" alt="${m.title}" class="movie-card-img">
                            <div class="rating-strip">
                                <span style="color:#f43f5e">★</span> ${getRating()}/10  ${getVotes()} Votes
                            </div>
                        </div>
                        <div class="movie-title">${m.title}</div>
                        <div class="movie-genre">${m.genre}</div>
                    </div>
                `).join('')}
            </div>

            <div class="stream-banner">
                Endless Entertainment Anytime. Anywhere!
            </div>

            <h2>The Best of Live Events</h2>
            <div class="events-grid">
                <div class="event-card" style="background: linear-gradient(135deg, #FF6B6B, #FF8E53);">Comedy Shows</div>
                <div class="event-card" style="background: linear-gradient(135deg, #4facfe, #00f2fe);">Amusement Parks</div>
                <div class="event-card" style="background: linear-gradient(135deg, #43e97b, #38f9d7);">Kids</div>
                <div class="event-card" style="background: linear-gradient(135deg, #fa709a, #fee140);">Music Shows</div>
                <div class="event-card" style="background: linear-gradient(135deg, #a18cd1, #fbc2eb);">Workshops & More</div>
            </div>
        </div>
    `;
}

function renderBooking() {
    const movie = DB.getMovie(currentContext.movieId);
    if (!movie) return navigate('movies');
    
    const shows = DB.getShowsByMovie(movie.id);
    
    let theatersMap = {};
    shows.forEach(s => {
        if(!theatersMap[s.theaterId]) {
            const t = DB.getTheater(s.theaterId);
            theatersMap[s.theaterId] = { ...t, shows: [] };
        }
        theatersMap[s.theaterId].shows.push(s);
    });

    let theaters = Object.values(theatersMap);

    if (userLocation) {
        theaters.forEach(t => {
            t.distance = calculateDistance(userLocation.lat, userLocation.lon, t.lat, t.lon);
        });
        theaters.sort((a, b) => a.distance - b.distance);
    }

    app.innerHTML = `
        <div class="container">
            <div class="surface-panel mb-2 flex gap-2">
                <img src="${movie.image}" alt="${movie.title}" style="width: 150px; border-radius: 8px;">
                <div>
                    <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">${movie.title}</h2>
                    <p style="margin-bottom:1rem;">
                        <span class="badge badge-language">${movie.language || 'English'}</span>
                        <span class="badge badge-language">${movie.rating}</span>
                    </p>
                    <p class="movie-genre">${movie.genre} | ${movie.duration}</p>
                </div>
            </div>

            <div class="flex justify-between align-center mb-1">
                <h2>Select Theater & Showtime</h2>
                ${!userLocation ? `<button class="btn btn-outline" style="font-size: 0.8rem;" onclick="detectLocation()">Detect Location for Nearby Theaters</button>` : `<span class="badge badge-confirmed">Sorted by nearest</span>`}
            </div>

            <div class="flex-col gap-1 mb-2">
                ${theaters.map(t => `
                    <div class="surface-panel flex align-center">
                        <div style="flex:1;">
                            <div style="font-size: 1.1rem; font-weight: 600; color: #333;">
                                ${t.name}
                            </div>
                            ${t.distance !== undefined ? `<div style="font-size: 0.85rem; color: var(--text-light); margin-top:0.2rem;">📍 ${t.distance.toFixed(1)} miles away</div>` : ''}
                        </div>
                        <div style="flex:2; display:flex; gap:0.5rem; flex-wrap:wrap;">
                            ${t.shows.map(s => `
                                <button class="showtime-btn" onclick="selectShow('${s.id}')" id="show-btn-${s.id}">
                                    ${s.time} <br> 
                                    <small style="font-size:0.7rem; display:block; margin-top:0.2rem;">${s.showType}</small>
                                    <small style="font-size:0.7rem">$${s.price}</small>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>

            <div id="seat-selection-container" style="display:none;"></div>
        </div>
    `;
}

function selectShow(showId) {
    document.querySelectorAll('[id^="show-btn-"]').forEach(b => {
        b.classList.remove('selected');
    });
    const btn = document.getElementById(`show-btn-${showId}`);
    btn.classList.add('selected');

    currentContext.showId = showId;
    currentContext.selectedSeats = [];
    renderSeats();
}

function renderSeats() {
    const show = DB.getShow(currentContext.showId);
    const occupiedSeats = DB.getSeatsForShow(show.id);
    const container = document.getElementById('seat-selection-container');
    
    let seatsHTML = '';
    const rows = ['A', 'B', 'C', 'D', 'E'];
    const cols = 8;

    rows.forEach(r => {
        seatsHTML += `<div class="seat-row">`;
        for(let i = 1; i <= cols; i++) {
            const seatId = `${r}${i}`;
            const isOccupied = occupiedSeats.includes(seatId);
            seatsHTML += `
                <div class="seat ${isOccupied ? 'occupied' : ''}" 
                     id="seat-${seatId}" 
                     ${!isOccupied ? `onclick="toggleSeat('${seatId}')"` : ''}>
                    ${seatId}
                </div>
            `;
        }
        seatsHTML += `</div>`;
    });

    container.innerHTML = `
        <div class="surface-panel text-center mt-2">
            <h3 style="margin-bottom: 2rem;">Select Seats</h3>
            <div class="seat-map">
                <div class="screen">All eyes this way please!</div>
                ${seatsHTML}
            </div>
            
            <div class="flex justify-between align-center mt-2" style="border-top: 1px solid var(--border-color); padding-top: 1rem;">
                <div style="text-align: left;">
                    <div style="color:var(--text-muted);">Selected: <span id="selected-count">0</span> seats</div>
                    <div style="font-size: 1.5rem; font-weight: bold;">Total: $<span id="total-price">0</span></div>
                </div>
                <button class="btn btn-primary" id="confirm-booking-btn" disabled onclick="confirmBooking()">
                    Pay $<span id="btn-total-price">0</span>
                </button>
            </div>
        </div>
    `;
    container.style.display = 'block';
    container.scrollIntoView({ behavior: 'smooth' });
}

function toggleSeat(seatId) {
    const el = document.getElementById(`seat-${seatId}`);
    if(el.classList.contains('occupied')) return;
    
    const isSelected = el.classList.toggle('selected');
    if(isSelected) {
        currentContext.selectedSeats.push(seatId);
    } else {
        currentContext.selectedSeats = currentContext.selectedSeats.filter(s => s !== seatId);
    }
    updateBookingSummary();
}

function updateBookingSummary() {
    const show = DB.getShow(currentContext.showId);
    const count = currentContext.selectedSeats.length;
    const total = count * show.price;
    document.getElementById('selected-count').innerText = count;
    document.getElementById('total-price').innerText = total;
    document.getElementById('btn-total-price').innerText = total;
    document.getElementById('confirm-booking-btn').disabled = count === 0;
}

function confirmBooking() {
    const show = DB.getShow(currentContext.showId);
    const movie = DB.getMovie(show.movieId);
    const theater = DB.getTheater(show.theaterId);
    
    const booking = DB.addBooking({
        showId: show.id,
        showType: show.showType,
        movieTitle: movie.title,
        theaterName: theater.name,
        showDateTime: `${show.date} ${show.time}`,
        seats: currentContext.selectedSeats,
        total: currentContext.selectedSeats.length * show.price,
        customerName: 'Guest User'
    });

    showToast(`Booking ${booking.id} confirmed!`);
    navigate('bookings');
}

function renderMyBookings() {
    const bookings = DB.getBookings();
    
    app.innerHTML = `
        <div class="container">
            <h2>My Bookings</h2>
            ${bookings.length === 0 ? `
                <div class="surface-panel text-center" style="padding: 3rem;">
                    <p style="color:var(--text-muted); margin-bottom:1rem;">You have no bookings yet.</p>
                    <button class="btn btn-primary" onclick="navigate('movies')">Browse Movies</button>
                </div>
            ` : `
                <div class="surface-panel" style="overflow-x:auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Movie</th>
                                <th>Theater</th>
                                <th>Date/Time</th>
                                <th>Format</th>
                                <th>Seats</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bookings.reverse().map(b => `
                                <tr>
                                    <td>${b.id}</td>
                                    <td><strong>${b.movieTitle}</strong></td>
                                    <td>${b.theaterName}</td>
                                    <td>${b.showDateTime}</td>
                                    <td>${b.showType}</td>
                                    <td>${b.seats.join(', ')}</td>
                                    <td><span class="badge badge-${b.status.toLowerCase()}">${b.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        </div>
    `;
}

function renderStaffPortal() {
    const bookings = DB.getBookings();
    
    // US-010: Routing Requests by Show Type
    const pendingRegular = bookings.filter(b => b.status === 'Pending' && !b.showType.includes('VIP'));
    const pendingPriority = bookings.filter(b => b.status === 'Pending' && b.showType.includes('VIP'));
    const completed = bookings.filter(b => b.status !== 'Pending');
    
    const now = new Date();

    app.innerHTML = `
        <div class="container">
            <div class="flex justify-between align-center mb-1">
                <h2>Staff Portal (Admin)</h2>
                <div>
                    <button class="btn ${staffTab === 'queue' ? 'btn-primary' : 'btn-outline'}" onclick="staffTab='queue'; renderStaffPortal()">Requests Queue</button>
                    <button class="btn ${staffTab === 'data' ? 'btn-primary' : 'btn-outline'}" onclick="staffTab='data'; renderStaffPortal()">Data Management</button>
                </div>
            </div>
            
            ${staffTab === 'queue' ? `
            <div class="surface-panel">
                <h3 style="margin-bottom:1rem; color:#d97706;">🔥 Priority Queue (VIP / IMAX) - ${pendingPriority.length}</h3>
                <div style="overflow-x:auto; margin-bottom: 2rem;">
                    <table>
                        <thead>
                            <tr>
                                <th>ID / SLA Status</th>
                                <th>Customer</th>
                                <th>Movie</th>
                                <th>Format</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${pendingPriority.length === 0 ? '<tr><td colspan="5">No priority requests</td></tr>' : ''}
                            ${pendingPriority.map(b => getSlaRowHTML(b, now)).join('')}
                        </tbody>
                    </table>
                </div>

                <h3 style="margin-bottom:1rem; color:#4a90e2;">Standard Queue - ${pendingRegular.length}</h3>
                <div style="overflow-x:auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>ID / SLA Status</th>
                                <th>Customer</th>
                                <th>Movie</th>
                                <th>Format</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${pendingRegular.length === 0 ? '<tr><td colspan="5">No standard requests</td></tr>' : ''}
                            ${pendingRegular.map(b => getSlaRowHTML(b, now)).join('')}
                        </tbody>
                    </table>
                </div>
                
                <h3 style="margin-top:2rem; margin-bottom:1rem; color:var(--text-muted);">Processed Bookings</h3>
                <div style="overflow-x:auto;">
                    <table>
                        <tbody>
                            ${completed.slice(0, 5).map(b => `
                                <tr>
                                    <td>${b.id}</td>
                                    <td>${b.customerName}</td>
                                    <td>${b.movieTitle}</td>
                                    <td><span class="badge badge-${b.status.toLowerCase()}">${b.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            ` : `
            <div class="surface-panel" style="max-width: 600px;">
                <h3 style="margin-bottom:1rem;">Add New Movie Data</h3>
                <div style="display:flex; flex-direction:column; gap:1rem;">
                    <input type="text" id="new-movie-title" placeholder="Movie Title" style="padding:0.5rem;">
                    <input type="text" id="new-movie-lang" placeholder="Language (e.g., English)" style="padding:0.5rem;">
                    <input type="text" id="new-movie-img" placeholder="Poster Image URL" style="padding:0.5rem;">
                    <button class="btn btn-primary" onclick="addCustomMovie()">Add Movie to Database</button>
                </div>
            </div>
            `}
        </div>
    `;
}

function getSlaRowHTML(b, now) {
    const deadline = new Date(b.slaDeadline);
    const diffMins = Math.round((deadline - now) / 60000);
    
    let slaBadge = '';
    if (diffMins < 0) {
        slaBadge = `<span class="badge badge-cancelled">SLA Breached (${Math.abs(diffMins)}m ago)</span>`;
    } else if (diffMins < 5) {
        slaBadge = `<span class="badge badge-pending" style="background:#fef08a; color:#854d0e">Due in ${diffMins}m!</span>`;
    } else {
        slaBadge = `<span class="badge badge-confirmed">Due in ${diffMins}m</span>`;
    }

    return `
        <tr>
            <td>
                <strong>${b.id}</strong><br>
                <div style="margin-top:0.3rem;">${slaBadge}</div>
            </td>
            <td>${b.customerName}</td>
            <td>${b.movieTitle}</td>
            <td><span class="badge badge-language">${b.showType}</span></td>
            <td>
                <button class="btn btn-success" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" onclick="processBooking('${b.id}', 'Confirmed')">Approve</button>
                <button class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" onclick="processBooking('${b.id}', 'Cancelled')">Cancel</button>
            </td>
        </tr>
    `;
}

function addCustomMovie() {
    const title = document.getElementById('new-movie-title').value;
    const lang = document.getElementById('new-movie-lang').value;
    const img = document.getElementById('new-movie-img').value;
    if(title) {
        DB.addMovie({
            id: 'm' + Date.now(),
            title: title,
            genre: 'Action',
            duration: '120 min',
            rating: 'PG',
            language: lang,
            image: img || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=800'
        });
        showToast("Movie added successfully");
        document.getElementById('new-movie-title').value = '';
        document.getElementById('new-movie-lang').value = '';
        document.getElementById('new-movie-img').value = '';
    }
}

function processBooking(id, status) {
    DB.updateBookingStatus(id, status);
    showToast(`Booking ${id} marked as ${status}`);
    renderStaffPortal(); // Refresh
}

// Event Listeners for Nav
document.getElementById('nav-home').addEventListener('click', (e) => { e.preventDefault(); navigate('home'); });
document.getElementById('nav-movies').addEventListener('click', (e) => { e.preventDefault(); navigate('movies'); });
document.getElementById('nav-bookings').addEventListener('click', (e) => { e.preventDefault(); navigate('bookings'); });
document.getElementById('nav-staff').addEventListener('click', (e) => { e.preventDefault(); navigate('staff'); });

// Initial Load
navigate('home');
