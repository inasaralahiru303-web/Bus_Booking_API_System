
function searchBus() {

    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;
    let date = document.getElementById("date").value;

    if (from === "" || to === "" || date === "") {
        alert("Please fill all fields!");
        return;
    }

    if (from === to) {
        alert("Please select different locations!");
        return;
    }

    document.getElementById("results").innerHTML = `

        <h4 class="mb-3">Available Buses</h4>

        <div class="bus-card">
            <h5>Super Luxury Bus</h5>
            <p>${from} → ${to}</p>
            <p>Departure: 08:00 AM</p>
            <p>Price: Rs. 1500</p>
            <button class="btn btn-success"
                onclick="bookBus('Super Luxury Bus')">
                Book Now
            </button>
        </div>

        <div class="bus-card">
            <h5>Normal Bus</h5>
            <p>${from} → ${to}</p>
            <p>Departure: 10:00 AM</p>
            <p>Price: Rs. 1000</p>
            <button class="btn btn-success"
                onclick="bookBus('Normal Bus')">
                Book Now
            </button>
        </div>

        <div class="bus-card">
            <h5>Normal Bus</h5>
            <p>${from} → ${to}</p>
            <p>Departure: 12:15 AM</p>
            <p>Price: Rs. 1300</p>
            <button class="btn btn-success"
                onclick="bookBus('Normal Bus')">
                Book Now
            </button>
        </div>
    `;
}

function bookBus(busName) {

    alert("Your booking is successful! " + busName);
}
