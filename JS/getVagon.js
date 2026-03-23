// შესვლა/რეგისტრაცია/გამოსვლა
let authBtnEl = document.querySelector("#authBtn")
if (authBtnEl) {
    let token = localStorage.getItem("token")
    if (token) {
        authBtnEl.textContent = "გამოსვლა"
        authBtnEl.addEventListener("click", () => {
            localStorage.removeItem("token")
            window.location.href = "../index.html"
        })
    } else {
        authBtnEl.textContent = "შესვლა / რეგისტრაცია"
        authBtnEl.addEventListener("click", () => {
            window.location.href = "../Templates/login.html"
        })
    }
}

// token-ის შემოწმება
if (!localStorage.getItem("token")) {
    Swal.fire({
                title: "შეცდომა",
                text: "ბილეთის დასაჯავშნად გაიარეთ ავტორიზაცია",
                icon: "error",
                background: "#ECEFF1",
                color: "#191970"
            })
    window.location.href = "../Templates/login.html"
}


let params    = new URLSearchParams(window.location.search)
let trainId   = params.get("trainId")
let fromVal   = params.get("from")
let toVal     = params.get("to")
let passVal   = parseInt(params.get("passengers")) || 1
let departure = params.get("departure")
let arrive    = params.get("arrive")
let number    = params.get("number")
let trainName = params.get("name") || ""
let dateVal   = params.get("date") || ""


let passengersList = document.querySelector("#passengersList")
let modalOverlay   = document.querySelector("#modalOverlay")
let modalTitle     = document.querySelector("#modalTitle")
let screenVagons   = document.querySelector("#screenVagons")
let screenSeats    = document.querySelector("#screenSeats")
let vagonBtns      = document.querySelector("#vagonBtns")
let seatsGrid      = document.querySelector("#seatsGrid")
let seatsSubtitle  = document.querySelector("#seatsSubtitle")
let invoiceTotal   = document.querySelector("#invoiceTotal")


let currentPassenger = 1
let selectedSeats    = {}

let passengerData    = {}

// ბილეთის შემოწმების ღილაკი
let checkTicketBtnEl = document.querySelector("#checkTicketBtn")
if (checkTicketBtnEl) {
    checkTicketBtnEl.addEventListener("click", () => {
        window.location.href = "./checkTicket.html"
    })
}


document.querySelector("#refreshPage").addEventListener("click", () => {
    window.location.href = "../index.html"
})
document.querySelector("#backBtn").addEventListener("click", () => {
    history.back()
})

// მატარებლის ინფორმაცია
document.querySelector("#infoNumber").textContent    = `#${number}`
document.querySelector("#infoName").textContent      = trainName
document.querySelector("#infoDeparture").textContent = departure || "—"
document.querySelector("#infoArrive").textContent    = arrive    || "—"
document.querySelector("#infoFrom").textContent      = fromVal   || "—"
document.querySelector("#infoTo").textContent        = toVal     || "—"


document.querySelector("#modalClose").addEventListener("click", closeModal)
modalOverlay.addEventListener("click", e => {
    if (e.target === modalOverlay) closeModal()
})

function closeModal() {
    // modal-ის დახურვამდე input-ების მნიშვნელობები შევინახოთ
    savePassengerInputs()
    modalOverlay.classList.remove("active")
    vagonBtns.innerHTML = ""
    seatsGrid.innerHTML = ""
    screenVagons.style.display = "block"
    screenSeats.style.display  = "none"
}

// ── input-ების შენახვა ──
function savePassengerInputs() {
    for (let i = 1; i <= passVal; i++) {
        let nameEl    = document.querySelector(`#pName-${i}`)
        let surnameEl = document.querySelector(`#pSurname-${i}`)
        let idEl      = document.querySelector(`#pId-${i}`)
        if (nameEl) {
            if (!passengerData[i]) passengerData[i] = {}
            passengerData[i].name    = nameEl.value
            passengerData[i].surname = surnameEl.value
            passengerData[i].idNum   = idEl.value
        }
    }
}

// ── Modal გახსნა ─────────────────────────────────────────────────
function openModal(passengerIndex) {
    // გახსნამდე შევინახოთ
    savePassengerInputs()
    currentPassenger = passengerIndex
    modalTitle.textContent = `აირჩიეთ ვაგონი — მგზავრი ${passengerIndex}`
    modalOverlay.classList.add("active")

    fetch(`https://railway.stepprojects.ge/api/trains/${trainId}`)
        .then(r => r.json())
        .then(data => {
            renderVagonBtns(data.vagons)
        })
}

// ვაგონების ღილაკები
function renderVagonBtns(vagons) {
    vagonBtns.innerHTML = ""

    vagons.forEach(vagon => {
        let btn = document.createElement("button")
        btn.className = "vagon-class-btn"
        btn.innerHTML = `
            <span class="vcb-name">${vagon.name}</span>
            <span class="vcb-meta">ადგილების სანახავად დააჭირეთ</span>
        `
        btn.addEventListener("click", () => {
            fetch(`https://railway.stepprojects.ge/api/getvagon/${vagon.id}`)
                .then(r => r.json())
                .then(data => {
                    renderSeatsScreen(data[0])
                })
        })
        vagonBtns.appendChild(btn)
    })
}

// ადგილები
function renderSeatsScreen(vagon) {
    screenVagons.style.display = "none"
    screenSeats.style.display  = "block"
    modalTitle.textContent     = `ადგილის არჩევა — მგზავრი ${currentPassenger}`
    seatsSubtitle.textContent  = vagon.name

    let takenIds = Object.entries(selectedSeats)
        .filter(([k]) => parseInt(k) !== currentPassenger)
        .map(([, v]) => v.seatId)

    let sorted = [...vagon.seats].sort((a, b) => {
        let nA = parseInt(a.number)
        let nB = parseInt(b.number)
        if (nA !== nB) return nA - nB
        return a.number.localeCompare(b.number)
    })

    let rows = {}
    sorted.forEach(seat => {
        let rowNum = parseInt(seat.number)
        let col    = seat.number.replace(/[0-9]/g, "")
        if (!rows[rowNum]) rows[rowNum] = {}
        rows[rowNum][col] = seat
    })

    seatsGrid.innerHTML = ""

    let topRow = document.createElement("div")
    topRow.className = "train-row"
    topRow.innerHTML = `<div class="toilet-cell">Toilet</div><div class="aisle"></div><div class="toilet-cell-empty"></div>`
    seatsGrid.appendChild(topRow)

    Object.keys(rows).sort((a, b) => a - b).forEach(rowNum => {
        let row   = rows[rowNum]
        let rowEl = document.createElement("div")
        rowEl.className = "train-row"

        let left = document.createElement("div")
        left.className = "seat-pair"
        ;["A", "B"].forEach(col => left.appendChild(makeSeatBtn(row[col], takenIds)))

        let aisle = document.createElement("div")
        aisle.className = "aisle"

        let right = document.createElement("div")
        right.className = "seat-pair"
        ;["C", "D"].forEach(col => right.appendChild(makeSeatBtn(row[col], takenIds)))

        rowEl.appendChild(left)
        rowEl.appendChild(aisle)
        rowEl.appendChild(right)
        seatsGrid.appendChild(rowEl)
    })

    let botRow = document.createElement("div")
    botRow.className = "train-row"
    botRow.innerHTML = `<div class="toilet-cell-empty"></div><div class="aisle"></div><div class="toilet-cell">Toilet</div>`
    seatsGrid.appendChild(botRow)
}

function makeSeatBtn(seat, takenIds) {
    let btn = document.createElement("button")

    if (!seat) {
        btn.className = "seat-btn empty-slot"
        btn.disabled  = true
        return btn
    }

    let isTaken  = takenIds.includes(seat.seatId)
    let isMyPick = selectedSeats[currentPassenger]?.seatId === seat.seatId

    if      (seat.isOccupied || isTaken) btn.className = "seat-btn occupied"
    else if (isMyPick)                   btn.className = "seat-btn selected"
    else                                 btn.className = "seat-btn free"

    btn.textContent = seat.number
    btn.disabled    = seat.isOccupied || isTaken
    btn.title       = (seat.isOccupied || isTaken) ? "დაკავებული" : `${seat.price}₾`

    if (!seat.isOccupied && !isTaken) {
        btn.addEventListener("click", () => {
            selectedSeats[currentPassenger] = {
                seatId: seat.seatId,
                number: seat.number,
                price:  seat.price
            }
            closeModal()
            renderPassengers()
        })
    }
    return btn
}

// უკან დაბრუნება
document.querySelector("#backToVagons").addEventListener("click", () => {
    screenVagons.style.display = "block"
    screenSeats.style.display  = "none"
    modalTitle.textContent     = `აირჩიეთ ვაგონი — მგზავრი ${currentPassenger}`
})

// მგზავრების ქარდები
function renderPassengers() {
    passengersList.innerHTML = ""

    for (let i = 1; i <= passVal; i++) {
        let seat    = selectedSeats[i]
        let saved   = passengerData[i] || {}
        let card    = document.createElement("div")
        card.className = "passenger-card"
        card.innerHTML = `
            <p class="passenger-title">მგზავრი ${i}</p>
            <div class="passenger-fields">
                <div class="seat-badge">${seat ? `ადგილი: ${seat.number}` : "ადგილი: 0"}</div>
                <input class="field-input" type="text" placeholder="სახელი"        id="pName-${i}"    value="${saved.name    || ""}">
                <input class="field-input" type="text" placeholder="გვარი"         id="pSurname-${i}" value="${saved.surname || ""}">
                <input class="field-input" type="text" placeholder="პირადი ნომერი" id="pId-${i}"      value="${saved.idNum   || ""}">
                <button class="btn-choose-seat" data-passenger="${i}">ადგილის არჩევა</button>
            </div>
        `
        passengersList.appendChild(card)
    }

    document.querySelectorAll(".btn-choose-seat").forEach(btn => {
        btn.addEventListener("click", () => {
            openModal(parseInt(btn.dataset.passenger))
        })
    })

    updateInvoice()
}

// ინვოისი
function updateInvoice() {
    let total = 0
    for (let key in selectedSeats) total += selectedSeats[key].price || 0
    invoiceTotal.textContent = `${total.toFixed(2)}₾`
}

// ── Register — validation + გადასვლა ────────────────────────────
document.querySelector("#registerBtn").addEventListener("click", () => {
    savePassengerInputs()

    // checkbox validation
    if (!document.querySelector("#agreeCheck").checked) {
        Swal.fire({
        title: "შეცდომა",
        text: "გთხოვთ დაეთანხმოთ წესებს და პირობებს",
        icon: "error",
        background: "#ECEFF1",
        color: "#191970"
        
    });
        return;
}

    let contactEmail = document.querySelector("#contactName").value.trim()
    let contactPhone = document.querySelector("#contactPhone").value.trim()

    // email validation
    if (!contactEmail || !contactEmail.includes("@")) {
        Swal.fire({
        title: "შეცდომა",
        text: "გთხოვთ შეიყვანოთ სწორი E-mail",
        icon: "error",
        background: "#ECEFF1",
        color: "#191970"
        
    });
        return;
}
    if (!contactPhone) {
        Swal.fire({
        title: "შეცდომა",
        text: "გთხოვთ შეიყვანოთ ტელეფონის ნომერი",
        icon: "error",
        background: "#ECEFF1",
        color: "#191970"
        
    });
        return;
}

    // მგზავრების validation
    for (let i = 1; i <= passVal; i++) {
        let d = passengerData[i] || {}
        if (!d.name || !d.surname || !d.idNum) {
        Swal.fire({
        title: "შეცდომა",
        text: "გთხოვთ შეავსოთ სრული ინფორმაცია",
        icon: "error",
        background: "#ECEFF1",
        color: "#191970"
        
    });
        return;
}
        if (!selectedSeats[i]) {
        Swal.fire({
        title: "შეცდომა",
        text: "გთხოვთ აირჩიოთ სასურველი ადგილი",
        icon: "error",
        background: "#ECEFF1",
        color: "#191970"
        
    });
        return;
}
    }

    // payment გვერდზე გადასვლა
    let total    = 0
    let passData = []
    for (let i = 1; i <= passVal; i++) {
        let seat = selectedSeats[i]
        let d    = passengerData[i]
        total += seat.price || 0
        passData.push({
            seatId:     seat.seatId,
            seatNumber: seat.number,
            name:       d.name,
            surname:    d.surname,
            idNumber:   d.idNum
        })
    }

    let passEncoded = encodeURIComponent(JSON.stringify(passData))
    window.location.href = `./payment.html?trainId=${trainId}&date=${encodeURIComponent(dateVal)}&email=${encodeURIComponent(contactEmail)}&phone=${encodeURIComponent(contactPhone)}&total=${total}&passengers=${passEncoded}&departure=${encodeURIComponent(departure)}&arrive=${encodeURIComponent(arrive)}`
})

renderPassengers()
