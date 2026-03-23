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


let params      = new URLSearchParams(window.location.search)
let trainId     = params.get("trainId")
let dateVal     = params.get("date")
let email       = params.get("email")
let phone       = params.get("phone")
let totalPrice  = parseFloat(params.get("total")) || 0
let passRaw     = params.get("passengers")
let passengers  = passRaw ? JSON.parse(decodeURIComponent(passRaw)) : []
let departure   = params.get("departure") || ""
let arrive      = params.get("arrive")    || ""


let totalAmount    = document.querySelector("#totalAmount")
let cardNumber     = document.querySelector("#cardNumber")
let cardExpiry     = document.querySelector("#cardExpiry")
let cardCvc        = document.querySelector("#cardCvc")
let payBtn         = document.querySelector("#payBtn")

// ბილეთის შემოწმება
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

// ფასის გამოჩენა
totalAmount.textContent = `${totalPrice.toFixed(2)}₾`

// ── ბარათის ნომრის ფორმატი ───────────────────────────────────────
cardNumber.addEventListener("input", () => {
    let val = cardNumber.value.replace(/\D/g, "").substring(0, 16)
    cardNumber.value = val.replace(/(.{4})/g, "$1 ").trim()
})

// ── ვადის ფორმატი ─────────────────────────────────────────────────
cardExpiry.addEventListener("input", () => {
    let val = cardExpiry.value.replace(/\D/g, "").substring(0, 6)
    if (val.length >= 5)      val = val.substring(0, 2) + "/" + val.substring(2, 4) + "/" + val.substring(4)
    else if (val.length >= 3) val = val.substring(0, 2) + "/" + val.substring(2)
    cardExpiry.value = val
})

// ── Validation ───────────────────────────────────────────────────
function validate() {
    let valid = true

    let rawCard = cardNumber.value.replace(/\s/g, "")
    if (rawCard.length !== 16) {
        document.querySelector("#cardNumberError").textContent = "ბარათის ნომერი უნდა იყოს 16 ციფრი"
        cardNumber.classList.add("error")
        valid = false
    } else {
        document.querySelector("#cardNumberError").textContent = ""
        cardNumber.classList.remove("error")
    }

    if (cardExpiry.value.length < 8) {
        document.querySelector("#cardExpiryError").textContent = "შეიყვანეთ სწორი ვადა"
        cardExpiry.classList.add("error")
        valid = false
    } else {
        document.querySelector("#cardExpiryError").textContent = ""
        cardExpiry.classList.remove("error")
    }

    if (cardCvc.value.length !== 3) {
        document.querySelector("#cardCvcError").textContent = "CVC უნდა იყოს 3 ციფრი"
        cardCvc.classList.add("error")
        valid = false
    } else {
        document.querySelector("#cardCvcError").textContent = ""
        cardCvc.classList.remove("error")
    }

    return valid
}

// გადახდა
payBtn.addEventListener("click", () => {
    if (!validate()) return

    payBtn.disabled    = true
    payBtn.textContent = "მუშავდება..."

    let people = passengers.map(p => ({
        seatId:          p.seatId,
        name:            p.name,
        surname:         p.surname,
        idNumber:        p.idNumber,
        status:          "active",
        payoutCompleted: true
    }))

    let body = {
        trainId:     parseInt(trainId),
        date:        new Date().toISOString(),
        email:       email,
        phoneNumber: phone,
        people:      people
    }

    fetch("https://railway.stepprojects.ge/api/tickets/register", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(body)
    })
    .then(r => r.text())
    .then(text => {
        // API აბრუნებს სტრინგს: "ბილეთი წარმატებით დაიჯავშნა. ბილეთის ნომერია:xxxx"
        // ან JSON-ს: { id: "xxxx", ... }
        let data = {}
        let ticketId = null

        try {
            data = JSON.parse(text)
            ticketId = data.id
        } catch(e) {
            
            if (text.includes("ნომერია:")) {
                ticketId = text.split("ნომერია:")[1].trim()
                data = { id: ticketId }
            }
        }

        if (ticketId) {
            data.email       = email
            data.phone       = phone
            data.ticketPrice = totalPrice
            let encoded = encodeURIComponent(JSON.stringify(data))
            window.location.href = `./success.html?data=${encoded}&departure=${encodeURIComponent(departure)}&arrive=${encodeURIComponent(arrive)}&date=${encodeURIComponent(dateVal)}&passengers=${encodeURIComponent(passRaw)}`
        } else {
            payBtn.disabled    = false
            payBtn.textContent = "გადახდა"
            swal.fire({
            title: "შეცდომა",
            icon: "error",
            background: "#ECEFF1",
            color: "#191970"
        })
        }
    })
    .catch(err => {
        console.log("error:", err)
        payBtn.disabled    = false
        payBtn.textContent = "გადახდა"
        swal.fire({
            title: "შეცდომა",
            text: "თავიდან სცადეთ გადახდა",
            icon: "error",
            background: "#ECEFF1",
            color: "#191970"
        })
    })
})
