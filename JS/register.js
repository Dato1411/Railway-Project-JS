let eyeOpen   = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`
let eyeClosed = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`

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
document.querySelector("#authBtn").addEventListener("click", () => {
    window.location.href = "./login.html"
})

// რეგისტრაცია
document.querySelector("#registerBtn").addEventListener("click", () => {
    let phone    = document.querySelector("#phoneNumber").value.trim()
    let password = document.querySelector("#password").value.trim()
    let confirm  = document.querySelector("#confirmPassword").value.trim()

    let valid = true

    // validation
    if (!phone) {
        document.querySelector("#phoneError").textContent = "შეიყვანეთ ტელეფონის ნომერი"
        document.querySelector("#phoneNumber").classList.add("error")
        valid = false
    } else {
        document.querySelector("#phoneError").textContent = ""
        document.querySelector("#phoneNumber").classList.remove("error")
    }

    if (!password) {
        document.querySelector("#passwordError").textContent = "შეიყვანეთ პაროლი"
        document.querySelector("#password").classList.add("error")
        valid = false
    } else {
        document.querySelector("#passwordError").textContent = ""
        document.querySelector("#password").classList.remove("error")
    }

    if (password !== confirm) {
        document.querySelector("#confirmError").textContent = "პაროლები არ ემთხვევა"
        document.querySelector("#confirmPassword").classList.add("error")
        valid = false
    } else {
        document.querySelector("#confirmError").textContent = ""
        document.querySelector("#confirmPassword").classList.remove("error")
    }

    if (!valid) return

    let btn = document.querySelector("#registerBtn")
    btn.disabled    = true
    btn.textContent = "მუშავდება..."

    let body = {
        phoneNumber: phone,
        password:    password,
        email:       "",
        firstName:   "",
        lastName:    "",
        role:        "user"
    }

    fetch("https://rentcar.stepprojects.ge/api/Users/register", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(body)
    })
    .then(r => {
        if (r.status === 400) {
            return r.text().then(text => {
                btn.disabled    = false
                btn.textContent = "რეგისტრაცია"

                Swal.fire({
                title: "შეცდომა",
                text: "ასეთი მომხმარებელი უკვე რეგისტრირებულია, სცადეთ სხვა ნომერი",
                icon: "error",
                background: "#ECEFF1",
                color: "#191970"
            })
            })
        }
        return r.text().then(() => {
            window.location.href = "./login.html"
        })
    })
    .catch(err => {
        console.log("error:", err)
        btn.disabled    = false
        btn.textContent = "რეგისტრაცია"
        alert("შეცდომა მოხდა, სცადეთ თავიდან")
    })
})

// პაროლის გამოჩენა/დამალვა
document.querySelectorAll(".toggle-pass").forEach(btn => {
    btn.innerHTML = eyeOpen
    btn.addEventListener("click", () => {
        let input = document.querySelector("#" + btn.dataset.target)
        if (input.type === "password") {
            input.type = "text"
            btn.innerHTML = eyeClosed
        } else {
            input.type = "password"
            btn.innerHTML = eyeOpen
        }
    })
})

