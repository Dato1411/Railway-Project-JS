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
            window.location.href = "./login.html"
        })
    }
}

// nav
document.querySelector("#refreshPage").addEventListener("click", () => {
    window.location.href = "../index.html"
})
document.querySelector("#backBtn").addEventListener("click", () => {
    history.back()
})
document.querySelector("#checkTicketBtn").addEventListener("click", () => {
    window.location.href = "./checkTicket.html"
})

// ბილეთის შემოწმება
let checkBtn    = document.querySelector("#checkBtn")
let ticketInput = document.querySelector("#ticketInput")
let ticketResult = document.querySelector("#ticketResult")

checkBtn.addEventListener("click", () => {
    let ticketId = ticketInput.value.trim()

    if (!ticketId) {
        Swal.fire({
            title: "შეცდომა",
            text: "შეიყვანეთ ბილეთის ნომერი",
            icon: "error",
            background: "#ECEFF1",
            color: "#191970"
        })
        return
    }

    checkBtn.disabled    = true
    checkBtn.textContent = "იძებნება..."

    fetch(`https://railway.stepprojects.ge/api/tickets/checkstatus/${ticketId}`)
        .then(r => r.text())
        .then(text => {
            checkBtn.disabled    = false
            checkBtn.textContent = "შემოწმება"

            let data = {}
            try { data = JSON.parse(text) } catch(e) {}

            
            if (!data.id || text.toLowerCase().includes("not found") || text.toLowerCase().includes("error")) {
                ticketResult.innerHTML = ""
                Swal.fire({
                    title: "ვერ მოიძებნა",
                    text: "ასეთი ბილეთი არ არსებობს",
                    icon: "warning",
                    background: "#ECEFF1",
                    color: "#191970"
                })
                return
            }

            // ბილეთის ქარდის გამოჩენა
            showTicketCard(data)
        })
        .catch(() => {
            checkBtn.disabled    = false
            checkBtn.textContent = "შემოწმება"
            Swal.fire({
                title: "შეცდომა",
                text: "შეცდომა მოხდა, სცადეთ თავიდან",
                icon: "error",
                background: "#ECEFF1",
                color: "#191970"
            })
        })
})

// ბილეთის ქარდი
function showTicketCard(data) {
    let persons = data.persons && data.persons.length > 0
        ? data.persons.map(p => `${p.name} ${p.surname}`).join(", ")
        : "—"

    ticketResult.innerHTML = `
        <div class="result-card">
            <div class="result-header">
                <span class="result-company">Step Railway</span>
                <div>
                    <div class="result-id">ბილეთის ნომერი: <strong>${data.id}</strong></div>
                    <div class="result-id">თარიღი: <strong>${data.date || "—"}</strong></div>
                </div>
            </div>

            <div class="result-grid">
                <div class="result-cell">
                    <span class="cell-label">მატარებელი</span>
                    <span class="cell-value">#${data.trainID || "—"}</span>
                </div>
                <div class="result-cell">
                    <span class="cell-label">ფასი</span>
                    <span class="cell-value">${data.ticketPrice ? data.ticketPrice + "₾" : "—"}</span>
                </div>
                <div class="result-cell">
                    <span class="cell-label">სტატუსი</span>
                    <span class="cell-value" style="color:${data.confirmed ? '#2e7d32' : '#c62828'}">${data.confirmed ? "✓ დადასტურებული" : "✗ დაუდასტურებელი"}</span>
                </div>
            </div>

            <div class="result-info">
                <div class="result-info-cell">
                    <span class="cell-label">იმეილი:</span>
                    <span class="cell-value" style="font-family:'Noto Sans Georgian',sans-serif;font-size:0.82rem">${data.email || "—"}</span>
                </div>
                <div class="result-info-cell">
                    <span class="cell-label">ტელეფონი:</span>
                    <span class="cell-value" style="font-family:'Noto Sans Georgian',sans-serif;font-size:0.82rem">${data.phone || "—"}</span>
                </div>
            </div>

            <button class="btn-cancel" id="cancelBtn">ბილეთის გაუქმება</button>
        </div>
    `

    // გაუქმების ღილაკი
    document.querySelector("#cancelBtn").addEventListener("click", () => {
        Swal.fire({
            title: "დარწმუნებული ხართ?",
            text: "ბილეთი გაუქმდება და ადგილი გათავისუფლდება",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "კი, გავაუქმოთ",
            cancelButtonText: "არა",
            confirmButtonColor: "#c62828",
            cancelButtonColor: "#191970",
            background: "#ECEFF1",
            color: "#191970"
        }).then(result => {
            if (result.isConfirmed) {
                cancelTicket(data.id)
            }
        })
    })
}

// ბილეთის გაუქმება
function cancelTicket(ticketId) {
    let cancelBtn = document.querySelector("#cancelBtn")
    cancelBtn.disabled    = true
    cancelBtn.textContent = "უქმდება..."

    fetch(`https://railway.stepprojects.ge/api/tickets/cancel/${ticketId}`, {
        method: "DELETE"
    })
    .then(r => r.text())
    .then(text => {
        ticketResult.innerHTML = ""
        ticketInput.value = ""
        Swal.fire({
            title: "გაუქმდა!",
            text: "ბილეთი წარმატებით გაუქმდა",
            icon: "success",
            background: "#ECEFF1",
            color: "#191970"
        })
    })
    .catch(() => {
        cancelBtn.disabled    = false
        cancelBtn.textContent = "ბილეთის გაუქმება"
        Swal.fire({
            title: "შეცდომა",
            text: "გაუქმება ვერ მოხდა, სცადეთ თავიდან",
            icon: "error",
            background: "#ECEFF1",
            color: "#191970"
        })
    })
}
