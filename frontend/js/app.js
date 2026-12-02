// [1-A'ZO - FRONTEND]: Backend API manzili (3-a'zo backend tayyorlagach shu URL ishlaydi)
const API_BASE_URL = "http://localhost:5000/api";

// [1-A'ZO - FRONTEND]: Backend ulanmaguncha vaqtinchalik namuna ma'lumotlar
const fallbackBooks = [
    { id: 1, title: "C++ Dasturlash Asoslari", author: "B. Stroustrup", category: "Dasturlash", available: true },
    { id: 2, title: "Chiziqli Algebra", author: "G. Strang", category: "Matematika", available: true },
    { id: 3, title: "JavaScript: The Good Parts", author: "D. Crockford", category: "Dasturlash", available: false },
    { id: 4, title: "O‘tkan Kunlar", author: "Abdulla Qodiriy", category: "Badiiy", available: true }
];

let booksData = [...fallbackBooks];

// [1-A'ZO - FRONTEND]: Kitoblarni backenddan olish (xato bo'lsa fallback ma'lumotni ishlatish)
async function loadBooks() {
    try {
        const res = await fetch(`${API_BASE_URL}/books`);
        if (!res.ok) throw new Error("API javob bermadi");
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
            booksData = data;
        }
    } catch (_) {
        booksData = [...fallbackBooks];
    }
    renderBooksCatalog();
    renderAdminBooks();
}

// [1-A'ZO - FRONTEND]: Kitoblar katalogini ekranga chiqarish va filtrlash
function renderBooksCatalog() {
    const grid = document.getElementById("booksGrid");
    if (!grid) return;

    const query = (document.getElementById("searchInput")?.value || "").toLowerCase().trim();
    const category = document.getElementById("categoryFilter")?.value || "all";

    const filtered = booksData.filter((book) => {
        const matchesCategory = category === "all" || book.category === category;
        const matchesQuery =
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
    });

    if (filtered.length === 0) {
        grid.innerHTML = "<p>Mos kitob topilmadi.</p>";
        return;
    }

    grid.innerHTML = filtered
        .map(
            (book) => `
            <article class="book-card">
                <span class="book-badge">${book.category}</span>
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">Muallif: ${book.author}</p>
                <p class="${book.available ? "status-available" : "status-borrowed"}">
                    ${book.available ? "Mavjud" : "Band qilingan"}
                </p>
                <button
                    class="btn btn-reserve"
                    ${!book.available ? "disabled" : ""}
                    onclick="reserveBook(${book.id})"
                >
                    ${book.available ? "Band qilish" : "Band"}
                </button>
            </article>
        `
        )
        .join("");
}

// [1-A'ZO - FRONTEND]: Kitobni band qilish funksiyasi
async function reserveBook(bookId) {
    const target = booksData.find((b) => b.id === bookId);
    if (!target || !target.available) return;

    try {
        await fetch(`${API_BASE_URL}/books/${bookId}/reserve`, { method: "POST" });
    } catch (_) {
        // Offline / backend ulanmagan holat uchun lokal holat yangilanadi
    }

    target.available = false;
    renderBooksCatalog();
    renderAdminBooks();
}

// [1-A'ZO - FRONTEND]: Login formasini qayta ishlash
function initLoginForm() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value.trim();
        const statusEl = document.getElementById("loginStatus");

        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });
            if (!res.ok) throw new Error("Login xato");
        } catch (_) {
            // Backend ulanmagan paytda vaqtinchalik sessiya saqlanadi
        }

        localStorage.setItem("uniLibraryUser", username);
        updateNavUser();
        statusEl.style.color = "#15803d";
        statusEl.textContent = `Xush kelibsiz, ${username}!`;
    });
}

// [1-A'ZO - FRONTEND]: Admin panelda kitob qo'shish va o'chirish
function initAdminForm() {
    const form = document.getElementById("addBookForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("bookTitle").value.trim();
        const author = document.getElementById("bookAuthor").value.trim();
        const category = document.getElementById("bookCategory").value;
        const statusEl = document.getElementById("adminStatus");

        const newBook = {
            id: Date.now(),
            title,
            author,
            category,
            available: true
        };

        try {
            await fetch(`${API_BASE_URL}/books`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newBook)
            });
        } catch (_) {
            // Backend ulanmagan holat uchun ro'yxatga qo'shiladi
        }

        booksData.unshift(newBook);
        form.reset();
        renderAdminBooks();
        renderBooksCatalog();
        statusEl.style.color = "#15803d";
        statusEl.textContent = "Kitob ro‘yxatga qo‘shildi.";
    });
}

function renderAdminBooks() {
    const list = document.getElementById("adminBooksList");
    if (!list) return;

    list.innerHTML = booksData
        .map(
            (book) => `
            <div class="admin-item">
                <div>
                    <strong>${book.title}</strong> — <span>${book.author}</span>
                    <small> (${book.category})</small>
                </div>
                <button class="btn btn-delete" onclick="deleteBook(${book.id})">O‘chirish</button>
            </div>
        `
        )
        .join("");
}

async function deleteBook(bookId) {
    try {
        await fetch(`${API_BASE_URL}/books/${bookId}`, { method: "DELETE" });
    } catch (_) {
        // Lokal ro'yxatdan o'chirish
    }
    booksData = booksData.filter((b) => b.id !== bookId);
    renderAdminBooks();
    renderBooksCatalog();
}

// [1-A'ZO - FRONTEND]: Menyudagi foydalanuvchi holatini yangilash
function updateNavUser() {
    const navUser = document.getElementById("navUser");
    const savedUser = localStorage.getItem("uniLibraryUser");
    if (navUser && savedUser) {
        navUser.textContent = savedUser;
    }
}

// [1-A'ZO - FRONTEND]: Sahifa yuklanganda hodisalarni ulash
document.addEventListener("DOMContentLoaded", () => {
    updateNavUser();
    loadBooks();
    initLoginForm();
    initAdminForm();

    document.getElementById("searchInput")?.addEventListener("input", renderBooksCatalog);
    document.getElementById("searchBtn")?.addEventListener("click", renderBooksCatalog);
    document.getElementById("categoryFilter")?.addEventListener("change", renderBooksCatalog);
});