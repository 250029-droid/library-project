-- ==========================================
-- BACKEND VA HISOBOT UCHUN ASOSIY SO'ROVLAR
-- ==========================================

-- 1. Barcha mavjud kitoblar ro'yxati
SELECT id, title, author, category, isbn, published_year, available_copies, total_copies
FROM books
ORDER BY title ASC;

-- 2. Kitob nomi yoki muallifi bo'yicha qidirish
SELECT id, title, author, category, available_copies
FROM books
WHERE LOWER(title) LIKE LOWER('%code%')
   OR LOWER(author) LIKE LOWER('%martin%');

-- 3. Hozir talabalar qo'lida turgan (qaytarilmagan) kitoblar
SELECT
    l.id AS loan_id,
    u.full_name AS student_name,
    u.student_id,
    b.title AS book_title,
    l.borrow_date,
    l.due_date,
    l.status
FROM loans l
JOIN users u ON l.user_id = u.id
JOIN books b ON l.book_id = b.id
WHERE l.status = 'borrowed'
ORDER BY l.due_date ASC;

-- 4. Kitob ijaraga berilganda sonini 1 taga kamaytirish
UPDATE books
SET available_copies = available_copies - 1
WHERE id = 1 AND available_copies > 0;

-- 5. Kitob qaytarilganda holatni yangilash va nusxani ko'paytirish
UPDATE loans
SET return_date = CURRENT_DATE, status = 'returned'
WHERE id = 1;

UPDATE books
SET available_copies = available_copies + 1
WHERE id = 1;