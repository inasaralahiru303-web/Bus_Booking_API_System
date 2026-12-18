
// GoBus Bus Booking System

const $ = id => document.getElementById(id);

// Sri Lankan City Coordinates

const cities = {

    Colombo: [6.9271, 79.8612],
    Panadura: [6.7132, 79.9042],
    Moratuwa: [6.7730, 79.8816],
    Galle: [6.0535, 80.2210],
    Kandy: [7.2906, 80.6337],
    Kurunegala: [7.4863, 80.3623],
    Matara: [5.9549, 80.5550],
    Negombo: [7.2083, 79.8358]

};


// Demo Bus Timetable

const DEMO_SERVICES = [

    {
        id: "GB101",
        operator: "Southern Express",
        type: "AC Express",
        depart: "06:30",
        arrive: "09:10",
        fare: 1500,
        seats: 40,
        booked: [2, 5, 8, 13, 17, 22, 28, 31]
    },

    {
        id: "GB102",
        operator: "Lanka Travels",
        type: "Luxury AC",
        depart: "08:00",
        arrive: "10:50",
        fare: 1850,
        seats: 36,
        booked: [1, 4, 7, 12, 19, 24, 30]
    },

    {
        id: "GB103",
        operator: "CityLink",
        type: "Semi-Luxury",
        depart: "10:15",
        arrive: "13:30",
        fare: 1100,
        seats: 40,
        booked: [3, 6, 9, 14, 20, 27, 35]
    },

    {
        id: "GB104",
        operator: "Island Express",
        type: "AC Express",
        depart: "14:00",
        arrive: "16:40",
        fare: 1600,
        seats: 40,
        booked: [2, 10, 11, 18, 23, 29, 34]
    }

];


let services = [];
let activeBus = null;
let selected = [];


// Date Setup

const dateInput = $("travelDate");

dateInput.min = new Date().toISOString().slice(0, 10);
dateInput.value = dateInput.min;


// Initialize Map
const map = L.map("map").setView([7.1, 80.1], 8);

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap"
    }
).addTo(map);

let routeLayer;
let markers = [];


// Search Bus
$("searchForm").addEventListener("submit", function (e) {

    e.preventDefault();

    searchBuses();

});

function searchBuses() {

    const from = $("from").value;
    const to = $("to").value;

    if (from === to) {

        alert("Please choose two different cities.");
        return;

    }

    services = DEMO_SERVICES.map(bus => ({
        ...bus,
        from: from,
        to: to
    }));

    $("resultsTitle").textContent =
        `${from} → ${to}`;

    $("resultCount").textContent =
        `${services.length} services · ${dateInput.value}`;

    renderBuses();

    $("resultsSection").scrollIntoView({
        behavior: "smooth"
    });

}


// Display Buses
function renderBuses() {

    $("busList").innerHTML = services.map(bus => `

        <article class="bus-card">

            <div>
                <h3>${bus.operator}</h3>
                <p>${bus.id} · ${bus.type}</p>
            </div>

            <div>
                <div class="time">${bus.depart}</div>
                <p>${bus.from} departure</p>
            </div>

            <div>
                <div class="time">${bus.arrive}</div>
                <p>${bus.to} arrival</p>
            </div>

            <div>
                <div class="fare">
                    LKR ${bus.fare.toLocaleString()}
                </div>
                <p>Per seat</p>
            </div>

            <button class="primary"
            onclick="selectBus('${bus.id}')">

                Choose Seats

            </button>

        </article>

    `).join("");

}


// Select Bus

function selectBus(id) {

    activeBus = services.find(bus => bus.id === id);

    selected = [];

    $("bookingEmpty").classList.add("hidden");
    $("bookingArea").classList.remove("hidden");
    $("confirmation").classList.add("hidden");
    $("selectedBusName").textContent =
        activeBus.operator + " · " + activeBus.type;

    $("selectedBusMeta").textContent =
        `${activeBus.from} → ${activeBus.to} | ${activeBus.depart} - ${activeBus.arrive} | ${dateInput.value}`;

    renderSeats();
    updateSummary();
    showRoute(activeBus.from, activeBus.to);

    $("booking").scrollIntoView({
        behavior: "smooth"
    });

}


// Display Bus Seats
function renderSeats() {

    const count = activeBus.seats;

    $("seatGrid").innerHTML = Array.from(
        { length: count },
        (_, i) => {

            let n = i + 1;

            let booked = activeBus.booked.includes(n);

            let chosen = selected.includes(n);

            return `

                <button class="seat
                ${booked ? 'booked' : ''}
                ${chosen ? 'selected' : ''}"

                ${booked ? 'disabled' : ''}

                onclick="toggleSeat(${n})">

                    ${n}

                </button>

            `;

        }

    ).join("");

}


// Select / Unselect Seats

function toggleSeat(n) {

    if (selected.includes(n)) {

        selected = selected.filter(x => x !== n);

    }

    else if (selected.length >= Number($("passengers").value)) {

        alert("You have reached the passenger limit.");

        return;

    }

    else {

        selected.push(n);

    }

    renderSeats();

    updateSummary();

}


// Passenger Count Change

$("passengers").addEventListener("change", function () {

    if (selected.length > Number(this.value)) {

        selected = selected.slice(0, Number(this.value));

        renderSeats();

    }

    updateSummary();

});


// Calculate Ticket Price

function updateSummary() {

    $("selectedSeats").textContent =

        selected.length
            ? selected.sort((a, b) => a - b).join(", ")
            : "None";

    $("passengerCount").textContent =
        $("passengers").value;

    const total = selected.length * activeBus.fare;

    $("totalPrice").textContent =
        "LKR " + total.toLocaleString();

}


// Show Route Using OSRM API

async function showRoute(from, to) {

    const a = cities[from];

    const b = cities[to];

    if (!a || !b) return;

    // Remove old route

    markers.forEach(marker => map.removeLayer(marker));

    markers = [];

    if (routeLayer) {

        map.removeLayer(routeLayer);

    }

    // Add Starting and Ending Markers

    markers.push(

        L.marker(a).addTo(map).bindPopup(from),

        L.marker(b).addTo(map).bindPopup(to)

    );

    $("routeSummary").textContent =
        `${from} → ${to} · Loading road route...`;

    try {

        // OSRM Routing API

        const url =
            `https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`;

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error("Route service unavailable");

        }

        const data = await response.json();

        if (!data.routes || !data.routes.length) {

            throw new Error("No route found");

        }

        const route = data.routes[0];

        const km = (route.distance / 1000).toFixed(1);

        const mins = Math.round(route.duration / 60);

        // Draw Route

        routeLayer = L.geoJSON(route.geometry, {

            style: {

                color: "#087f68",

                weight: 5,

                opacity: 0.85

            }

        }).addTo(map);

        map.fitBounds(routeLayer.getBounds(), {

            padding: [25, 25]

        });

        $("routeSummary").textContent =

            `${from} → ${to} · Road distance: ${km} km · Estimated driving time: ${Math.floor(mins / 60)}h ${mins % 60}m.`;

    }

    catch (error) {

        map.fitBounds([a, b], { padding: [30, 30] });

        $("routeSummary").textContent =
            `${from} → ${to}. Route service unavailable.`;

    }

}


// Confirm Booking

$("confirmBtn").addEventListener("click", function () {

    if (!activeBus) return;

    const name = $("customerName").value.trim();

    const phone = $("customerPhone").value.trim();

    if (selected.length === 0) {

        alert("Please choose at least one seat.");

        return;

    }

    if (!name || !/^0\d{9}$/.test(phone)) {

        alert("Enter your name and valid 10-digit phone number.");

        return;

    }

    // Create Booking Object

    const booking = {

        ref: "GB" + Math.random().toString(36).slice(2, 8).toUpperCase(),

        name: name,

        phone: phone,

        bus: activeBus.id,

        operator: activeBus.operator,

        from: activeBus.from,

        to: activeBus.to,

        date: dateInput.value,

        seats: [...selected],

        total: selected.length * activeBus.fare

    };


    // Save Booking in Browser

    const saved = JSON.parse(

        localStorage.getItem("gobusBookings") || "[]"

    );

    saved.push(booking);

    localStorage.setItem(

        "gobusBookings",

        JSON.stringify(saved)

    );


    // Show Confirmation

    $("confirmation").classList.remove("hidden");

    $("confirmation").innerHTML = `

        <h3>✓ Booking Saved Successfully!</h3>

        <b>Reference: ${booking.ref}</b>

        <br>

        Passenger: ${booking.name}

        <br>

        Phone: ${booking.phone}

        <br>

        Route: ${booking.from} → ${booking.to}

        <br>

        Date: ${booking.date}

        <br>

        Bus: ${booking.operator}

        <br>

        Seats: ${booking.seats.join(", ")}

        <br>

        <b>Total: LKR ${booking.total.toLocaleString()}</b>

        <br>

        <small>
        This is a local demo confirmation, not an operator-issued ticket.
        </small>

    `;


    // Mark selected seats as booked in current session
    activeBus.booked.push(...selected);

    selected = [];

    renderSeats();

    updateSummary();

});


// Initial Bus Results

searchBuses();
