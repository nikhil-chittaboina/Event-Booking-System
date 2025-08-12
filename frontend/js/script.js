// The base URL for your Node.js backend API
const API_URL = 'http://localhost:3000/api';

let currentUserId = 'user1'; // Simulated user ID for a logged-in user
let currentOrganizerId = 'organizer1'; // Simulated organizer ID

// Global functions for rendering UI components
function createEventCard(event, isPublic) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300';
    const ticketsLeft = event.capacity - event.tickets_sold;
    card.innerHTML = `
        <img src="${event.image}" alt="${event.title}" class="w-full card-image">
        <div class="p-6">
            <h4 class="text-xl font-bold text-gray-800">${event.title}</h4>
            <p class="text-gray-500 text-sm mt-1">${event.date} at ${event.time}</p>
            <p class="text-lg font-semibold text-indigo-600 mt-2">${event.price > 0 ? '$' + event.price.toFixed(2) : 'Free'}</p>
            ${isPublic ? `<p class="text-sm text-gray-400 mt-1">Tickets left: ${ticketsLeft}</p>` : `<p class="text-sm text-gray-400 mt-1">Tickets sold: ${event.tickets_sold} / ${event.capacity}</p>`}
            <div class="mt-4 flex space-x-2">
                ${isPublic ? `<button onclick="openModal('${event.id}')" class="flex-1 py-2 px-4 bg-indigo-600 text-white rounded-full text-center font-semibold text-sm hover:bg-indigo-700 transition">Book Tickets</button>` :
                `<button onclick="deleteEvent('${event.id}')" class="flex-1 py-2 px-4 bg-red-500 text-white rounded-full text-center font-semibold text-sm hover:bg-red-600 transition">Delete Event</button>`}
            </div>
        </div>
    `;
    return card;
}

function createBookingCard(booking, event) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl shadow-md overflow-hidden';
    card.innerHTML = `
        <img src="${event.image}" alt="${event.title}" class="w-full card-image">
        <div class="p-6">
            <h4 class="text-xl font-bold text-gray-800">${event.title}</h4>
            <p class="text-gray-500 text-sm mt-1">${event.date} at ${event.time}</p>
            <p class="text-gray-500 text-sm mt-1"><strong>Venue:</strong> ${event.venue}</p>
            <div class="mt-4 border-t border-gray-200 pt-4">
                <p class="text-md font-semibold text-gray-700">Tickets: ${booking.quantity}</p>
                <p class="text-md font-semibold text-gray-700">Total: $${booking.total_amount.toFixed(2)}</p>
                <p class="text-sm text-gray-400 mt-2">Booking Ref: ${booking.booking_reference}</p>
            </div>
        </div>
    `;
    return card;
}

// Modal functions (global as they are used on multiple pages)
async function openModal(eventId) {
    try {
        const response = await fetch(`${API_URL}/events`);
        const events = await response.json();
        const event = events.find(e => e.id === eventId);
        if (!event) return;
        
        document.getElementById('modal-title').textContent = event.title;
        document.getElementById('modal-image').src = event.image;
        document.getElementById('modal-image').alt = event.title;
        document.getElementById('modal-description').textContent = event.description;
        document.getElementById('modal-date').textContent = event.date;
        document.getElementById('modal-time').textContent = event.time;
        document.getElementById('modal-venue').textContent = event.venue;
        document.getElementById('modal-price').textContent = event.price.toFixed(2);
        document.getElementById('modal-tickets-available').textContent = event.capacity - event.tickets_sold;
        document.getElementById('booking-event-id').value = eventId;
        document.getElementById('booking-quantity').max = event.capacity - event.tickets_sold;
        document.getElementById('booking-quantity').value = 1;

        document.getElementById('event-modal').classList.add('open');
    } catch (error) {
        console.error('Error fetching event details:', error);
    }
}

function closeModal() {
    document.getElementById('event-modal').classList.remove('open');
}

async function deleteEvent(eventId) {
    if (confirm('Are you sure you want to delete this event?')) {
        try {
            const response = await fetch(`${API_URL}/events/${eventId}`, {
                method: 'DELETE'
            });
            if (!response.ok) {
                throw new Error('Failed to delete event');
            }
            alert('Event deleted successfully!');
            window.location.reload(); // Reload the page to reflect the change
        } catch (error) {
            console.error('Error deleting event:', error);
            alert('Failed to delete event.');
        }
    }
}

// Logic specific to each page
window.addEventListener('DOMContentLoaded', async () => {
    const pageId = document.body.id;

    if (pageId === 'events-list-page') {
        const eventsContainer = document.getElementById('events-container');
        const noEventsMessage = document.getElementById('no-events-message');
        const modal = document.getElementById('event-modal');
        const closeModalButton = document.getElementById('close-modal-button');
        const bookingForm = document.getElementById('booking-form');

        // Render the list of events from the API
        try {
            const response = await fetch(`${API_URL}/events`);
            const events = await response.json();
            if (events.length === 0) {
                noEventsMessage.classList.remove('hidden');
            } else {
                noEventsMessage.classList.add('hidden');
                events.forEach(event => {
                    const card = createEventCard(event, true);
                    eventsContainer.appendChild(card);
                });
            }
        } catch (error) {
            console.error('Error fetching events:', error);
            noEventsMessage.textContent = 'Failed to load events. Please try again later.';
            noEventsMessage.classList.remove('hidden');
        }
        
        // Add event listeners for the modal on this page
        closeModalButton.addEventListener('click', closeModal);
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const eventId = document.getElementById('booking-event-id').value;
            const quantity = parseInt(document.getElementById('booking-quantity').value);

            try {
                const bookingResponse = await fetch(`${API_URL}/bookings`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: 'bkg' + Date.now(),
                        user_id: currentUserId,
                        event_id: eventId,
                        quantity: quantity,
                        total_amount: quantity * parseFloat(document.getElementById('modal-price').textContent),
                        booking_reference: 'REF-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                    })
                });
                const bookingResult = await bookingResponse.json();
                if (!bookingResponse.ok) {
                    throw new Error(bookingResult.error || 'Booking failed');
                }
                alert(`Booking successful! Your booking reference is ${bookingResult.bookingId}.`);
                closeModal();
                window.location.href = 'my-bookings.html';
            } catch (error) {
                console.error('Booking failed:', error);
                alert(error.message);
            }
        });

    } else if (pageId === 'create-event-page') {
        const createEventForm = document.getElementById('create-event-form');
        createEventForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(createEventForm);
            try {
                const response = await fetch(`${API_URL}/events`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: 'evt' + Date.now(),
                        organizer_id: currentOrganizerId,
                        title: formData.get('title'),
                        description: formData.get('description'),
                        date: formData.get('date'),
                        time: formData.get('time'),
                        venue: formData.get('venue'),
                        price: parseFloat(formData.get('price')),
                        capacity: parseInt(formData.get('capacity')),
                        image: 'https://placehold.co/600x400/1E40AF/FFFFFF?text=New+Event', // Placeholder
                    })
                });
                if (!response.ok) {
                    throw new Error('Failed to create event');
                }
                alert('Event created successfully!');
                window.location.href = 'my-events.html';
            } catch (error) {
                console.error('Error creating event:', error);
                alert('Failed to create event.');
            }
        });

    } else if (pageId === 'my-events-page') {
        const myEventsContainer = document.getElementById('my-events-container');
        const noMyEventsMessage = document.getElementById('no-my-events-message');

        try {
            const response = await fetch(`${API_URL}/events`);
            const allEvents = await response.json();
            const myEvents = allEvents.filter(e => e.organizer_id === currentOrganizerId);
            
            if (myEvents.length === 0) {
                noMyEventsMessage.classList.remove('hidden');
            } else {
                noMyEventsMessage.classList.add('hidden');
                myEvents.forEach(event => {
                    const card = createEventCard(event, false);
                    myEventsContainer.appendChild(card);
                });
            }
        } catch (error) {
            console.error('Error fetching my events:', error);
            noMyEventsMessage.textContent = 'Failed to load your events.';
            noMyEventsMessage.classList.remove('hidden');
        }
        
    } else if (pageId === 'my-bookings-page') {
        const myBookingsContainer = document.getElementById('my-bookings-container');
        const noMyBookingsMessage = document.getElementById('no-my-bookings-message');

        try {
            const bookingsResponse = await fetch(`${API_URL}/bookings/${currentUserId}`);
            const myBookings = await bookingsResponse.json();
            const eventsResponse = await fetch(`${API_URL}/events`);
            const events = await eventsResponse.json();

            if (myBookings.length === 0) {
                noMyBookingsMessage.classList.remove('hidden');
            } else {
                noMyBookingsMessage.classList.add('hidden');
                myBookings.forEach(booking => {
                    const event = events.find(e => e.id === booking.event_id);
                    if (event) {
                        const bookingCard = createBookingCard(booking, event);
                        myBookingsContainer.appendChild(bookingCard);
                    }
                });
            }
        } catch (error) {
            console.error('Error fetching my bookings:', error);
            noMyBookingsMessage.textContent = 'Failed to load your bookings.';
            noMyBookingsMessage.classList.remove('hidden');
        }
    }
});
