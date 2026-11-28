
function searchBus() {

    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;
    let date = document.getElementById("date").value;

    if (from === "" || to === "" || date === "") {
        alert("Please fill all fields!");
        return;
    }

   
