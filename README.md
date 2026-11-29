# BookLoop — Student Peer-to-Peer Academic Book Exchange & Resale Marketplace
**B.E. CSE (AI & ML) · 25CSE0202 Programming in Java**

> A full-stack, animated campus platform enabling students to **exchange, swap, or sell used academic textbooks** to classmates across Semesters 1 through 8 with zero middlemen, campus safe-zone handoffs, student trust scores, an AI campus guide, and live digital library integration.

---

## 🌟 Key Capabilities & Features

### 1. 100 Random Unique Academic Textbooks
- Over **100 genuine academic textbooks** spanning Semesters 1 through 8 across:
  - **Computer Science & Engineering** (Java, CLRS Algorithms, OS Dinosaur Book, Networks, Databases, Compilers, Distributed Systems)
  - **Artificial Intelligence & Machine Learning** (Hands-On ML, Bishop PRML, Goodfellow Deep Learning, NLP, Computer Vision, Reinforcement Learning)
  - **Data Science & Analytics** (Python Data Science, Big Data Hadoop & Spark, Statistical Learning)
  - **Mathematics & Statistics** (B.S. Grewal Higher Engineering Math, Linear Algebra Done Right, Discrete Math Rosen, Probability Ross)
  - **Electronics & Communication** (Sedra & Smith Microelectronic Circuits, Morris Mano Digital Design, Signals & Systems Oppenheim)
  - **Electrical Engineering** (Electric Machinery Fitzgerald, Modern Control Systems, Power System Analysis)
  - **Applied Physics & Chemistry** (H.C. Verma Concepts of Physics, Engineering Chemistry Jain & Jain)
  - **Mechanical & Civil Engineering** (Thermodynamics Cengel, Fluid Mechanics Fox, Strength of Mechanics Ramamrutham)
  - **Management, Economics & Ethics** (Engineering Economics, Total Quality Management, Professional Ethics)
- Every book includes genuine **Author Names**, **Course Codes**, **Real ISBN-13s**, **Edition Numbers**, **Highlight Notes**, and **Original MRP vs Resale Savings**.

### 2. LoopBot Campus AI Assistant 🤖
- Floating interactive campus chatbot widget with responsive bubble messages.
- Answers student questions on:
  - *"How does swapping work?"*
  - *"Recommend books for my semester"*
  - *"Where are the safe meetup spots?"*
  - *"How does the 6-digit handoff PIN work?"*
  - *"Find Free Pass books"*
- Interactive quick-prompt chips for 1-click answers.
- Direct command-execution: automatically filters the marketplace or opens modals based on chat queries!

### 3. Smart Search & Personalized Recommendations ✨
- **"✨ Recommend for Me" Button:** Automatically queries the student's logged-in department (e.g. CSE AI & ML) and current semester (e.g. Sem 4), filtering the marketplace to relevant core textbooks with one click.
- **Smart Filter Chips Bar:**
  - `My Syllabus`: Instant filter to current semester syllabus.
  - `Top Savings >60%`: Highlights books with steep discounts.
  - `Mint Condition`: Filters to pristine, like-new books.
  - `Free Pass 🎁`: Textbook giveaway filter (₹0 cost).
  - `Most Popular`: Sorts by highest campus student demand.
  - `1-Click Bundler 📦`: Launches the semester package builder.

### 4. Campus & Global Digital Library 🏛️
- **Live Connected to Open Library (openlibrary.org):**
  - Live API integration querying millions of academic volumes.
  - Displays real book covers, publication years, and authors.
  - **Read Online / Borrow ↗️** links directly to real Open Library pages.
  - Pre-curated quick searches: *AI / ML*, *Operating Systems*, *Algorithms*.
- **3D Flip Campus Digital Reading Pass:**
  - Realistic 3D card with front & back flip animation (`perspective: 1200px`).
  - Student photo avatar, university barcode, roll ID, and semester quota.
  - Interactive "Renew Pass" action with confetti celebration.
  - Active checkout countdown timer with loan extension option.

### 5. Interactive Campus Safe Meetup Zone Map 📍
- Interactive SVG campus map with animated radar pulse pins:
  - 📍 **Central Library — 2nd Floor Reference Desk** (CCTV 24/7 & Guard On-Duty)
  - 📍 **Campus Main Canteen / Cafeteria Foyer** (High student footfall)
  - 📍 **Student Activity Center (SAC) Lounge** (Indoor seating & monitored gates)
  - 📍 **Department of CSE Lab Corridor** (Faculty proctor station)
- Clicking pins updates security information, operational hours, and recommended meeting times.
- 1-Click *"Use This Safe Zone"* pre-fills exchange meetup scheduler.

### 6. 1-Click Semester Syllabus Bundler 📦
- Semester 1 through 8 syllabus package builder.
- Bundles all required textbooks for the chosen semester.
- Shows individual retail prices vs discounted package price.
- Grants an automatic **extra 15% campus bundle package discount**!

### 7. Audio Text-to-Speech (TTS) Narrator 🔊
- Every book card includes a speaker button.
- Reads aloud the textbook title, author, semester, subject, condition, and price using the Web Speech Synthesis API.
- Visual acoustic wave pulse animation while speaking.

### 8. Live Campus Activity Marquee Ticker 📢
- Continuous animated marquee header banner showcasing real-time campus deals.
- Highlights book-for-book swaps, 65% discount deals, free pass giveaways, and library safe zone completions.
- Pauses smoothly on mouse hover.

### 9. 6-Digit PIN Security & Live QR Code Handoff 🛡️
- Atomic exchange protection: deal generates a unique 6-digit PIN.
- Dynamic inline **SVG QR Code** rendered inside the handoff modal.
- Students can scan each other's screens or type the PIN upon physical inspection to finalize deals.

### 10. Complete Student Authentication & Full Feature Suite
- Working **Sign In & Sign Up** with student credentials.
- **In-App Peer-to-Peer Chat & Price Counter-Offers** (instant messaging).
- **Interactive Fair Resale Price Calculator** with sliders for MRP, condition, and highlights.
- **Wishlist & Match Alerts**.
- **Student Karma Points & 5-Star Peer Reviews**.
- **Interactive Confetti Effects** and smooth Dark / Light mode toggle.

---

## 🚀 How to Run the Application

You can run BookLoop in any of the 3 supported modes:

### Option A: VS Code Live Server (Instant Zero-Setup / Recommended for Quick Demo!)
1. Open the `BookLoop` folder in **Visual Studio Code**.
2. Right-click `frontend/index.html` and select **"Open with Live Server"** (runs at `http://127.0.0.1:5500/frontend/index.html`).
3. **Everything works immediately!**
   - BookLoop detects Live Server mode automatically.
   - Built-in persistent client storage provides all 100 books, auth, P2P chat, search recommendations, 3D library card, Open Library live search, map, and chatbot without requiring terminal commands.

### Option B: Standalone Node.js Companion Server
```bash
# Double-click run_node.bat or run in terminal:
node server.js
```
*Open http://localhost:8080 in your browser.*

### Option C: Pure Core Java Backend
```bash
# Double-click run.bat (Windows) or run.sh (Linux/Mac):
build.bat
run.bat
```
*Open http://localhost:8080 in your browser.*

---

## 📁 Project Structure

```
BookLoop/
├── backend/
│   ├── src/bookloop/
│   │   ├── model/         # Book, Student, Person, ExchangeRequest, ChatMessage, Review, MeetupInfo
│   │   ├── repo/          # Repository interfaces, InMemory stores, and JDBC DAO implementations
│   │   ├── service/       # ExchangeService (business logic, ReentrantLock, Streams, filters)
│   │   ├── web/           # ApiServer (JDK HttpServer + ThreadPool)
│   │   ├── util/          # Json parser/serializer, Validator, CsvUtil
│   │   ├── exception/     # BookUnavailableException, DuplicateBookException, InvalidExchangeException
│   │   ├── Main.java      # Application entry point
│   │   └── Seed.java      # 100 academic books, students, chats, and reviews
│   └── schema.sql         # Complete MySQL / MariaDB database schema
├── frontend/
│   ├── index.html         # Modern layout: Chatbot, 3D Library, Safe Map, Bundler, Ticker, Modals
│   ├── styles.css         # Glassmorphic CSS, 3D card flips, radar map pins, dark/light theme
│   └── app.js             # 100 books seed, LoopBot chatbot, Open Library API, TTS Audio, PIN QR
├── server.js              # Standalone Node.js server with all 100 books (zero dependencies)
├── build.bat              # Windows Java compilation script
├── run.bat                # Windows Java launch script
├── run.sh                 # Linux/macOS Java launch script
├── run_node.bat           # Windows Node.js quick launcher
├── VIVA.md                # Viva defense cheat sheet, syllabus pillars & common Q&As
└── README.md              # Project documentation
```

---

## 🎓 Academic Alignment (25CSE0202)
- **OOP Pillars:** Encapsulation (`Book`, `Student`), Inheritance (`Student extends Person`), Polymorphism (Repository interfaces), Abstraction (`ListingType`, `BookCondition`).
- **Collections & Streams:** Filter by Semester, Subject, Price, and Author via Java Streams (`.filter()`, `.sorted()`, `.collect()`).
- **Thread Safety:** Atomic deal finalization guarded by `ReentrantLock`.
- **Custom Exceptions:** `BookUnavailableException`, `DuplicateBookException`, `InvalidExchangeException`.
- **RESTful Endpoints:** Standard JSON API built on JDK's built-in `HttpServer`.
