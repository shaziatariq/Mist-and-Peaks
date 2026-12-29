
// =========================
// MOBILE NAVIGATION
// =========================

const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');

if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });
}


// =========================
// DESTINATION POPUP
// =========================

const popup = document.querySelector('.popup');

const seasons = {
    'Hunza': 'April to October',
    'Skardu': 'May to September',
    'Swat': 'April to October',
    'Naran': 'June to September',
    'Fairy Meadows': 'June to September',
    'Neelum': 'May to September'
};

if (popup) {
    document.querySelectorAll('.destinations .card').forEach(card => {
        card.addEventListener('click', () => {

            const name = card.querySelector('h3')?.textContent;
            const image = card.querySelector('img');
            const description = card.querySelector('p');

            if (!name || !image || !description) return;

            popup.querySelector('img').src = image.src;
            popup.querySelector('img').alt = name;
            popup.querySelector('h3').textContent = name;
            popup.querySelector('.popup-text').textContent = description.textContent;
            popup.querySelector('.popup-season').textContent =
                'Best time: ' + seasons[name];

            popup.showModal();
        });
    });

    document.querySelector('.popup-close')?.addEventListener('click', () => {
        popup.close();
    });
}


// =========================
// LIVE WEATHER
// =========================

const places = [
    ['Hunza', 36.32, 74.66],
    ['Skardu', 35.30, 75.62],
    ['Swat', 35.49, 72.58],
    ['Naran', 34.91, 73.65],
    ['Fairy Meadows', 35.39, 74.58],
    ['Neelum', 34.66, 73.95]
];

const weatherGrid = document.querySelector('.weather-grid');
const weatherBtn = document.querySelector('.weather-btn');

let weatherLoaded = false;

function weatherIcon(code, isDay) {
    if (code <= 1) return isDay ? '☀️' : '🌙';
    if (code <= 48) return '☁️';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return '❄️';
    return '🌧️';
}

async function loadWeather() {

    if (!weatherGrid) return;

    weatherGrid.textContent = 'Loading...';

    const lat = places.map(p => p[1]).join(',');
    const lon = places.map(p => p[2]).join(',');

    try {
        const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day`
        );

        if (!res.ok) throw new Error('Request failed');

        const data = await res.json();

        weatherGrid.innerHTML = data.map((item, i) => `
            <div class="weather-card">
                <span>${weatherIcon(item.current.weather_code, item.current.is_day)}</span>
                <strong>${Math.round(item.current.temperature_2m)}°</strong>
                <p>${places[i][0]}</p>
            </div>
        `).join('');

        weatherLoaded = true;

    } catch (error) {
        weatherGrid.textContent = 'Weather is not available right now.';
    }
}

if (weatherBtn && weatherGrid) {

    weatherBtn.addEventListener('click', () => {

        weatherGrid.hidden = !weatherGrid.hidden;

        const open = !weatherGrid.hidden;

        weatherBtn.setAttribute('aria-expanded', open);
        weatherBtn.textContent = open
            ? 'Hide Weather'
            : '🌤️ View Live Weather';

        if (open && !weatherLoaded) {
            loadWeather();
        }
    });
}

// =========================
// DARK / LIGHT MODE
// =========================

const themeBtns = document.querySelectorAll('.theme-btn');

function setTheme(isDark) {

    document.body.classList.toggle('dark', isDark);

    themeBtns.forEach(btn => {
        btn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
    });

    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Apply saved theme on every page
const savedTheme = localStorage.getItem('theme');

setTheme(savedTheme === 'dark');

// Toggle theme
themeBtns.forEach(btn => {

    btn.addEventListener('click', () => {

        const isDark = !document.body.classList.contains('dark');

        setTheme(isDark);

    });

});

// =========================
// DESTINATIONS SEARCH & WISHLIST
// =========================

const exploreGrid = document.querySelector('.explore-grid');

if (exploreGrid) {

    const trips = [
        ['Hunza', 'assets/images/hunza-destinations.webp', 5],
        ['Skardu', 'assets/images/skardu-destinations.webp', 6],
        ['Swat', 'assets/images/swat-destinations.webp', 4],
        ['Naran', 'assets/images/saif-ul-mulook-destinations.webp', 3],
        ['Fairy Meadows', 'assets/images/fairy-meadows-destinations.webp', 4],
        ['Neelum', 'assets/images/neelum-valley-destinations.webp', 4]
    ];

    const search = document.querySelector('.search');
    const favBtn = document.querySelector('.fav-btn');

    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    let onlyFavs = false;

    function showTrips() {

        const text = search ? search.value.trim().toLowerCase() : '';

        const list = trips.filter(([name]) =>
            name.toLowerCase().includes(text) &&
            (!onlyFavs || wishlist.includes(name))
        );

        exploreGrid.innerHTML = list.map(([name, img, days]) => `
            <article class="card">

                <button class="heart ${wishlist.includes(name) ? 'active' : ''}"
                    data-name="${name}"
                    aria-label="Save ${name}">
                    ${wishlist.includes(name) ? '♥' : '♡'}
                </button>

                <img src="${img}" alt="${name}">

                <div class="card-body">
                    <h3>${name}</h3>
                    <p>${days} days · ${seasons[name]}</p>

                    <a class="view-link"
                       href="trip-details.html?place=${encodeURIComponent(name)}">
                       View Trip →
                    </a>
                </div>

            </article>
        `).join('');

        if (list.length === 0) {

            exploreGrid.innerHTML = `
                <p class="empty-message">
                    ${onlyFavs
                        ? 'Your wishlist is empty. Save your favourite destinations!'
                        : 'No destinations found. Try another search.'}
                </p>
            `;
        }

        if (favBtn) {
            favBtn.innerHTML = onlyFavs
                ? 'Show All Destinations'
                : `♡ My Wishlist (<span class="wishlist-count">${wishlist.length}</span>)`;
        }
    }

    exploreGrid.addEventListener('click', (e) => {

        const heart = e.target.closest('.heart');

        if (!heart) return;

        const name = heart.dataset.name;

        wishlist = wishlist.includes(name)
            ? wishlist.filter(item => item !== name)
            : [...wishlist, name];

        localStorage.setItem('wishlist', JSON.stringify(wishlist));

        showTrips();
    });

    if (search) {
        search.addEventListener('input', showTrips);
    }

    if (favBtn) {
        favBtn.addEventListener('click', () => {
            onlyFavs = !onlyFavs;
            showTrips();
        });
    }

    showTrips();
}


// =========================
// TRIP DETAILS PAGE
// =========================

const tripTitle = document.querySelector('#trip-title');

if (tripTitle) {

    const tripData = {

        'Hunza': {
            intro: 'Discover breathtaking mountains, peaceful lakes and beautiful valleys.',
            description: 'Hunza Valley is famous for its stunning mountain views, turquoise lakes, historic forts and welcoming local culture.',
            image: 'assets/images/hunza-destinations.webp',
            gallery: [
                'assets/images/hunza-1-gallery.webp',
                'assets/images/hunza-2-gallery.webp',
                'assets/images/hunza-3-gallery.webp'
            ],
            itinerary: [
                ['Day 1', 'Arrive in Hunza and explore the beautiful Karimabad market.'],
                ['Day 2', 'Visit Attabad Lake and enjoy the peaceful mountain views.'],
                ['Day 3', 'Explore Passu Cones and nearby villages.'],
                ['Day 4', 'Visit Baltit Fort and discover Hunza culture.'],
                ['Day 5', 'Enjoy the scenic views and depart from Hunza.']
            ]
        },

        'Skardu': {
            intro: 'Experience the beauty of majestic mountains, lakes and peaceful valleys.',
            description: 'Skardu is known for its beautiful landscapes, crystal-clear lakes, mountain views and historical attractions.',
            image: 'assets/images/skardu-destinations.webp',
            gallery: [
                'assets/images/skardu-1-gallery.webp',
                'assets/images/skardu-2-gallery.webp',
                'assets/images/skardu-3-gallery.webp'
            ],
            itinerary: [
                ['Day 1', 'Arrive in Skardu and explore the local bazaar.'],
                ['Day 2', 'Visit Shangrila Resort and Upper Kachura Lake.'],
                ['Day 3', 'Explore Shigar Valley and Shigar Fort.'],
                ['Day 4', 'Visit Kharpocho Fort and enjoy the valley views.'],
                ['Day 5', 'Enjoy the beautiful surroundings and depart.']
            ]
        },

        'Swat': {
            intro: 'Explore green valleys, flowing rivers and beautiful mountain scenery.',
            description: 'Swat Valley offers lush green landscapes, peaceful rivers, alpine lakes and a refreshing atmosphere.',
            image: 'assets/images/swat-destinations.webp',
            gallery: [
                'assets/images/swat-1-gallery.webp',
                'assets/images/swat-2-gallery.webp',
                'assets/images/swat-3-gallery.webp'
            ],
            itinerary: [
                ['Day 1', 'Arrive in Swat and explore Mingora.'],
                ['Day 2', 'Visit Malam Jabba and enjoy the mountain scenery.'],
                ['Day 3', 'Explore Kalam Valley and its beautiful surroundings.'],
                ['Day 4', 'Visit Mahodand Lake and enjoy the natural beauty.'],
                ['Day 5', 'Return with beautiful memories of Swat.']
            ]
        },

        'Naran': {
            intro: 'Discover stunning lakes, green meadows and snow-covered mountains.',
            description: 'Naran is a beautiful mountain destination famous for its scenic valleys, rivers, forests and breathtaking alpine lakes.',
            image: 'assets/images/saif-ul-mulook-destinations.webp',
            gallery: [
                'assets/images/naran-1-gallery.webp',
                'assets/images/naran-2-gallery.webp',
                'assets/images/naran-3-gallery.webp'
            ],
            itinerary: [
                ['Day 1', 'Arrive in Naran and explore the local market.'],
                ['Day 2', 'Visit the beautiful Lake Saif ul Malook.'],
                ['Day 3', 'Explore the scenic surroundings of Lulusar Lake.'],
                ['Day 4', 'Enjoy the mountain views and nearby valleys.'],
                ['Day 5', 'Depart from Naran.']
            ]
        },

        'Fairy Meadows': {
            intro: 'Experience peaceful meadows beneath the mighty Nanga Parbat.',
            description: 'Fairy Meadows is a breathtaking destination surrounded by green grasslands, pine forests and spectacular mountain views.',
            image: 'assets/images/fairy-meadows-destinations.webp',
            gallery: [
                'assets/images/fairy-meadows-1-gallery.webp',
                'assets/images/fairy-meadows-2-gallery.webp',
                'assets/images/fairy-meadows-3-gallery.webp'
            ],
            itinerary: [
                ['Day 1', 'Travel towards Raikot Bridge and reach the starting point.'],
                ['Day 2', 'Enjoy the scenic journey to Fairy Meadows.'],
                ['Day 3', 'Explore the meadows and enjoy views of Nanga Parbat.'],
                ['Day 4', 'Enjoy the peaceful surroundings and return journey.']
            ]
        },

        'Neelum': {
            intro: 'Discover peaceful rivers, lush forests and beautiful mountain villages.',
            description: 'Neelum Valley is known for its green landscapes, flowing rivers, charming villages and breathtaking natural scenery.',
            image: 'assets/images/neelum-valley-destinations.webp',
            gallery: [
                'assets/images/neelum-1-gallery.webp',
                'assets/images/neelum-2-gallery.webp',
                'assets/images/neelum-3-gallery.webp'
            ],
            itinerary: [
                ['Day 1', 'Arrive in Muzaffarabad and explore the city.'],
                ['Day 2', 'Travel towards Keran and enjoy the riverside views.'],
                ['Day 3', 'Visit Sharda and explore the beautiful surroundings.'],
                ['Day 4', 'Explore nearby villages and enjoy the scenery.'],
                ['Day 5', 'Return from Neelum Valley.']
            ]
        }

    };

    const params = new URLSearchParams(window.location.search);
    const place = params.get('place') || 'Hunza';

    const trip = tripData[place] || tripData['Hunza'];
    const selectedPlace = tripData[place] ? place : 'Hunza';

    tripTitle.textContent = selectedPlace;

    document.querySelector('#trip-intro').textContent = trip.intro;

    document.querySelector('.trip-hero').style.backgroundImage =
        `linear-gradient(rgba(15, 46, 40, 0.55), rgba(15, 46, 40, 0.65)), url("${trip.image}")`;

    document.querySelector('#about-title').textContent =
        `Explore ${selectedPlace}`;

    document.querySelector('#trip-description').textContent =
        trip.description;

    const galleryGrid = document.querySelector('#gallery-grid');

    if (galleryGrid) {
        galleryGrid.innerHTML = trip.gallery.map((image, index) => `
            <img
                src="${image}"
                alt="${selectedPlace} scenic view ${index + 1}"
                loading="lazy"
            >
        `).join('');
    }

    const itineraryList = document.querySelector('#itinerary-list');

    if (itineraryList) {
        itineraryList.innerHTML = trip.itinerary.map(([day, detail]) => `
            <div class="itinerary-item">
                <h3>${day}</h3>
                <p>${detail}</p>
            </div>
        `).join('');
    }

    document.querySelectorAll('.trip-cta .btn, .trip-hero .btn')
        .forEach(button => {
            button.href = `plan-trip.html?place=${encodeURIComponent(selectedPlace)}`;
        });
}



// =========================
// PLAN YOUR TRIP FORM
// =========================

const plannerForm = document.querySelector('.planner-form');

if (plannerForm) {

    const destinationInput = document.getElementById('destination');
    const travelDateInput = document.getElementById('travel-date');
    const travelersInput = document.getElementById('travelers');
    const durationInput = document.getElementById('duration');

    const summary = document.getElementById('trip-summary');
    const continueBtn = document.getElementById('continue-to-cost');

    // Get destination from Trip Details page
    const params = new URLSearchParams(window.location.search);
    const selectedDestination = params.get('place');

    if (selectedDestination && destinationInput) {
        destinationInput.value = selectedDestination;
    }

    // Submit trip details
    plannerForm.addEventListener('submit', function (e) {

        e.preventDefault();

        const destination = destinationInput.value;
        const travelDate = travelDateInput.value;
        const travelers = Number(travelersInput.value);
        const duration = durationInput.value;

        if (!destination || !travelDate || travelers < 1 || !duration) {
            return;
        }

        // Save trip details
        const tripDetails = {
            destination: destination,
            travelDate: travelDate,
            travelers: travelers,
            duration: duration
        };

        sessionStorage.setItem(
            'tripDetails',
            JSON.stringify(tripDetails)
        );

        // Format travel date
        const formattedDate = new Date(travelDate + 'T00:00:00')
            .toLocaleDateString('en-PK', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });

        // Show trip summary
        summary.innerHTML = `
            <h3>Your Trip Summary</h3>

            <p><strong>Destination:</strong> ${destination}</p>

            <p><strong>Travel Date:</strong> ${formattedDate}</p>

            <p><strong>Travelers:</strong> ${travelers}</p>

            <p><strong>Duration:</strong> ${duration}</p>

            <p>Your trip details are ready! Now let's explore your travel costs.</p>
        `;

        summary.style.display = 'block';

        // Show next step button
        continueBtn.hidden = false;

        summary.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

    });

}



// BOOKING FORM

const bookingForm = document.querySelector('.booking-form');

if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = document.getElementById('booking-name').value.trim();
        const email = document.getElementById('booking-email').value.trim();
        const phone = document.getElementById('booking-phone').value.trim();
        const destination = document.getElementById('booking-destination').value;
        const message = document.getElementById('booking-message').value.trim();

        const successMessage = document.getElementById('booking-success');

        successMessage.innerHTML = `
            <strong>Thank you, ${name}!</strong><br>
            Your booking request for ${destination} has been received.<br>
            We will contact you at ${email} or ${phone}.
        `;

        successMessage.style.display = 'block';

        bookingForm.reset();

        successMessage.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    });
}


// =========================
// ABOUT PAGE ANIMATIONS
// =========================

const aboutSections = document.querySelectorAll(
    '.about-story, .about-mission, .why-choose'
);

if (aboutSections.length) {

    const aboutObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                aboutObserver.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    aboutSections.forEach(section => {
        section.classList.add('reveal');
        aboutObserver.observe(section);
    });
}


// =========================
// TRIP COST CALCULATOR
// =========================

const costPage = document.querySelector('.trip-cost-page');

if (costPage) {

    // Get saved trip details
    const tripDetails = JSON.parse(
        sessionStorage.getItem('tripDetails')
    );

    const tripInfo = document.getElementById('selected-trip-info');
    const hotelOption = document.getElementById('hotel-option');
    const transportOption = document.getElementById('transport-option');
    const foodOption = document.getElementById('food-option');
    const activitiesOption = document.getElementById('activities-option');

    const breakdown = document.getElementById('cost-breakdown');
    const totalCost = document.getElementById('total-cost');
    const bookingBtn = document.getElementById('continue-to-booking');

    // Check whether trip details exist
    if (!tripDetails) {

        tripInfo.innerHTML = `
            <p>Please plan your trip first to calculate your estimated costs.</p>
            <a href="plan-trip.html" class="btn">Plan Your Trip</a>
        `;

        bookingBtn.disabled = true;

    } else {

        // Display selected trip details
        const formattedDate = new Date(tripDetails.travelDate + 'T00:00:00')
            .toLocaleDateString('en-PK', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });

        tripInfo.innerHTML = `
            <h3>Your Selected Trip</h3>
            <p><strong>Destination:</strong> ${tripDetails.destination}</p>
            <p><strong>Travel Date:</strong> ${formattedDate}</p>
            <p><strong>Travelers:</strong> ${tripDetails.travelers}</p>
            <p><strong>Duration:</strong> ${tripDetails.duration}</p>
        `;

        // Calculate estimated costs
        function calculateTripCost() {

            const hotel = Number(hotelOption.value);
            const transport = Number(transportOption.value);
            const food = Number(foodOption.value);
            const activities = Number(activitiesOption.value);

            const travelers = Number(tripDetails.travelers);
            const days = parseInt(tripDetails.duration);
            const nights = Math.max(days - 1, 1);

            const hotelTotal = hotel * nights;
            const transportTotal = transport;
            const foodTotal = food * travelers * days;
            const activitiesTotal = activities * travelers;

            const total = hotelTotal + transportTotal + foodTotal + activitiesTotal;

            // Display cost breakdown
            breakdown.innerHTML = `
                Hotel: Rs. ${hotelTotal.toLocaleString('en-PK')}<br>
                Transport: Rs. ${transportTotal.toLocaleString('en-PK')}<br>
                Food: Rs. ${foodTotal.toLocaleString('en-PK')}<br>
                Activities: Rs. ${activitiesTotal.toLocaleString('en-PK')}
            `;

            totalCost.textContent = 'Rs. ' + total.toLocaleString('en-PK');

            return {
                hotel: hotelTotal,
                transport: transportTotal,
                food: foodTotal,
                activities: activitiesTotal,
                total: total
            };
        }

        // Update total when an option changes
        const costSelects = [
            hotelOption,
            transportOption,
            foodOption,
            activitiesOption
        ];

        costSelects.forEach(select => {
            select.addEventListener('change', calculateTripCost);
        });

        // Continue to booking
        bookingBtn.addEventListener('click', function () {

            const allSelected = costSelects.every(
                select => Number(select.value) > 0
            );

            if (!allSelected) {
                alert('Please select all four travel cost options first.');
                return;
            }

            const costs = calculateTripCost();

            const costDetails = {
                hotel: costs.hotel,
                transport: costs.transport,
                food: costs.food,
                activities: costs.activities,
                total: costs.total
            };

            sessionStorage.setItem(
                'costDetails',
                JSON.stringify(costDetails)
            );

            window.location.href = 'booking.html';

        });

    }

}


// =========================
// FINAL BOOKING PAGE
// =========================

const finalBookingForm = document.querySelector('#final-booking-form');

if (finalBookingForm) {

    const tripInfo = document.getElementById('booking-trip-info');
    const bookingTotal = document.getElementById('booking-total');
    const successMessage = document.getElementById('booking-success');

    // Clear saved trip details
const clearTripBtn = document.getElementById('clear-trip');

if (clearTripBtn) {
    clearTripBtn.addEventListener('click', function () {

        sessionStorage.removeItem('tripDetails');
        sessionStorage.removeItem('costDetails');

        location.reload();

    });
}

    // Get saved trip and cost details
    const tripDetails = JSON.parse(
        sessionStorage.getItem('tripDetails')
    );

    const costDetails = JSON.parse(
        sessionStorage.getItem('costDetails')
    );

    // Check saved details
    if (!tripDetails || !costDetails) {

        tripInfo.innerHTML = `
            <p>Your trip details are not available.</p>
            <a href="plan-trip.html" class="btn">Plan Your Trip</a>
        `;

        bookingTotal.textContent = 'Rs. 0';

        finalBookingForm.querySelector('button[type="submit"]').disabled = true;

    } else {

        // Format travel date
        const formattedDate = new Date(tripDetails.travelDate + 'T00:00:00')
            .toLocaleDateString('en-PK', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });

        // Display trip summary
        tripInfo.innerHTML = `
            <p><strong>Destination:</strong> ${tripDetails.destination}</p>
            <p><strong>Travel Date:</strong> ${formattedDate}</p>
            <p><strong>Travelers:</strong> ${tripDetails.travelers}</p>
            <p><strong>Duration:</strong> ${tripDetails.duration}</p>

            <hr>

            <p><strong>Accommodation:</strong> Rs. ${costDetails.hotel.toLocaleString('en-PK')}</p>
            <p><strong>Transportation:</strong> Rs. ${costDetails.transport.toLocaleString('en-PK')}</p>
            <p><strong>Food:</strong> Rs. ${costDetails.food.toLocaleString('en-PK')}</p>
            <p><strong>Activities:</strong> Rs. ${costDetails.activities.toLocaleString('en-PK')}</p>
        `;

        // Display total cost
        bookingTotal.textContent =
            'Rs. ' + costDetails.total.toLocaleString('en-PK');

        // Submit booking form
        finalBookingForm.addEventListener('submit', function (e) {

            e.preventDefault();

            const name = document.getElementById('booking-name').value.trim();
            const email = document.getElementById('booking-email').value.trim();
            const phone = document.getElementById('booking-phone').value.trim();

           successMessage.innerHTML = `
    <strong>Thank you, ${name}!</strong><br>
    Your booking request has been prepared successfully.<br>
    Destination: ${tripDetails.destination}<br>
    Estimated Total: Rs. ${costDetails.total.toLocaleString('en-PK')}<br>
    We appreciate your interest in Mist & Peaks!

    <br><br>

    <a href="index.html" class="btn">
        Back to Home →
    </a>
`;

            successMessage.style.display = 'block';

            successMessage.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

            finalBookingForm.reset();

        });

    }

}

// =========================
// CONTACT FORM
// =========================

const contactForm = document.getElementById('contact-form');

if (contactForm) {

    const contactSuccess = document.getElementById('contact-success');

    contactForm.addEventListener('submit', function (e) {

        e.preventDefault();

        const name = document.getElementById('contact-name').value.trim();

        contactSuccess.textContent =
            `Thank you, ${name}! Your message has been sent successfully.`;

        contactSuccess.style.display = 'block';

        contactForm.reset();

        contactSuccess.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

    });

}