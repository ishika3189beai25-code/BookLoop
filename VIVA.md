# Viva & Architecture Cheat Sheet — BookLoop (25CSE0202)
## Student Academic Book Exchange & Resale Marketplace

**Architecture:** Browser (HTML5/CSS3/Vanilla JS + Animations) → REST/JSON → `ApiServer` (JDK HttpServer + ThreadPool) → `ExchangeService` (business rules, ReentrantLock, Java Streams) → `Repository<T,ID>` → In-memory store **or** JDBC DAO → MySQL/PostgreSQL.

---

### Core & Advanced Features Implemented

1. **Academic Resale & Exchange (`Book.java`, `ExchangeType.java`):**
   - Students can list books **For Sale** (with custom price, MRP, discount %), **For Exchange/Swap**, **Both (Sale or Swap)**, **Borrow**, or **Free Pass**.
   - Price calculation and fair market value recommendation.

2. **Multi-Parameter Search & Filtering:**
   - Search by **Subject** (Computer Science, AI & ML, Mathematics, Electronics, Physics, Humanities, etc.).
   - Search by **Semester** (Semesters 1 through 8).
   - Search by **Author** (case-insensitive author matching).
   - Filter by **Listing Type** (Sale, Swap, Borrow, Free Pass).
   - Filter by **Book Condition** (Like New, Good, Fair, Well Loved).
   - Filter by **Price Range** (slider / max price threshold).

3. **Complete Student Authentication & Identity (`Student.java`, `auth/login`, `auth/register`):**
   - Sign In & Sign Up with email, password verification, department, semester, and student roll number.
   - 1-click Demo Account quick-switching between 6 seeded students across departments.
   - Persistent session storage in `localStorage` with real-time profile badge.

4. **8 Rich Interactive Working Features:**
   - **Feature 1: Direct In-App Peer-to-Peer Chat & Price Negotiation:** Real-time messaging thread between buyer and seller with counter-offer capability (`ChatMessage.java`).
   - **Feature 2: Book Swap Proposal System:** When proposing an exchange, students can select one of their own listed books to offer as a direct swap with atomic ownership transfer (`ExchangeRequest.offeredBookId`).
   - **Feature 3: Campus Safe Meetup Planner & Scheduler:** Designated campus safe zones (Library 2nd Floor, Canteen, Student Activity Center, Dept Corridors) with preferred meeting time slots.
   - **Feature 4: Interactive Fair Resale Price Estimator:** Algorithmic calculator taking original MRP, semester age, physical condition, and highlighting levels to compute fair student price and savings percentage.
   - **Feature 5: Student Wishlist & Availability Match Alerts:** Classmates can wishlist books and receive instant match notifications when listed.
   - **Feature 6: Book Condition Quality Audit:** Detailed inspection metrics (spine integrity, page notes, highlight level NONE/LIGHT/MODERATE/HEAVY).
   - **Feature 7: Student Trust Score & Peer Review System:** 5-star ratings, peer testimonials, and student trust badges ("Verified Student", "Top Rated", "Punctual").
   - **Feature 8: Security Handoff PIN & Digital Receipt:** Unique 6-digit security code generated for every accepted deal, verified upon physical campus meeting before marking complete.

5. **Fluid Animations & Modern UI:**
   - Floating orbit indicators, glassmorphic blur panels, smooth card hover elevation, animated statistics counters, interactive modal drawers, and celebratory completion confetti!
   - Dark / Light Mode animated theme toggle.

---

### Syllabus Pillar Mapping

| Syllabus Pillar | Where in the Code | Viva Explanation |
|---|---|---|
| **OOP & Encapsulation** | `model/Book`, `Student`, `ExchangeRequest`, `ChatMessage`, `Review` | Private fields, validated setters, clean getters, `Comparable<Book>` |
| **Inheritance & Abstraction** | `Person` (abstract base) → `Student`; `Entity<ID>`, `Json.Jsonable` | Polymorphism via abstract `role()` and generic `Repository<T,ID>` interface |
| **Enums with State** | `BookCondition`, `ExchangeType`, `RequestStatus` | Enums with instance variables, display labels, scoring weights, and flexible string parsing |
| **Strings & Regex** | `Validator`, `Book.matches`, `Json`, `CsvUtil` | Regex pattern matching for email and course codes, `StringBuilder` title casing and JSON serialization |
| **Custom Exceptions** | `exception/BookUnavailableException`, `DuplicateBookException`, `InvalidExchangeException` | Custom unchecked exceptions mapped to REST HTTP status codes (400, 404, 409) |
| **Collections Framework** | `ExchangeService`, `InMemoryRepository` | `List`, `TreeSet` (tags), `ConcurrentHashMap` (fast ID lookup), `ConcurrentLinkedQueue` (FIFO waiting list), `CopyOnWriteArrayList` (thread-safe chat/reviews) |
| **Multithreading & Concurrency** | `NotificationService`, `ExchangeService`, `ApiServer` | `ExecutorService` thread pool, producer-consumer `BlockingQueue`, `Callable/Future` async CSV export, `ReentrantLock` for atomic swaps, `AtomicInteger` counters |
| **JDBC & Transactions** | `repo/Jdbc*Repository`, `DbConnection`, `schema.sql` | `PreparedStatement`, `ResultSet`, `setAutoCommit(false)` with atomic multi-table commit / rollback |
| **Generics** | `Repository<T,ID>`, `InMemoryRepository<T extends Entity<Integer>>` | Type-safe generic CRUD repository pattern with bounded type parameters |
| **Lambdas & Streams** | `ExchangeService.listBooks`, `analytics` | Streams API: `.filter()`, `.sorted()`, `.collect()`, `groupingBy()`, `partitioningBy()`, `summarizingDouble()` |
| **File I/O** | `CsvUtil`, `NotificationService` | `BufferedWriter`, `BufferedReader`, `Files.newBufferedWriter` for data audit log |

---

### Common Viva Defense Questions

- **Q: Why use `ReentrantLock` in `ExchangeService`?**
  *A:* Multiple HTTP worker threads from `ApiServer` handle concurrent requests. The `ReentrantLock` ensures that approving an exchange or transferring book ownership is strictly atomic and prevents race conditions (e.g. two users approving the same book simultaneously).
- **Q: How does the swap offer work atomically?**
  *A:* When student A swaps book 1 for student B's book 2, the completion transaction reassigns owner IDs for both books simultaneously inside the locked block (or single DB transaction), guaranteeing that either both books change hands or neither does.
- **Q: What is the purpose of the 6-digit Security PIN?**
  *A:* For campus safety and fraud prevention. When a deal is approved, a random 6-digit PIN is generated. Upon meeting at the designated campus safe spot (e.g., Library), the seller inputs the buyer's PIN to verify identity before handing over the textbook.
