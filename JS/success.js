// ბილეთის შემოწმება
let checkTicketBtnEl = document.querySelector("#checkTicketBtn")
if (checkTicketBtnEl) {
    checkTicketBtnEl.addEventListener("click", () => {
        window.location.href = "./checkTicket.html"
    })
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

// შესვა/რეგისტრაცია/გამოსვლა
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


let params     = new URLSearchParams(window.location.search)
let raw        = params.get("data")
let data       = raw ? JSON.parse(decodeURIComponent(raw)) : {}
let departure  = params.get("departure") || "—"
let arrive     = params.get("arrive")    || "—"
let dateVal    = params.get("date")      || "—"
let passRaw    = params.get("passengers")
let passengers = passRaw ? JSON.parse(decodeURIComponent(passRaw)) : []

document.querySelector("#refreshPage").addEventListener("click", () => {
    window.location.href = "../index.html"
})
document.querySelector("#homeBtn").addEventListener("click", () => {
    window.location.href = "../index.html"
})

// ── PDF ჩამოტვირთვა ──────────────────────────────────────────────
document.querySelector("#downloadBtn").addEventListener("click", () => {
    let ticket = document.querySelector(".ticket-card")
    let btn    = document.querySelector("#downloadBtn")

    btn.textContent = "იტვირთება..."
    btn.disabled    = true

    html2canvas(ticket, { scale: 2, useCORS: true }).then(canvas => {
        let imgData = canvas.toDataURL("image/png")
        let pdf     = new jspdf.jsPDF("p", "mm", "a4")

        let pdfWidth  = pdf.internal.pageSize.getWidth()
        let imgWidth  = pdfWidth - 20
        let imgHeight = (canvas.height * imgWidth) / canvas.width

        pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight)
        pdf.save(`ticket-${data.id || "railway"}.pdf`)

        btn.textContent = "📄 PDF ჩამოტვირთვა"
        btn.disabled    = false
    })
})

//  confirmation
if (data.id) {
    fetch(`https://railway.stepprojects.ge/api/tickets/confirm/${data.id}`, {
        method: "GET"
    })
    .then(r => r.text())
    .then(text => console.log("confirm response:", text))
    .catch(err => console.log("confirm error:", err))
}

//  ბილეთის ინფორმაცია
document.querySelector("#ticketId").textContent       = data.id          || "—"
document.querySelector("#ticketDate").textContent     = dateVal
document.querySelector("#contactEmail").textContent   = data.email       || "—"
document.querySelector("#contactPhone").textContent   = data.phone       || "—"
document.querySelector("#ticketPrice").textContent    = data.ticketPrice ? `${data.ticketPrice}₾` : "—"
document.querySelector("#trainDeparture").textContent = departure
document.querySelector("#trainArrive").textContent    = arrive
document.querySelector("#trainDate").textContent      = dateVal

let tbody = document.querySelector("#personsList")

if (data.persons && data.persons.length > 0) {
    data.persons.forEach((p, i) => {
        let seat    = passengers[i] ? passengers[i].seatNumber || "—" : "—"
        let vagonN  = passengers[i] ? i + 1 : i + 1
        let tr = document.createElement("tr")
        tr.innerHTML = `
            <td data-label="სახელი">${p.name     || "—"}</td>
            <td data-label="გვარი">${p.surname  || "—"}</td>
            <td data-label="პირადი ნომერი">${p.idNumber || "—"}</td>
            <td data-label="ადგილი">${seat}</td>
            <td data-label="ვაგონის N">${vagonN}</td>
        `
        tbody.appendChild(tr)
    })
} else if (passengers.length > 0) {
    passengers.forEach((p, i) => {
        let tr = document.createElement("tr")
        tr.innerHTML = `
            <td data-label="სახელი">${p.name     || "—"}</td>
            <td data-label="გვარი">${p.surname  || "—"}</td>
            <td data-label="პირადი ნომერი">${p.idNumber || "—"}</td>
            <td data-label="ადგილი">${p.seatNumber || "—"}</td>
            <td data-label="ვაგონის N">${i + 1}</td>
        `
        tbody.appendChild(tr)
    })
}
