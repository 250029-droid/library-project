// [SARVINOZ - FRONTEND JS]: Backend API manzili (3000-portga ulangan)
const API_BASE_URL = "http://localhost:3000/api";

// Backend vaqtincha o'chiq bo'lsa ishlatiladigan zaxira ma'lumotlar
const fallbackBooks = [
    { id: 1, title: "C++ Dasturlash Asoslari", author: "B. Stroustrup", category: "Dasturlash", available: true },
    { id: 2, title: "Chiziqli Algebra", author: "G. Strang", category: "Matematika", available: true },
    { id: 3, title: "JavaScript: The Good Parts", author: "D. Crockford", category: "Dasturlash", available: false },
    { id: 4, title: "O‘tkan Kunlar", author: "Abdulla Qodiriy", category: "Badiiy", available: true }
];

let booksData = [];
let isOfflineMode = false;

// 1. Kitoblarni Backend API dan yuklash
async function loadBooks() {
    try {
        const res = await fetch(`${API_BASE_URL}/books`);
        if (!res.ok) throw new Error("Server xatosi");
        const data = await res.json();
        booksData = data.map(b => ({
            ...b,
            available: Boolean(b.available)
        }));
        isOfflineMode = false;
    } catch (_) {
        booksData = [...fallbackBooks];
        isOfflineMode = true;
    }
    renderBooksCatalog();
    renderAdminBooks();
}

// 2. Asosiy sahifadagi kitoblar katalogini chiqarish va filtrlash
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
                <span class="book-badge">${book.category || "Umumiy"}</span>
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

// 3. Kitobni band qilish (Backend bazasida yangilash)
async function reserveBook(bookId) {
    const target = booksData.find((b) => b.id === bookId);
    if (!target || !target.available) return;

    if (!isOfflineMode) {
        try {
            const res = await fetch(`${API_BASE_URL}/books/${bookId}/toggle`, { method: "PUT" });
            if (res.ok) {
                await loadBooks();
                return;
            }
        } catch (_) {
            // Zaxira holatga o'tish
        }
    }

    target.available = false;
    renderBooksCatalog();
    renderAdminBooks();
}

// 4. Admin panelda kitob holatini qaytarish / o'zgartirish
async function toggleBookStatus(bookId) {
    if (!isOfflineMode) {
        try {
            const res = await fetch(`${API_BASE_URL}/books/${bookId}/toggle`, { method: "PUT" });
            if (res.ok) {
                await loadBooks();
                return;
            }
        } catch (_) {}
    }

    const target = booksData.find((b) => b.id === bookId);
    if (target) {
        target.available = !target.available;
        renderAdminBooks();
        renderBooksCatalog();
    }
}

// 5. Login formasini boshqarish
function initLoginForm() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value.trim();
        const statusEl = document.getElementById("loginStatus");

        try {
            await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });
        } catch (_) {}

        localStorage.setItem("uniLibraryUser", username);
        updateNavUser();
        statusEl.style.color = "#15803d";
        statusEl.textContent = `Xush kelibsiz, ${username}!`;
    });
}

// 6. Admin panelda yangi kitob qo'shish (Backend bazasiga saqlash)
function initAdminForm() {
    const form = document.getElementById("addBookForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("bookTitle").value.trim();
        const author = document.getElementById("bookAuthor").value.trim();
        const category = document.getElementById("bookCategory").value;
        const statusEl = document.getElementById("adminStatus");

        const payload = { title, author, category, year: new Date().getFullYear() };

        if (!isOfflineMode) {
            try {
                const res = await fetch(`${API_BASE_URL}/books`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                if (res.ok) {
                    form.reset();
                    await loadBooks();
                    statusEl.style.color = "#15803d";
                    statusEl.textContent = "Kitob bazaga muvaffaqiyatli saqlandi.";
                    return;
                }
            } catch (_) {}
        }

        booksData.unshift({ id: Date.now(), ...payload, available: true });
        form.reset();
        renderAdminBooks();
        renderBooksCatalog();
        statusEl.style.color = "#15803d";
        statusEl.textContent = "Kitob ro‘yxatga qo‘shildi.";
    });
}

// 7. Admin panel ro'yxatini chiqarish
function renderAdminBooks() {
    const list = document.getElementById("adminBooksList");
    if (!list) return;

    if (booksData.length === 0) {
        list.innerHTML = "<p>Bazada kitoblar mavjud emas.</p>";
        return;
    }

    list.innerHTML = booksData
        .map(
            (book) => `
            <div class="admin-item">
                <div>
                    <strong>${book.title}</strong> — <span>${book.author}</span>
                    <small> (${book.category || "Umumiy"} • ${book.available ? "Mavjud" : "Band"})</small>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn" style="background:#2563eb;color:#fff;padding:0.4rem 0.75rem;font-size:0.85rem;" onclick="toggleBookStatus(${book.id})">
                        ${book.available ? "Band qilish" : "Qaytarish"}
                    </button>
                    <button class="btn btn-delete" onclick="deleteBook(${book.id})">O‘chirish</button>
                </div>
            </div>
        `
        )
        .join("");
}

// 8. Kitobni bazadan o'chirish
async function deleteBook(bookId) {
    if (!isOfflineMode) {
        try {
            const res = await fetch(`${API_BASE_URL}/books/${bookId}`, { method: "DELETE" });
            if (res.ok) {
                await loadBooks();
                return;
            }
        } catch (_) {}
    }

    booksData = booksData.filter((b) => b.id !== bookId);
    renderAdminBooks();
    renderBooksCatalog();
}

// 9. Yuqori menyuda foydalanuvchi ismini ko'rsatish
function updateNavUser() {
    const navUser = document.getElementById("navUser");
    const savedUser = localStorage.getItem("uniLibraryUser");
    if (navUser && savedUser) {
        navUser.textContent = savedUser;
    }
}

// 10. Sahifa yuklanganda barcha hodisalarni ishga tushirish
document.addEventListener("DOMContentLoaded", () => {
    updateNavUser();
    loadBooks();
    initLoginForm();
    initAdminForm();

    document.getElementById("searchInput")?.addEventListener("input", renderBooksCatalog);
    document.getElementById("searchBtn")?.addEventListener("click", renderBooksCatalog);
    document.getElementById("categoryFilter")?.addEventListener("change", renderBooksCatalog);
});