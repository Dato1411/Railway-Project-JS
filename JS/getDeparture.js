// ბილეთს შემოწმების ღილაკი
let checkTicketBtnEl = document.querySelector("#checkTicketBtn")
if (checkTicketBtnEl) {
    checkTicketBtnEl.addEventListener("click", () => {
        window.location.href = "./checkTicket.html"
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
            window.location.href = "../index.html"
        })
    } else {
        authBtnEl.textContent = "შესვლა / რეგისტრაცია"
        authBtnEl.addEventListener("click", () => {
            window.location.href = "../Templates/login.html"
        })
    }
}

let refresh = document.querySelector("#refreshPage")
let backBtn = document.querySelector("#backBtn")
let trainList = document.querySelector("#trainsList")
let emptyState = document.querySelector("#emptyState")
let resultsCount = document.querySelector("#resultsCount")

refresh.addEventListener("click", () => {
    window.location.href = "../index.html"
}) 

backBtn.addEventListener("click", () => {
    window.location.href = "../index.html"
})


let params = new URLSearchParams(window.location.search)
let fromVal = params.get("from")
let toVal   = params.get("to")
let dateVal = params.get("date")
let passVal = params.get("passengers") || "1"

// Summary badge-ის შევსება
document.querySelector("#summaryFrom").textContent       = fromVal || "—"
document.querySelector("#summaryTo").textContent         = toVal   || "—"
document.querySelector("#summaryDate").textContent       = dateVal || "—"
document.querySelector("#summaryPassengers").textContent = passVal


fetch(`https://railway.stepprojects.ge/api/getdeparture?from=${encodeURIComponent(fromVal)}&to=${encodeURIComponent(toVal)}&date=${encodeURIComponent(dateVal)}`)
    .then(resp => resp.json())
    .then(data => {
        if (!data || data.length === 0 || !data[0].trains || data[0].trains.length === 0) {
            showEmpty()
            return
        }
        displayTrains(data[0].trains)
    })
    .catch(err => {
        console.error("API Error:", err)
        showEmpty()
    })


function displayTrains(trains) {
    resultsCount.textContent = `${trains.length} მატარებელი`
    trainList.innerHTML = ""

    trains.forEach((train, i) => {
        let card = document.createElement("div")
        card.className = "train-card fade-up"
        card.style.transitionDelay = `${i * 0.08}s`

        card.innerHTML = `
            <div class="train-number">#${train.number}</div>
            <div class="train-station station-from">
                <div class="station-time">${train.departure}</div>
                <div class="station-name">${train.from}</div>
                <span class="train-class">${train.name || ""}</span>
            </div>
            <div class="train-arrow">
                <div class="arrow-line"></div>
                <div class="arrow-duration"></div>
            </div>
            <div class="train-station station-to">
                <div class="station-time">${train.arrive}</div>
                <div class="station-name">${train.to}</div>
            </div>
            <button class="btn-book">დაჯავშნა →</button>
        `

        // დაჯავშნის ღილაკი
        card.querySelector(".btn-book").addEventListener("click", () => {
            let token = localStorage.getItem("token")
            if (!token) {
                Swal.fire({
                    title: "შეცდომა",
                    text: "ბილეთის დასაჯავშნად გაიარეთ ავტორიზაცია",
                    icon: "error",
                    background: "#ECEFF1",
                    color: "#191970"
                }).then(() => {
                    window.location.href = "../Templates/login.html"
                })
                return
            }
            window.location.href = `./getVagon.html?trainId=${train.id}&from=${encodeURIComponent(fromVal)}&to=${encodeURIComponent(toVal)}&date=${encodeURIComponent(dateVal)}&passengers=${passVal}&departure=${encodeURIComponent(train.departure)}&arrive=${encodeURIComponent(train.arrive)}&number=${train.number}&name=${encodeURIComponent(train.name || "")}`
        })

        trainList.appendChild(card)
    })

    // fade-up animation
    let observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target) }
        })
    }, { threshold: 0.06 })
    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el))
}

function showEmpty() {
    trainList.style.display = "none"
    emptyState.style.display = "flex"
    resultsCount.textContent = "0 მატარებელი"
}
