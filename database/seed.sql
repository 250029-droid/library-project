-- ==========================================
-- TEST MA'LUMOTLARI (SEED DATA)
-- ==========================================

-- 1. Foydalanuvchilar
INSERT INTO users (full_name, email, password_hash, student_id, role) VALUES
('Admin Kutubxonachi', 'admin@uni.uz', 'admin123_hash', NULL, 'admin'),
('Ali Valiyev', 'ali@student.uz', 'pass123_hash', 'ST-2026-001', 'student'),
('Madina Karimova', 'madina@student.uz', 'pass123_hash', 'ST-2026-002', 'student'),
('Jasur Toshmatov', 'jasur@student.uz', 'pass123_hash', 'ST-2026-003', 'student');

-- 2. Kitoblar
INSERT INTO books (title, author, category, isbn, published_year, total_copies, available_copies) VALUES
('Clean Code', 'Robert C. Martin', 'Dasturlash', '978-0132350884', 2008, 5, 4),
('Algoritmlar va Ma''lumotlar Tuzilmasi', 'Thomas H. Cormen', 'Dasturlash', '978-0262033848', 2009, 4, 4),
('O''tkan Kunlar', 'Abdulla Qodiriy', 'Badiiy adabiyot', '978-9943011234', 1926, 6, 5),
('Chiziqli Algebra Asoslari', 'Gilbert Strang', 'Matematika', '978-0980232776', 2016, 3, 3),
('Ma''lumotlar Bazasi Tizimlari', 'Abraham Silberschatz', 'Database', '978-0078022159', 2019, 4, 3),
('Atom Odatlar', 'James Clear', 'Psixologiya', '978-0735211292', 2018, 5, 5);

-- 3. Ijaralar
INSERT INTO loans (user_id, book_id, borrow_date, due_date, return_date, status) VALUES
(2, 1, '2026-11-20', '2026-12-04', NULL, 'borrowed'),
(3, 3, '2026-11-22', '2026-12-06', NULL, 'borrowed'),
(4, 5, '2026-11-10', '2026-11-24', '2026-11-23', 'returned');