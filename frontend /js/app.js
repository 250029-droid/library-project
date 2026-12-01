// [1-A'ZO - FRONTEND]: Backend API manzili (Node.js server shu portda ishlaydi)
const API_URL = "http://localhost:3000/api";

// [1-A'ZO - FRONTEND]: Backend ulanmaguncha test qilish uchun zaxira ma'lumotlar
let booksData = [
    { id: 1, title: "C++ Asoslari", author: "B. Stroustrup", category: "Dasturlash", available: true },
    { id: 2, title: "Chiziqli Algebra", author: "A. Abdullayev", category: "Matematika", available: true },
    { id: 3, title: "O'tkan Kunlar", author: "A. Qodiriy", category: "Badiiy", available: false }
];

// [1-A'ZO - FRONTEND]: Kitoblarni yuklash funksiyasi (API ishlamasa zaxira ma'lumotni ishlatadi)
async function loadBooks() {
    const grid = document.getElementById("booksGrid");
    if (!grid) return;

    try {
        const res = await fetch(`${API_URL}/books`);
        if (res.ok) {
            booksData = await res.json();
        }
    } catch (err) {
        console.warn("[1-A'ZO - FRONTEND]: Backend hali ulanmagan, lokal test ma'lumot ishlatilmoqda.");
    }

    renderBooks(booksData);
}

// [1-A'ZO - FRONTEND]: Kitob kartochkalarini ekranga chiqarish
function renderBooks(list) {
    const grid = document.getElementById("booksGrid");
    if (!grid) return;

    grid.innerHTML = "";
    if (list.length === 0) {
        grid.innerHTML = "<p>Kitob topilmadi.</p>";
        return;
    }

    list.forEach((book) => {
        const card = document.createElement("div");
        card.className = "book-card";
        card.innerHTML = `
            <div>
                <span class="book-category">${book.category}</span>
                <h3>${book.title}</h3>
                <p class="book-author">Muallif: ${book.author}</p>
            </div>
            <div>
                <p class="${book.available ? "status-ok" : "status-busy"}">
                    ${book.available ? "Mavjud" : "Band qilingan"}
                </p>
                <button class="btn btn-primary" ${!book.available ? "disabled" : ""} onclick="borrowBook(${book.id})">
                    ${book.available ? "Band qilish" : "Band"}
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// [1-A'ZO - FRONTEND]: Kitobni band qilish so'rovi
async function borrowBook(id) {
    try {
        const res = await fetch(`${API_URL}/books/${id}/borrow`, { method: "POST" });
        if (res.ok) {
            await loadBooks();
            alert("Kitob band qilindi!");
            return;
        }
    } catch (err) {
        // Offline / test rejimda holatni brauzerda yangilash
    }

    booksData = booksData.map((b) => (b.id === id ? { ...b, available: false } : b));
    renderBooks(booksData);
    alert("Kitob band qilindi (test rejimi)!");
}

// [1-A'ZO - FRONTEND]: Qidiruv va kategoriya bo'yicha filtrlash
function filterBooks() {
    const query = (document.getElementById("searchInput")?.value || "").toLowerCase();
    const cat = document.getElementById("categoryFilter")?.value || "all";

    const filtered = booksData.filter((b) => {
        const matchText = b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query);
        const matchCat = cat === "all" || b.category === cat;
        return matchText && matchCat;
    });

    renderBooks(filtered);
}

document.getElementById("searchBtn")?.addEventListener("click", filterBooks);
document.getElementById("searchInput")?.addEventListener("input", filterBooks);
document.getElementById("categoryFilter")?.addEventListener("change", filterBooks);

// [1-A'ZO - FRONTEND]: Yangi kitob qo'shish formasi mantiqi
document.getElementById("addBookForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const category = document.getElementById("category").value;
    const msg = document.getElementById("adminStatus");

    try {
        const res = await fetch(`${API_URL}/books`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, author, category })
        });
        if (res.ok) {
            msg.textContent = "Kitob bazaga qo'shildi!";
            e.target.reset();
            return;
        }
    } catch (err) {
        // Backend ishlamasa ham xabar beramiz
    }

    booksData.push({ id: Date.now(), title, author, category, available: true });
    msg.textContent = "Kitob qo'shildi (test rejimi)!";
    e.target.reset();
});

// [1-A'ZO - FRONTEND]: Login formasi mantiqi
document.getElementById("loginForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const msg = document.getElementById("loginStatus");
    localStorage.setItem("libraryUser", username);
    msg.textContent = `Xush kelibsiz, ${username}!`;
});

// [1-A'ZO - FRONTEND]: Sahifa yuklanganda kitoblarni chaqirish
loadBooks();
