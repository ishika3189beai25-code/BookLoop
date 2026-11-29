-- BookLoop Schema (MySQL 8 / MariaDB / PostgreSQL compatible)
-- Academic Book Exchange & Sale Platform (25CSE0202)

CREATE DATABASE IF NOT EXISTS bookloop;
USE bookloop;

-- 1. Students Table with Authentication & Semester
CREATE TABLE IF NOT EXISTS students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(80) NOT NULL UNIQUE,
  department VARCHAR(50) NOT NULL,
  semester INT NOT NULL DEFAULT 1,
  student_id_num VARCHAR(20) NOT NULL,
  password_hash VARCHAR(100) NOT NULL DEFAULT 'password123',
  karma INT DEFAULT 15,
  rating DECIMAL(3,2) DEFAULT 4.9,
  reviews_count INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Books Table with Sale Price, Semester, Edition & Condition Audit
CREATE TABLE IF NOT EXISTS books (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(120) NOT NULL,
  author VARCHAR(90) NOT NULL,
  course VARCHAR(15) NOT NULL,
  subject VARCHAR(50) NOT NULL,
  semester INT NOT NULL DEFAULT 1,
  price DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  original_price DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  edition VARCHAR(60) DEFAULT 'Standard',
  isbn VARCHAR(30),
  condition_notes VARCHAR(255),
  highlight_level ENUM('NONE','LIGHT','MODERATE','HEAVY') DEFAULT 'NONE',
  book_condition ENUM('LIKE_NEW','GOOD','FAIR','WORN') NOT NULL,
  exchange_type ENUM('SALE','SWAP','BOTH','BORROW','FREE_PASS') NOT NULL,
  owner_id INT NOT NULL,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  tags VARCHAR(160),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 3. Exchanges & Deals Table with Offered Books, Agreed Price & Handoff PIN
CREATE TABLE IF NOT EXISTS exchanges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  book_id INT NOT NULL,
  requester_id INT NOT NULL,
  owner_id INT NOT NULL,
  offered_book_id INT DEFAULT 0,
  agreed_price DECIMAL(8,2) DEFAULT 0.00,
  deal_type ENUM('SALE','SWAP','BOTH','BORROW','FREE_PASS') DEFAULT 'EXCHANGE',
  meetup_spot VARCHAR(100) DEFAULT 'Central Library - 2nd Floor Reference Desk',
  meetup_time VARCHAR(100) DEFAULT 'Today 4:30 PM',
  security_pin VARCHAR(10) NOT NULL,
  message VARCHAR(300),
  status ENUM('PENDING','APPROVED','DECLINED','COMPLETED') NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (requester_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 4. Peer-to-Peer Chat Messages Table
CREATE TABLE IF NOT EXISTS chat_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  from_student_id INT NOT NULL,
  to_student_id INT NOT NULL,
  book_id INT DEFAULT 0,
  exchange_id INT DEFAULT 0,
  message_text TEXT NOT NULL,
  is_offer BOOLEAN DEFAULT FALSE,
  offer_price DECIMAL(8,2) DEFAULT 0.00,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (from_student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (to_student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 5. Student Reviews and Ratings Table
CREATE TABLE IF NOT EXISTS reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  from_student_id INT NOT NULL,
  to_student_id INT NOT NULL,
  book_id INT DEFAULT 0,
  exchange_id INT DEFAULT 0,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  tag VARCHAR(60) DEFAULT 'Recommended Classmate',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (from_student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (to_student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 6. Student Wishlist Table
CREATE TABLE IF NOT EXISTS wishlists (
  student_id INT NOT NULL,
  book_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, book_id),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Seed initial students
INSERT INTO students(id, name, email, department, semester, student_id_num, password_hash, karma) VALUES
 (1, 'Aarav Sharma', 'aarav@campus.edu', 'CSE (AI & ML)', 4, '2023AIM012', 'password123', 35),
 (2, 'Meera Kapoor', 'meera@campus.edu', 'ECE', 3, '2024ECE034', 'password123', 25),
 (3, 'Rohan Verma', 'rohan@campus.edu', 'CSE', 5, '2023CSE045', 'password123', 40),
 (4, 'Isha Gill', 'isha@campus.edu', 'Mathematics', 2, '2025MAT008', 'password123', 20),
 (5, 'Kabir Singh', 'kabir@campus.edu', 'Mechanical', 6, '2022MEC091', 'password123', 18),
 (6, 'Nisha Rao', 'nisha@campus.edu', 'CSE (AI & ML)', 3, '2024AIM019', 'password123', 30)
 ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed initial books
INSERT INTO books(id, title, author, course, subject, semester, price, original_price, edition, isbn, condition_notes, highlight_level, book_condition, exchange_type, owner_id, available, tags) VALUES
 (1, 'Java: The Complete Reference', 'Herbert Schildt', '25CSE0202', 'Computer Science', 3, 290.00, 795.00, '12th Edition', '978-1260440232', 'Clean pages, sticky tabs for OOP', 'NONE', 'GOOD', 'BOTH', 1, TRUE, 'java,oop,streams'),
 (2, 'Introduction to Algorithms (CLRS)', 'Cormen, Leiserson, Rivest', '25CSE0301', 'Computer Science', 3, 450.00, 1150.00, '4th Ed', '978-0262046305', 'Hardcover, pristine condition', 'NONE', 'LIKE_NEW', 'SALE', 3, TRUE, 'algorithms,dsa,graphs'),
 (3, 'Hands-On Machine Learning', 'Aurélien Géron', '25AIM0302', 'AI & ML', 5, 380.00, 990.00, '3rd Edition', '978-1098125974', 'Pristine, Jupyter notes included', 'NONE', 'LIKE_NEW', 'BOTH', 1, TRUE, 'python,scikit,ml'),
 (4, 'Concepts of Physics Vol 1 & 2', 'H. C. Verma', '25PHY0101', 'Physics', 1, 240.00, 580.00, '15th Edition', '978-8177091878', 'Solved examples highlighted', 'LIGHT', 'GOOD', 'SALE', 5, TRUE, 'mechanics,physics'),
 (5, 'Engineering Mathematics Higher', 'B. S. Grewal', '25MAT0101', 'Mathematics', 1, 0.00, 650.00, '44th Edition', '978-8193328491', 'Pencil notes on calculus formulas', 'LIGHT', 'WORN', 'FREE_PASS', 4, TRUE, 'calculus,first-year')
 ON DUPLICATE KEY UPDATE title=VALUES(title);
