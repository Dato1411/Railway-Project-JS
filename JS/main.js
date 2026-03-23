// ბილეთის შემოწმება
let checkTicketBtnEl = document.querySelector("#checkTicketBtn")
if (checkTicketBtnEl) {
    checkTicketBtnEl.addEventListener("click", () => {
        window.location.href = "./Templates/checkTicket.html"
    })
}

// შესვლა/რეგისტრაცია/გამოსვლა
let authBtnEl = document.querySelector("#authBtn")
if (authBtnEl) {
    let token = localStorage.getItem("token")
    if (token) {
        authBtnEl.textContent = "გამოსვლა"
        authBtnEl.addEventListener("click", () => {
            localStorage.removeItem("token")
            window.location.href = "./index.html"
        })
    } else {
        authBtnEl.textContent = "შესვლა / რეგისტრაცია"
        authBtnEl.addEventListener("click", () => {
            window.location.href = "./Templates/login.html"
        })
    }
}

let from = document.querySelector("#from")
let to = document.querySelector("#to")
let date = document.querySelector("#date")
let search = document.querySelector("#search")
let refresh = document.querySelector("#refreshPage")


fetch("https://railway.stepprojects.ge/api/stations")
.then(resp => resp.json())
.then(data => {
    displayStations(data)
})


function displayStations(arr) {
    arr.forEach(el => {
        from.innerHTML += `<option value="${el.name}">${el.name}</option>`
        to.innerHTML += `<option value="${el.name}">${el.name}</option>`
    });
}

refresh.addEventListener("click", () => {
    window.location.reload()
})

let today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
date.min = today.toISOString().slice(0, 10);


search.addEventListener("click", () => {
    let fromVal = from.value;
    let toVal = to.value;
    let dateVal = date.value;
    let passVal = document.querySelector("#passengers").value;

    if (!fromVal || !toVal || !dateVal) {
        Swal.fire({
        title: "შეცდომა",
        text: "გთხოვთ შეავსოთ ყველა ველი",
        icon: "error",
        background: "#ECEFF1",
        color: "#191970"
        
    });
        return;
}

    window.location.href = `./Templates/getDeparture.html?from=${encodeURIComponent(fromVal)}&to=${encodeURIComponent(toVal)}&date=${encodeURIComponent(dateVal)}&passengers=${passVal}`;
})
