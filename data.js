// Clear old data for the new schema
if (!localStorage.getItem('cinewave_schema_v6')) {
    localStorage.removeItem('cinewave_movies');
    localStorage.removeItem('cinewave_shows');
    localStorage.removeItem('cinewave_bookings');
    localStorage.setItem('cinewave_schema_v6', 'true');
}

const INIT_MOVIES = [
    {
        id: 'm1',
        title: 'Interstellar',
        genre: 'Sci-Fi / Adventure',
        duration: '169 min',
        rating: 'PG-13',
        language: 'English',
        image: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg'
    },
    {
        id: 'm2',
        title: 'Kalki 2898 AD',
        genre: 'Sci-Fi / Action',
        duration: '181 min',
        rating: 'PG-13',
        language: 'Telugu',
        image: 'https://placehold.co/500x750/5046e6/FFFFFF/png?text=Kalki+2898+AD&font=Roboto'
    },
    {
        id: 'm3',
        title: 'Jawan',
        genre: 'Action / Thriller',
        duration: '169 min',
        rating: 'PG-13',
        language: 'Hindi',
        image: 'https://placehold.co/500x750/e11d48/FFFFFF/png?text=Jawan&font=Roboto'
    },
    {
        id: 'm4',
        title: 'Leo',
        genre: 'Action / Crime',
        duration: '164 min',
        rating: 'R',
        language: 'Tamil',
        image: 'https://placehold.co/500x750/b91c1c/FFFFFF/png?text=Leo&font=Roboto'
    },
    {
        id: 'm5',
        title: 'The Boy and the Heron',
        genre: 'Animation / Fantasy',
        duration: '124 min',
        rating: 'PG-13',
        language: 'Japanese',
        image: 'https://placehold.co/500x750/0ea5e9/FFFFFF/png?text=The+Boy+and\nthe+Heron&font=Roboto'
    },
    {
        id: 'm6',
        title: 'Parasite',
        genre: 'Thriller / Drama',
        duration: '132 min',
        rating: 'R',
        language: 'Korean',
        image: 'https://placehold.co/500x750/16a34a/FFFFFF/png?text=Parasite&font=Roboto'
    }
];

const INIT_THEATERS = [
    { id: 't1', name: 'CineWave Downtown (NY)', lat: 40.7128, lon: -74.0060, city: 'New York' },
    { id: 't2', name: 'CineWave Brooklyn (NY)', lat: 40.6782, lon: -73.9442, city: 'New York' },
    { id: 't3', name: 'CineWave Hollywood (LA)', lat: 34.0928, lon: -118.3287, city: 'Los Angeles' },
    { id: 't4', name: 'CineWave Loop (CHI)', lat: 41.8781, lon: -87.6298, city: 'Chicago' },
    { id: 't5', name: 'CineWave Central (Local)', lat: 0, lon: 0, city: 'Local' } // Fallback
];

const INIT_SHOWS = [
    { id: 's1', movieId: 'm1', theaterId: 't1', date: '2026-09-01', time: '18:00', price: 15, showType: 'Standard' },
    { id: 's2', movieId: 'm1', theaterId: 't2', date: '2026-09-01', time: '21:00', price: 25, showType: 'IMAX VIP' },
    { id: 's3', movieId: 'm2', theaterId: 't1', date: '2026-09-01', time: '19:30', price: 12, showType: 'Standard' },
    { id: 's4', movieId: 'm3', theaterId: 't3', date: '2026-09-02', time: '20:00', price: 28, showType: 'IMAX VIP' },
    { id: 's5', movieId: 'm4', theaterId: 't4', date: '2026-09-02', time: '17:45', price: 14, showType: 'Standard' },
    { id: 's6', movieId: 'm1', theaterId: 't3', date: '2026-09-01', time: '19:00', price: 22, showType: 'VIP' }
];

// Initialize DB if empty
if (!localStorage.getItem('cinewave_movies')) {
    localStorage.setItem('cinewave_movies', JSON.stringify(INIT_MOVIES));
}
if (!localStorage.getItem('cinewave_theaters')) {
    localStorage.setItem('cinewave_theaters', JSON.stringify(INIT_THEATERS));
}
if (!localStorage.getItem('cinewave_shows')) {
    localStorage.setItem('cinewave_shows', JSON.stringify(INIT_SHOWS));
}
if (!localStorage.getItem('cinewave_bookings')) {
    localStorage.setItem('cinewave_bookings', JSON.stringify([]));
}

// Data Access Layer
const DB = {
    getMovies: () => JSON.parse(localStorage.getItem('cinewave_movies')),
    getMovie: (id) => DB.getMovies().find(m => m.id === id),
    addMovie: (movie) => {
        const movies = DB.getMovies();
        movies.push(movie);
        localStorage.setItem('cinewave_movies', JSON.stringify(movies));
    },
    
    getTheaters: () => JSON.parse(localStorage.getItem('cinewave_theaters')),
    getTheater: (id) => DB.getTheaters().find(t => t.id === id),

    getShows: () => JSON.parse(localStorage.getItem('cinewave_shows')),
    getShowsByMovie: (movieId) => DB.getShows().filter(s => s.movieId === movieId),
    getShowsByMovieAndTheater: (movieId, theaterId) => DB.getShows().filter(s => s.movieId === movieId && s.theaterId === theaterId),
    getShow: (id) => DB.getShows().find(s => s.id === id),
    addShow: (show) => {
        const shows = DB.getShows();
        shows.push(show);
        localStorage.setItem('cinewave_shows', JSON.stringify(shows));
    },

    getBookings: () => JSON.parse(localStorage.getItem('cinewave_bookings')),
    addBooking: (booking) => {
        const bookings = DB.getBookings();
        booking.id = 'BKG-' + Math.random().toString(36).substr(2, 6).toUpperCase();
        booking.status = 'Pending';
        
        const now = new Date();
        booking.timestamp = now.toISOString();
        // US-009: Define Booking SLA (15 mins from now)
        const sla = new Date(now.getTime() + 15 * 60000);
        booking.slaDeadline = sla.toISOString();
        
        bookings.push(booking);
        localStorage.setItem('cinewave_bookings', JSON.stringify(bookings));
        return booking;
    },
    updateBookingStatus: (id, status) => {
        const bookings = DB.getBookings();
        const b = bookings.find(x => x.id === id);
        if (b) {
            b.status = status;
            localStorage.setItem('cinewave_bookings', JSON.stringify(bookings));
        }
    },
    getSeatsForShow: (showId) => {
        const bookings = DB.getBookings().filter(b => b.showId === showId && b.status !== 'Cancelled');
        let occupied = [];
        bookings.forEach(b => {
            occupied = occupied.concat(b.seats);
        });
        return occupied;
    }
};
