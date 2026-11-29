// BookLoop Companion Node.js Server (Zero dependencies)
// Provides instant full-featured fallback or quick-run alongside the Java JDK 17+ backend.

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 8080;
const WEB_ROOT = path.join(__dirname, 'frontend');

// In-memory data store seeded identically to Seed.java
let students = [
  { id: 1, name: "Aarav Sharma", email: "aarav@campus.edu", department: "CSE (AI & ML)", semester: 4, studentIdNum: "2023AIM012", password: "password123", karma: 35, rating: 4.9, reviewsCount: 5, badges: ["Verified Student", "Top Rated"], wishlist: [5, 9] },
  { id: 2, name: "Meera Kapoor", email: "meera@campus.edu", department: "ECE", semester: 3, studentIdNum: "2024ECE034", password: "password123", karma: 25, rating: 4.8, reviewsCount: 4, badges: ["Verified Student", "Quick Responder"], wishlist: [4] },
  { id: 3, name: "Rohan Verma", email: "rohan@campus.edu", department: "CSE", semester: 5, studentIdNum: "2023CSE045", password: "password123", karma: 40, rating: 5.0, reviewsCount: 8, badges: ["Academic Hero", "Top Exchanger"], wishlist: [] },
  { id: 4, name: "Isha Gill", email: "isha@campus.edu", department: "Mathematics", semester: 2, studentIdNum: "2025MAT008", password: "password123", karma: 20, rating: 4.7, reviewsCount: 3, badges: ["Verified Student"], wishlist: [] },
  { id: 5, name: "Kabir Singh", email: "kabir@campus.edu", department: "Mechanical", semester: 6, studentIdNum: "2022MEC091", password: "password123", karma: 18, rating: 4.6, reviewsCount: 3, badges: ["Verified Student"], wishlist: [] },
  { id: 6, name: "Nisha Rao", email: "nisha@campus.edu", department: "CSE (AI & ML)", semester: 3, studentIdNum: "2024AIM019", password: "password123", karma: 30, rating: 4.9, reviewsCount: 6, badges: ["Verified Student"], wishlist: [] }
];

let bookSeq = 100;
let books = [
  {
    "id": 1,
    "title": "Java: The Complete Reference",
    "author": "Herbert Schildt",
    "course": "25CSE0202",
    "subject": "Computer Science",
    "semester": 3,
    "price": 290,
    "originalPrice": 795,
    "discountPercent": 64,
    "edition": "12th Edition",
    "isbn": "9781260440232",
    "conditionNotes": "Clean pages, sticky tabs for OOP formulas",
    "highlightLevel": "NONE",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "java",
      "oop",
      "streams"
    ]
  },
  {
    "id": 2,
    "title": "Introduction to Algorithms (CLRS)",
    "author": "Cormen, Leiserson, Rivest",
    "course": "25CSE0301",
    "subject": "Computer Science",
    "semester": 3,
    "price": 450,
    "originalPrice": 1150,
    "discountPercent": 61,
    "edition": "4th International Ed",
    "isbn": "9780262046305",
    "conditionNotes": "Hardcover, immaculate condition",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 3,
    "available": true,
    "tags": [
      "algorithms",
      "dsa",
      "graphs"
    ]
  },
  {
    "id": 3,
    "title": "Operating System Concepts",
    "author": "Silberschatz, Galvin, Gagne",
    "course": "25CSE0304",
    "subject": "Computer Science",
    "semester": 4,
    "price": 260,
    "originalPrice": 725,
    "discountPercent": 64,
    "edition": "10th Dinosaur Ed",
    "isbn": "9781118063330",
    "conditionNotes": "Threads & scheduling highlighted",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "os",
      "threads",
      "virtual-memory"
    ]
  },
  {
    "id": 4,
    "title": "Database System Concepts",
    "author": "Silberschatz, Korth, Sudarshan",
    "course": "25CSE0305",
    "subject": "Computer Science",
    "semester": 4,
    "price": 0,
    "originalPrice": 680,
    "discountPercent": 100,
    "edition": "7th Edition",
    "isbn": "9780078022159",
    "conditionNotes": "Given away for junior students, SQL annotated",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "FREE_PASS",
    "typeLabel": "Free pass",
    "ownerId": 6,
    "available": true,
    "tags": [
      "sql",
      "normalization",
      "transactions"
    ]
  },
  {
    "id": 5,
    "title": "Effective Java Best Practices",
    "author": "Joshua Bloch",
    "course": "25CSE0202",
    "subject": "Computer Science",
    "semester": 4,
    "price": 210,
    "originalPrice": 520,
    "discountPercent": 60,
    "edition": "3rd Edition",
    "isbn": "9780134685991",
    "conditionNotes": "Pristine copy, zero marks",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 3,
    "available": true,
    "tags": [
      "java",
      "best-practices",
      "patterns"
    ]
  },
  {
    "id": 6,
    "title": "Computer Networking: A Top-Down Approach",
    "author": "James Kurose, Keith Ross",
    "course": "25CSE0402",
    "subject": "Computer Science",
    "semester": 5,
    "price": 330,
    "originalPrice": 810,
    "discountPercent": 59,
    "edition": "8th Edition",
    "isbn": "9780136681557",
    "conditionNotes": "Wireshark lab annotations included",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 2,
    "available": true,
    "tags": [
      "networking",
      "tcp",
      "http"
    ]
  },
  {
    "id": 7,
    "title": "Compilers: Principles, Techniques, and Tools",
    "author": "Aho, Lam, Sethi, Ullman",
    "course": "25CSE0501",
    "subject": "Computer Science",
    "semester": 6,
    "price": 380,
    "originalPrice": 950,
    "discountPercent": 60,
    "edition": "2nd Dragon Book Ed",
    "isbn": "9780321486813",
    "conditionNotes": "Lex and Yacc chapter annotated",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "compilers",
      "parsing",
      "grammar"
    ]
  },
  {
    "id": 8,
    "title": "Modern Operating Systems",
    "author": "Andrew S. Tanenbaum, Herbert Bos",
    "course": "25CSE0502",
    "subject": "Computer Science",
    "semester": 5,
    "price": 320,
    "originalPrice": 890,
    "discountPercent": 64,
    "edition": "4th Edition",
    "isbn": "9780133591620",
    "conditionNotes": "Includes process synchronization notes",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "os",
      "concurrency",
      "kernel"
    ]
  },
  {
    "id": 9,
    "title": "Computer Organization and Design",
    "author": "David Patterson, John Hennessy",
    "course": "25CSE0403",
    "subject": "Computer Science",
    "semester": 4,
    "price": 340,
    "originalPrice": 880,
    "discountPercent": 61,
    "edition": "RISC-V Edition",
    "isbn": "9780128122754",
    "conditionNotes": "Clean architecture diagrams",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "risc-v",
      "pipelining",
      "cpu"
    ]
  },
  {
    "id": 10,
    "title": "Structure and Interpretation of Computer Programs",
    "author": "Harold Abelson, Gerald Jay Sussman",
    "course": "25CSE0101",
    "subject": "Computer Science",
    "semester": 2,
    "price": 280,
    "originalPrice": 750,
    "discountPercent": 63,
    "edition": "2nd Edition",
    "isbn": "9780262510875",
    "conditionNotes": "Scheme & functional programming exercises",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "lisp",
      "functional",
      "recursion"
    ]
  },
  {
    "id": 11,
    "title": "Computer Networks",
    "author": "Andrew S. Tanenbaum, David J. Wetherall",
    "course": "25CSE0503",
    "subject": "Computer Science",
    "semester": 5,
    "price": 290,
    "originalPrice": 820,
    "discountPercent": 65,
    "edition": "5th Edition",
    "isbn": "9780132126953",
    "conditionNotes": "Layer architecture notes flagged",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "routing",
      "ethernet",
      "tcp"
    ]
  },
  {
    "id": 12,
    "title": "Clean Code: Agile Software Craftsmanship",
    "author": "Robert C. Martin",
    "course": "25CSE0302",
    "subject": "Computer Science",
    "semester": 3,
    "price": 270,
    "originalPrice": 650,
    "discountPercent": 58,
    "edition": "1st Edition",
    "isbn": "9780132350884",
    "conditionNotes": "Refactoring rules highlighted",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 1,
    "available": true,
    "tags": [
      "clean-code",
      "refactoring",
      "agile"
    ]
  },
  {
    "id": 13,
    "title": "Design Patterns: Reusable Object-Oriented Software",
    "author": "Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides",
    "course": "25CSE0504",
    "subject": "Computer Science",
    "semester": 5,
    "price": 360,
    "originalPrice": 920,
    "discountPercent": 61,
    "edition": "1st Edition",
    "isbn": "9780201633610",
    "conditionNotes": "Classic GoF design pattern book",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "patterns",
      "architecture",
      "oop"
    ]
  },
  {
    "id": 14,
    "title": "The C Programming Language",
    "author": "Brian W. Kernighan, Dennis M. Ritchie",
    "course": "25CSE0102",
    "subject": "Computer Science",
    "semester": 1,
    "price": 150,
    "originalPrice": 400,
    "discountPercent": 63,
    "edition": "2nd Edition",
    "isbn": "9780131103627",
    "conditionNotes": "Pointers & memory chapters underlined",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 4,
    "available": true,
    "tags": [
      "c",
      "pointers",
      "memory"
    ]
  },
  {
    "id": 15,
    "title": "C++ Primer",
    "author": "Stanley B. Lippman, Josée Lajoie, Barbara E. Moo",
    "course": "25CSE0203",
    "subject": "Computer Science",
    "semester": 2,
    "price": 310,
    "originalPrice": 850,
    "discountPercent": 64,
    "edition": "5th Edition",
    "isbn": "9780321714114",
    "conditionNotes": "STL container reference bookmarks",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "cpp",
      "stl",
      "templates"
    ]
  },
  {
    "id": 16,
    "title": "Artificial Intelligence: A Modern Approach",
    "author": "Stuart Russell, Peter Norvig",
    "course": "25CSE0505",
    "subject": "Computer Science",
    "semester": 5,
    "price": 490,
    "originalPrice": 1200,
    "discountPercent": 59,
    "edition": "4th Global Edition",
    "isbn": "9780134610993",
    "conditionNotes": "Search & heuristic notes included",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 6,
    "available": true,
    "tags": [
      "ai",
      "search",
      "agents"
    ]
  },
  {
    "id": 17,
    "title": "Automata and Computability",
    "author": "Dexter C. Kozen",
    "course": "25CSE0506",
    "subject": "Computer Science",
    "semester": 5,
    "price": 240,
    "originalPrice": 600,
    "discountPercent": 60,
    "edition": "1st Edition",
    "isbn": "9780387949079",
    "conditionNotes": "Turing machine proofs annotated",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "automata",
      "turing",
      "grammars"
    ]
  },
  {
    "id": 18,
    "title": "Introduction to the Theory of Computation",
    "author": "Michael Sipser",
    "course": "25CSE0507",
    "subject": "Computer Science",
    "semester": 5,
    "price": 340,
    "originalPrice": 850,
    "discountPercent": 60,
    "edition": "3rd Edition",
    "isbn": "9781133187790",
    "conditionNotes": "Undecidability proofs flagged",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 1,
    "available": true,
    "tags": [
      "computation",
      "complexity",
      "np"
    ]
  },
  {
    "id": 19,
    "title": "Distributed Systems: Principles and Paradigms",
    "author": "Andrew S. Tanenbaum, Maarten van Steen",
    "course": "25CSE0601",
    "subject": "Computer Science",
    "semester": 6,
    "price": 320,
    "originalPrice": 820,
    "discountPercent": 61,
    "edition": "3rd Edition",
    "isbn": "9781530287598",
    "conditionNotes": "Raft & consensus diagrams clean",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "distributed",
      "consensus",
      "rpc"
    ]
  },
  {
    "id": 20,
    "title": "Software Engineering: A Practitioner Approach",
    "author": "Roger S. Pressman, Bruce R. Maxim",
    "course": "25CSE0508",
    "subject": "Computer Science",
    "semester": 5,
    "price": 290,
    "originalPrice": 780,
    "discountPercent": 63,
    "edition": "9th Edition",
    "isbn": "9781259872976",
    "conditionNotes": "Agile & DevOps chapters highlighted",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "software-eng",
      "agile",
      "scrum"
    ]
  },
  {
    "id": 21,
    "title": "Cryptography and Network Security",
    "author": "William Stallings",
    "course": "25CSE0602",
    "subject": "Computer Science",
    "semester": 6,
    "price": 310,
    "originalPrice": 790,
    "discountPercent": 61,
    "edition": "7th Edition",
    "isbn": "9780134444284",
    "conditionNotes": "RSA & AES algorithms annotated",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 6,
    "available": true,
    "tags": [
      "crypto",
      "rsa",
      "security"
    ]
  },
  {
    "id": 22,
    "title": "Data Structures and Algorithm Analysis in C++",
    "author": "Mark Allen Weiss",
    "course": "25CSE0303",
    "subject": "Computer Science",
    "semester": 3,
    "price": 280,
    "originalPrice": 720,
    "discountPercent": 61,
    "edition": "4th Edition",
    "isbn": "9780132847377",
    "conditionNotes": "Binary trees & hash table notes",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "dsa",
      "trees",
      "cpp"
    ]
  },
  {
    "id": 23,
    "title": "Web Technologies: HTML, JAVASCRIPT, PHP, Java",
    "author": "Uttam K. Roy",
    "course": "25CSE0404",
    "subject": "Computer Science",
    "semester": 4,
    "price": 220,
    "originalPrice": 560,
    "discountPercent": 61,
    "edition": "1st Edition",
    "isbn": "9780198066224",
    "conditionNotes": "Full stack project cheat sheets",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "html",
      "js",
      "fullstack"
    ]
  },
  {
    "id": 24,
    "title": "Cloud Computing: Concepts, Technology & Architecture",
    "author": "Thomas Erl, Zaigham Mahmood, Richardo Puttini",
    "course": "25CSE0701",
    "subject": "Computer Science",
    "semester": 7,
    "price": 350,
    "originalPrice": 890,
    "discountPercent": 61,
    "edition": "1st Edition",
    "isbn": "9780133387520",
    "conditionNotes": "AWS & microservices architecture",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 3,
    "available": true,
    "tags": [
      "cloud",
      "aws",
      "docker"
    ]
  },
  {
    "id": 25,
    "title": "Designing Data-Intensive Applications",
    "author": "Martin Kleppmann",
    "course": "25CSE0702",
    "subject": "Computer Science",
    "semester": 7,
    "price": 420,
    "originalPrice": 1050,
    "discountPercent": 60,
    "edition": "1st Edition",
    "isbn": "9781449373320",
    "conditionNotes": "Pristine copy, partitioning & indexing",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "database",
      "kafka",
      "scalability"
    ]
  },
  {
    "id": 26,
    "title": "Cybersecurity Essentials",
    "author": "Charles J. Brooks, Christopher Grow",
    "course": "25CSE0603",
    "subject": "Computer Science",
    "semester": 6,
    "price": 260,
    "originalPrice": 680,
    "discountPercent": 62,
    "edition": "1st Edition",
    "isbn": "9781119362395",
    "conditionNotes": "Threat modeling & firewall practice",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "cyber",
      "firewall",
      "security"
    ]
  },
  {
    "id": 27,
    "title": "Computer Graphics: Principles and Practice",
    "author": "John F. Hughes, Andries van Dam",
    "course": "25CSE0604",
    "subject": "Computer Science",
    "semester": 6,
    "price": 370,
    "originalPrice": 980,
    "discountPercent": 62,
    "edition": "3rd Edition",
    "isbn": "9780321399526",
    "conditionNotes": "Shader & 3D projection formulas",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "graphics",
      "opengl",
      "shaders"
    ]
  },
  {
    "id": 28,
    "title": "Information Retrieval: Search Engines in Practice",
    "author": "Bruce Croft, Donald Metzler, Trevor Strohman",
    "course": "25CSE0703",
    "subject": "Computer Science",
    "semester": 7,
    "price": 310,
    "originalPrice": 820,
    "discountPercent": 62,
    "edition": "1st Edition",
    "isbn": "9780136072249",
    "conditionNotes": "TF-IDF & PageRank formulas flagged",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 2,
    "available": true,
    "tags": [
      "search",
      "nlp",
      "pagerank"
    ]
  },
  {
    "id": 29,
    "title": "Unix Network Programming Vol 1",
    "author": "W. Richard Stevens, Bill Fenner",
    "course": "25CSE0605",
    "subject": "Computer Science",
    "semester": 6,
    "price": 330,
    "originalPrice": 880,
    "discountPercent": 63,
    "edition": "3rd Edition",
    "isbn": "9780131411555",
    "conditionNotes": "Socket programming examples marked",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 6,
    "available": true,
    "tags": [
      "unix",
      "sockets",
      "tcp"
    ]
  },
  {
    "id": 30,
    "title": "Head First Design Patterns",
    "author": "Eric Freeman, Elisabeth Robson",
    "course": "25CSE0405",
    "subject": "Computer Science",
    "semester": 4,
    "price": 300,
    "originalPrice": 750,
    "discountPercent": 60,
    "edition": "2nd Edition",
    "isbn": "9781492078005",
    "conditionNotes": "Illustrated visual patterns guide",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 1,
    "available": true,
    "tags": [
      "patterns",
      "oop",
      "java"
    ]
  },
  {
    "id": 31,
    "title": "Hands-On Machine Learning with Scikit-Learn",
    "author": "Aurélien Géron",
    "course": "25AIM0302",
    "subject": "AI & ML",
    "semester": 5,
    "price": 380,
    "originalPrice": 990,
    "discountPercent": 62,
    "edition": "3rd Edition",
    "isbn": "9781098125974",
    "conditionNotes": "Pristine, Jupyter notes included",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "python",
      "scikit",
      "ml"
    ]
  },
  {
    "id": 32,
    "title": "Pattern Recognition and Machine Learning",
    "author": "Christopher M. Bishop",
    "course": "25AIM0401",
    "subject": "AI & ML",
    "semester": 6,
    "price": 350,
    "originalPrice": 920,
    "discountPercent": 62,
    "edition": "1st Edition",
    "isbn": "9780387310732",
    "conditionNotes": "Bayesian formula sheet included",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BORROW",
    "typeLabel": "Borrow",
    "ownerId": 6,
    "available": true,
    "tags": [
      "bayesian",
      "probability",
      "ml"
    ]
  },
  {
    "id": 33,
    "title": "Deep Learning MIT Press",
    "author": "Ian Goodfellow, Yoshua Bengio, Aaron Courville",
    "course": "25AIM0501",
    "subject": "AI & ML",
    "semester": 7,
    "price": 0,
    "originalPrice": 850,
    "discountPercent": 100,
    "edition": "1st Edition",
    "isbn": "9780262035613",
    "conditionNotes": "Handed down to next year cohort",
    "highlightLevel": "LIGHT",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "FREE_PASS",
    "typeLabel": "Free pass",
    "ownerId": 6,
    "available": true,
    "tags": [
      "neural-nets",
      "deep",
      "cnn"
    ]
  },
  {
    "id": 34,
    "title": "Machine Learning",
    "author": "Tom M. Mitchell",
    "course": "25AIM0502",
    "subject": "AI & ML",
    "semester": 5,
    "price": 230,
    "originalPrice": 620,
    "discountPercent": 63,
    "edition": "1st Edition",
    "isbn": "9780070428072",
    "conditionNotes": "Decision trees & concept learning notes",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "ml",
      "trees",
      "concept"
    ]
  },
  {
    "id": 35,
    "title": "Reinforcement Learning: An Introduction",
    "author": "Richard S. Sutton, Andrew G. Barto",
    "course": "25AIM0701",
    "subject": "AI & ML",
    "semester": 7,
    "price": 390,
    "originalPrice": 980,
    "discountPercent": 60,
    "edition": "2nd Edition",
    "isbn": "9780262039246",
    "conditionNotes": "Q-learning & Bellman equations flagged",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "rl",
      "q-learning",
      "markov"
    ]
  },
  {
    "id": 36,
    "title": "Speech and Language Processing (NLP)",
    "author": "Dan Jurafsky, James H. Martin",
    "course": "25AIM0601",
    "subject": "AI & ML",
    "semester": 6,
    "price": 410,
    "originalPrice": 1050,
    "discountPercent": 61,
    "edition": "3rd Draft Edition",
    "isbn": "9780131873216",
    "conditionNotes": "Word embeddings & transformers guide",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 2,
    "available": true,
    "tags": [
      "nlp",
      "bert",
      "transformers"
    ]
  },
  {
    "id": 37,
    "title": "Computer Vision: Algorithms and Applications",
    "author": "Richard Szeliski",
    "course": "25AIM0602",
    "subject": "AI & ML",
    "semester": 6,
    "price": 360,
    "originalPrice": 940,
    "discountPercent": 62,
    "edition": "2nd Edition",
    "isbn": "9783030343712",
    "conditionNotes": "Feature detection & optical flow notes",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 6,
    "available": true,
    "tags": [
      "cv",
      "edge-detect",
      "features"
    ]
  },
  {
    "id": 38,
    "title": "Probabilistic Graphical Models",
    "author": "Daphne Koller, Nir Friedman",
    "course": "25AIM0702",
    "subject": "AI & ML",
    "semester": 7,
    "price": 440,
    "originalPrice": 1150,
    "discountPercent": 62,
    "edition": "1st Edition",
    "isbn": "9780262013192",
    "conditionNotes": "Bayesian networks proof references",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "bayesian",
      "pgm",
      "inference"
    ]
  },
  {
    "id": 39,
    "title": "Python for Data Analysis",
    "author": "Wes McKinney",
    "course": "25AIM0303",
    "subject": "Data Science",
    "semester": 3,
    "price": 260,
    "originalPrice": 680,
    "discountPercent": 62,
    "edition": "3rd Edition",
    "isbn": "9781098104030",
    "conditionNotes": "Creator of Pandas handbook, clean",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 1,
    "available": true,
    "tags": [
      "pandas",
      "numpy",
      "python"
    ]
  },
  {
    "id": 40,
    "title": "Data Mining: Concepts and Techniques",
    "author": "Jiawei Han, Micheline Kamber, Jian Pei",
    "course": "25AIM0603",
    "subject": "Data Science",
    "semester": 6,
    "price": 310,
    "originalPrice": 820,
    "discountPercent": 62,
    "edition": "3rd Edition",
    "isbn": "9780123814791",
    "conditionNotes": "Clustering & Apriori association rules",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "mining",
      "clustering",
      "apriori"
    ]
  },
  {
    "id": 41,
    "title": "Neural Networks and Learning Machines",
    "author": "Simon Haykin",
    "course": "25AIM0604",
    "subject": "AI & ML",
    "semester": 6,
    "price": 330,
    "originalPrice": 890,
    "discountPercent": 63,
    "edition": "3rd Edition",
    "isbn": "9780131471399",
    "conditionNotes": "Backpropagation mathematics annotated",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 6,
    "available": true,
    "tags": [
      "neural",
      "perceptron",
      "mlp"
    ]
  },
  {
    "id": 42,
    "title": "Foundations of Data Science",
    "author": "Avrim Blum, John Hopcroft, Ravindran Kannan",
    "course": "25AIM0402",
    "subject": "Data Science",
    "semester": 4,
    "price": 290,
    "originalPrice": 750,
    "discountPercent": 61,
    "edition": "1st Edition",
    "isbn": "9781108485067",
    "conditionNotes": "SVD & high-dimensional geometry clean",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 2,
    "available": true,
    "tags": [
      "svd",
      "geometry",
      "math"
    ]
  },
  {
    "id": 43,
    "title": "Deep Learning for Computer Vision with PyTorch",
    "author": "Rajalingappaa Shanmugamani",
    "course": "25AIM0703",
    "subject": "AI & ML",
    "semester": 7,
    "price": 340,
    "originalPrice": 840,
    "discountPercent": 60,
    "edition": "1st Edition",
    "isbn": "9781788295628",
    "conditionNotes": "YOLO & ResNet code examples included",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "pytorch",
      "resnet",
      "yolo"
    ]
  },
  {
    "id": 44,
    "title": "Natural Language Processing with Transformers",
    "author": "Lewis Tunstall, Leandro von Werra",
    "course": "25AIM0704",
    "subject": "AI & ML",
    "semester": 7,
    "price": 430,
    "originalPrice": 1100,
    "discountPercent": 61,
    "edition": "1st Edition",
    "isbn": "9781098103248",
    "conditionNotes": "Hugging Face official textbook, mint",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 3,
    "available": true,
    "tags": [
      "huggingface",
      "bert",
      "gpt"
    ]
  },
  {
    "id": 45,
    "title": "Mathematics for Machine Learning",
    "author": "Marc Peter Deisenroth, A. Aldo Faisal",
    "course": "25AIM0403",
    "subject": "AI & ML",
    "semester": 4,
    "price": 320,
    "originalPrice": 820,
    "discountPercent": 61,
    "edition": "1st Edition",
    "isbn": "9781108455145",
    "conditionNotes": "Matrix calculus & vector norms flagged",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "calculus",
      "linear-algebra",
      "ml"
    ]
  },
  {
    "id": 46,
    "title": "Generative Deep Learning: Teaching Machines to Paint",
    "author": "David Foster",
    "course": "25AIM0801",
    "subject": "AI & ML",
    "semester": 8,
    "price": 450,
    "originalPrice": 1180,
    "discountPercent": 62,
    "edition": "2nd Edition",
    "isbn": "9781098134181",
    "conditionNotes": "Diffusion models & GANs, pristine copy",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 1,
    "available": true,
    "tags": [
      "gan",
      "diffusion",
      "generative"
    ]
  },
  {
    "id": 47,
    "title": "Deep Reinforcement Learning Hands-On",
    "author": "Maxim Lapan",
    "course": "25AIM0802",
    "subject": "AI & ML",
    "semester": 8,
    "price": 380,
    "originalPrice": 950,
    "discountPercent": 60,
    "edition": "2nd Edition",
    "isbn": "9781888295629",
    "conditionNotes": "Atari & robotics PyTorch implementations",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 6,
    "available": true,
    "tags": [
      "rl",
      "dqn",
      "actor-critic"
    ]
  },
  {
    "id": 48,
    "title": "AI: The Basics",
    "author": "Kevin Warwick",
    "course": "25AIM0304",
    "subject": "AI & ML",
    "semester": 3,
    "price": 160,
    "originalPrice": 420,
    "discountPercent": 62,
    "edition": "2nd Edition",
    "isbn": "9780415518291",
    "conditionNotes": "Easy intro to robotics and cybernetics",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "ai",
      "robotics",
      "overview"
    ]
  },
  {
    "id": 49,
    "title": "Higher Engineering Mathematics",
    "author": "B. S. Grewal",
    "course": "25MAT0101",
    "subject": "Mathematics",
    "semester": 1,
    "price": 0,
    "originalPrice": 650,
    "discountPercent": 100,
    "edition": "44th Edition",
    "isbn": "9788193328491",
    "conditionNotes": "Pencil notes on calculus formulas",
    "highlightLevel": "LIGHT",
    "condition": "WORN",
    "conditionLabel": "Well loved",
    "type": "FREE_PASS",
    "typeLabel": "Free pass",
    "ownerId": 4,
    "available": true,
    "tags": [
      "calculus",
      "first-year",
      "derivatives"
    ]
  },
  {
    "id": 50,
    "title": "Linear Algebra Done Right",
    "author": "Sheldon Axler",
    "course": "25MAT0204",
    "subject": "Mathematics",
    "semester": 3,
    "price": 220,
    "originalPrice": 620,
    "discountPercent": 65,
    "edition": "3rd Edition",
    "isbn": "9783319110790",
    "conditionNotes": "Underlined theorem statements, very neat",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "vectors",
      "matrices",
      "spaces"
    ]
  },
  {
    "id": 51,
    "title": "Advanced Engineering Mathematics",
    "author": "Erwin Kreyszig",
    "course": "25MAT0201",
    "subject": "Mathematics",
    "semester": 2,
    "price": 350,
    "originalPrice": 920,
    "discountPercent": 62,
    "edition": "10th Edition",
    "isbn": "9780470458365",
    "conditionNotes": "Fourier transform notes attached",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 2,
    "available": true,
    "tags": [
      "fourier",
      "laplace",
      "pde"
    ]
  },
  {
    "id": 52,
    "title": "Calculus: Early Transcendentals",
    "author": "James Stewart",
    "course": "25MAT0102",
    "subject": "Mathematics",
    "semester": 1,
    "price": 310,
    "originalPrice": 850,
    "discountPercent": 64,
    "edition": "8th Edition",
    "isbn": "9781285741550",
    "conditionNotes": "Multivariable integration bookmarks",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "calculus",
      "integrals",
      "series"
    ]
  },
  {
    "id": 53,
    "title": "Introduction to Probability and Statistics for Engineers",
    "author": "Sheldon M. Ross",
    "course": "25MAT0301",
    "subject": "Mathematics",
    "semester": 3,
    "price": 290,
    "originalPrice": 780,
    "discountPercent": 63,
    "edition": "5th Edition",
    "isbn": "9780123948113",
    "conditionNotes": "Poisson & normal distribution highlighted",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "probability",
      "statistics",
      "poisson"
    ]
  },
  {
    "id": 54,
    "title": "Discrete Mathematics and Its Applications",
    "author": "Kenneth H. Rosen",
    "course": "25MAT0302",
    "subject": "Mathematics",
    "semester": 3,
    "price": 330,
    "originalPrice": 890,
    "discountPercent": 63,
    "edition": "8th Edition",
    "isbn": "9781259676512",
    "conditionNotes": "Combinatorics & recurrence relations clean",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 3,
    "available": true,
    "tags": [
      "discrete",
      "graphs",
      "logic"
    ]
  },
  {
    "id": 55,
    "title": "Differential Equations and Linear Algebra",
    "author": "Gilbert Strang",
    "course": "25MAT0202",
    "subject": "Mathematics",
    "semester": 2,
    "price": 280,
    "originalPrice": 750,
    "discountPercent": 63,
    "edition": "1st Edition",
    "isbn": "9780980232790",
    "conditionNotes": "Eigenvalue decomposition notes",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "ode",
      "eigenvalues",
      "matrices"
    ]
  },
  {
    "id": 56,
    "title": "Numerical Methods for Engineers",
    "author": "Steven C. Chapra, Raymond P. Canale",
    "course": "25MAT0401",
    "subject": "Mathematics",
    "semester": 4,
    "price": 300,
    "originalPrice": 820,
    "discountPercent": 63,
    "edition": "7th Edition",
    "isbn": "9780073397924",
    "conditionNotes": "Runge-Kutta & Newton-Raphson practice",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "numerical",
      "root-finding",
      "matlab"
    ]
  },
  {
    "id": 57,
    "title": "Introductory Combinatorics",
    "author": "Richard A. Brualdi",
    "course": "25MAT0303",
    "subject": "Mathematics",
    "semester": 3,
    "price": 240,
    "originalPrice": 650,
    "discountPercent": 63,
    "edition": "5th Edition",
    "isbn": "9780136020400",
    "conditionNotes": "Pigeonhole principle & permutations",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 4,
    "available": true,
    "tags": [
      "combinatorics",
      "counting",
      "permutations"
    ]
  },
  {
    "id": 58,
    "title": "Complex Variables and Applications",
    "author": "James Ward Brown, Ruel V. Churchill",
    "course": "25MAT0402",
    "subject": "Mathematics",
    "semester": 4,
    "price": 260,
    "originalPrice": 710,
    "discountPercent": 63,
    "edition": "9th Edition",
    "isbn": "9780073383170",
    "conditionNotes": "Residue theorem formulas marked",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "complex",
      "residue",
      "conformal"
    ]
  },
  {
    "id": 59,
    "title": "Linear Algebra and Its Applications",
    "author": "David C. Lay, Steven R. Lay",
    "course": "25MAT0203",
    "subject": "Mathematics",
    "semester": 2,
    "price": 270,
    "originalPrice": 730,
    "discountPercent": 63,
    "edition": "5th Edition",
    "isbn": "9780321982384",
    "conditionNotes": "Vector spaces and orthogonality exercises",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "linear",
      "orthogonality",
      "gram-schmidt"
    ]
  },
  {
    "id": 60,
    "title": "A First Course in Probability",
    "author": "Sheldon M. Ross",
    "course": "25MAT0304",
    "subject": "Mathematics",
    "semester": 3,
    "price": 230,
    "originalPrice": 600,
    "discountPercent": 62,
    "edition": "9th Edition",
    "isbn": "9780321794772",
    "conditionNotes": "Conditional probability examples tagged",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 6,
    "available": true,
    "tags": [
      "probability",
      "bayes",
      "random-vars"
    ]
  },
  {
    "id": 61,
    "title": "Graph Theory with Applications",
    "author": "J. A. Bondy, U. S. R. Murty",
    "course": "25MAT0403",
    "subject": "Mathematics",
    "semester": 4,
    "price": 210,
    "originalPrice": 550,
    "discountPercent": 62,
    "edition": "1st Edition",
    "isbn": "9780333177914",
    "conditionNotes": "Eulerian & Hamiltonian graphs proofs",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "graphs",
      "trees",
      "planar"
    ]
  },
  {
    "id": 62,
    "title": "Probability, Random Variables and Stochastic Processes",
    "author": "Athanasios Papoulis, S. Unnikrishna Pillai",
    "course": "25MAT0404",
    "subject": "Mathematics",
    "semester": 4,
    "price": 340,
    "originalPrice": 920,
    "discountPercent": 63,
    "edition": "4th Edition",
    "isbn": "9780071226615",
    "conditionNotes": "Markov chains & power spectral density",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "stochastic",
      "markov",
      "spectral"
    ]
  },
  {
    "id": 63,
    "title": "Elementary Number Theory",
    "author": "David M. Burton",
    "course": "25MAT0305",
    "subject": "Mathematics",
    "semester": 3,
    "price": 250,
    "originalPrice": 680,
    "discountPercent": 63,
    "edition": "7th Edition",
    "isbn": "9780073383149",
    "conditionNotes": "Fermat & modular arithmetic theorems",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 4,
    "available": true,
    "tags": [
      "number-theory",
      "fermat",
      "primes"
    ]
  },
  {
    "id": 64,
    "title": "Topology",
    "author": "James R. Munkres",
    "course": "25MAT0501",
    "subject": "Mathematics",
    "semester": 5,
    "price": 320,
    "originalPrice": 860,
    "discountPercent": 63,
    "edition": "2nd Edition",
    "isbn": "9780131816299",
    "conditionNotes": "Compactness & metric spaces notes",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "topology",
      "compact",
      "metric"
    ]
  },
  {
    "id": 65,
    "title": "Digital Design with Verilog HDL",
    "author": "M. Morris Mano, Michael D. Ciletti",
    "course": "25ECE0201",
    "subject": "Electronics",
    "semester": 3,
    "price": 190,
    "originalPrice": 550,
    "discountPercent": 65,
    "edition": "5th Edition",
    "isbn": "9780131989245",
    "conditionNotes": "Clean layout, solved K-map diagrams included",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "logic",
      "verilog",
      "circuits"
    ]
  },
  {
    "id": 66,
    "title": "Microelectronic Circuits",
    "author": "Adel S. Sedra, Kenneth C. Smith",
    "course": "25ECE0302",
    "subject": "Electronics",
    "semester": 4,
    "price": 310,
    "originalPrice": 890,
    "discountPercent": 65,
    "edition": "7th Edition",
    "isbn": "9780199339136",
    "conditionNotes": "Lab diagrams flagged with bookmarks",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "BORROW",
    "typeLabel": "Borrow",
    "ownerId": 2,
    "available": true,
    "tags": [
      "analog",
      "transistors",
      "amplifiers"
    ]
  },
  {
    "id": 67,
    "title": "Electronic Devices and Circuit Theory",
    "author": "Robert L. Boylestad, Louis Nashelsky",
    "course": "25ECE0301",
    "subject": "Electronics",
    "semester": 3,
    "price": 280,
    "originalPrice": 750,
    "discountPercent": 63,
    "edition": "11th Edition",
    "isbn": "9780132622264",
    "conditionNotes": "Diode & BJT characteristic curves annotated",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "bjt",
      "fet",
      "diodes"
    ]
  },
  {
    "id": 68,
    "title": "Signals and Systems",
    "author": "Alan V. Oppenheim, Alan S. Willsky",
    "course": "25ECE0401",
    "subject": "Electronics",
    "semester": 4,
    "price": 340,
    "originalPrice": 910,
    "discountPercent": 63,
    "edition": "2nd Edition",
    "isbn": "9780138147570",
    "conditionNotes": "Z-transform & DTFT formulas highlighted",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "signals",
      "fourier",
      "z-transform"
    ]
  },
  {
    "id": 69,
    "title": "Engineering Circuit Analysis",
    "author": "William H. Hayt, Jack E. Kemmerly",
    "course": "25ECE0202",
    "subject": "Electrical",
    "semester": 2,
    "price": 270,
    "originalPrice": 720,
    "discountPercent": 63,
    "edition": "8th Edition",
    "isbn": "9780073529578",
    "conditionNotes": "Mesh & nodal analysis practice sheets",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "circuits",
      "mesh",
      "rlc"
    ]
  },
  {
    "id": 70,
    "title": "Microprocessors and Interfacing: 8086",
    "author": "Douglas V. Hall",
    "course": "25ECE0501",
    "subject": "Electronics",
    "semester": 5,
    "price": 260,
    "originalPrice": 680,
    "discountPercent": 62,
    "edition": "2nd Edition",
    "isbn": "9780070257429",
    "conditionNotes": "Pin diagrams & assembly instructions marked",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 1,
    "available": true,
    "tags": [
      "8086",
      "assembly",
      "interfacing"
    ]
  },
  {
    "id": 71,
    "title": "The 8051 Microcontroller and Embedded Systems",
    "author": "Muhammad Ali Mazidi, Janice Gillispie Mazidi",
    "course": "25ECE0402",
    "subject": "Electronics",
    "semester": 4,
    "price": 240,
    "originalPrice": 650,
    "discountPercent": 63,
    "edition": "2nd Edition",
    "isbn": "9780131194021",
    "conditionNotes": "Timer & interrupt programming examples",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "8051",
      "embedded",
      "timers"
    ]
  },
  {
    "id": 72,
    "title": "CMOS VLSI Design: Circuits & Systems",
    "author": "Neil H. E. Weste, David Harris",
    "course": "25ECE0601",
    "subject": "Electronics",
    "semester": 6,
    "price": 420,
    "originalPrice": 1100,
    "discountPercent": 62,
    "edition": "4th Edition",
    "isbn": "9780321547743",
    "conditionNotes": "Layout rules & clock distribution clean",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 2,
    "available": true,
    "tags": [
      "vlsi",
      "cmos",
      "layout"
    ]
  },
  {
    "id": 73,
    "title": "Modern Control Engineering",
    "author": "Katsuhiko Ogata",
    "course": "25ECE0502",
    "subject": "Electrical",
    "semester": 5,
    "price": 330,
    "originalPrice": 890,
    "discountPercent": 63,
    "edition": "5th Edition",
    "isbn": "9780136156734",
    "conditionNotes": "Root locus & Bode plot sheets included",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "control",
      "bode",
      "root-locus"
    ]
  },
  {
    "id": 74,
    "title": "Communication Systems",
    "author": "Simon Haykin, Michael Moher",
    "course": "25ECE0503",
    "subject": "Electronics",
    "semester": 5,
    "price": 310,
    "originalPrice": 820,
    "discountPercent": 62,
    "edition": "5th Edition",
    "isbn": "9780471697909",
    "conditionNotes": "AM/FM modulation formulas flagged",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "modulation",
      "noise",
      "telecom"
    ]
  },
  {
    "id": 75,
    "title": "Electric Machinery Fundamentals",
    "author": "Stephen J. Chapman",
    "course": "25ECE0403",
    "subject": "Electrical",
    "semester": 4,
    "price": 290,
    "originalPrice": 780,
    "discountPercent": 63,
    "edition": "5th Edition",
    "isbn": "9780073529547",
    "conditionNotes": "Transformer & induction motor practice",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "motors",
      "transformers",
      "generators"
    ]
  },
  {
    "id": 76,
    "title": "Power Electronics: Circuits, Devices, Applications",
    "author": "Muhammad H. Rashid",
    "course": "25ECE0602",
    "subject": "Electrical",
    "semester": 6,
    "price": 350,
    "originalPrice": 920,
    "discountPercent": 62,
    "edition": "4th Edition",
    "isbn": "9780133125900",
    "conditionNotes": "Inverter & rectifier circuit diagrams",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "power",
      "inverters",
      "thyristors"
    ]
  },
  {
    "id": 77,
    "title": "Electromagnetic Waves and Radiating Systems",
    "author": "Edward C. Jordan, Keith G. Balmain",
    "course": "25ECE0504",
    "subject": "Electronics",
    "semester": 5,
    "price": 270,
    "originalPrice": 710,
    "discountPercent": 62,
    "edition": "2nd Edition",
    "isbn": "9788120300545",
    "conditionNotes": "Antenna radiation patterns annotated",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 2,
    "available": true,
    "tags": [
      "em-waves",
      "antennas",
      "maxwell"
    ]
  },
  {
    "id": 78,
    "title": "Digital Signal Processing: Principles, Algorithms",
    "author": "John G. Proakis, Dimitris G. Manolakis",
    "course": "25ECE0505",
    "subject": "Electronics",
    "semester": 5,
    "price": 360,
    "originalPrice": 940,
    "discountPercent": 62,
    "edition": "4th Edition",
    "isbn": "9780131873742",
    "conditionNotes": "FFT & FIR filter design clean",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 2,
    "available": true,
    "tags": [
      "dsp",
      "fft",
      "filter-design"
    ]
  },
  {
    "id": 79,
    "title": "VLSI Design Concepts",
    "author": "Debaprasad Das",
    "course": "25ECE0603",
    "subject": "Electronics",
    "semester": 6,
    "price": 250,
    "originalPrice": 640,
    "discountPercent": 61,
    "edition": "2nd Edition",
    "isbn": "9780198094036",
    "conditionNotes": "Verilog state machine templates",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 1,
    "available": true,
    "tags": [
      "vlsi",
      "verilog",
      "fpga"
    ]
  },
  {
    "id": 80,
    "title": "Control Systems Engineering",
    "author": "Norman S. Nise",
    "course": "25ECE0506",
    "subject": "Electrical",
    "semester": 5,
    "price": 320,
    "originalPrice": 860,
    "discountPercent": 63,
    "edition": "7th Edition",
    "isbn": "9781118170519",
    "conditionNotes": "State space & Nyquist stability practice",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "control",
      "nyquist",
      "pid"
    ]
  },
  {
    "id": 81,
    "title": "Concepts of Physics Vol 1",
    "author": "H. C. Verma",
    "course": "25PHY0101",
    "subject": "Physics",
    "semester": 1,
    "price": 240,
    "originalPrice": 580,
    "discountPercent": 59,
    "edition": "15th Edition",
    "isbn": "9788177091878",
    "conditionNotes": "Solved mechanics examples highlighted",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "mechanics",
      "optics",
      "physics"
    ]
  },
  {
    "id": 82,
    "title": "Fundamentals of Physics",
    "author": "David Halliday, Robert Resnick, Jearl Walker",
    "course": "25PHY0102",
    "subject": "Physics",
    "semester": 1,
    "price": 380,
    "originalPrice": 1050,
    "discountPercent": 64,
    "edition": "10th Edition",
    "isbn": "9781118230718",
    "conditionNotes": "Calculus-based physics textbook, mint",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "physics",
      "halliday",
      "mechanics"
    ]
  },
  {
    "id": 83,
    "title": "Introduction to Electrodynamics",
    "author": "David J. Griffiths",
    "course": "25PHY0201",
    "subject": "Physics",
    "semester": 2,
    "price": 290,
    "originalPrice": 790,
    "discountPercent": 63,
    "edition": "4th Edition",
    "isbn": "9781108420419",
    "conditionNotes": "Maxwell equations derivations flagged",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "electrodynamics",
      "maxwell",
      "fields"
    ]
  },
  {
    "id": 84,
    "title": "Principles of Quantum Mechanics",
    "author": "R. Shankar",
    "course": "25PHY0301",
    "subject": "Physics",
    "semester": 3,
    "price": 340,
    "originalPrice": 920,
    "discountPercent": 63,
    "edition": "2nd Edition",
    "isbn": "9780306447908",
    "conditionNotes": "Dirac bra-ket notation notes clean",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "quantum",
      "schrodinger",
      "dirac"
    ]
  },
  {
    "id": 85,
    "title": "Engineering Chemistry",
    "author": "P. C. Jain, Monika Jain",
    "course": "25CHM0101",
    "subject": "Chemistry",
    "semester": 1,
    "price": 220,
    "originalPrice": 580,
    "discountPercent": 62,
    "edition": "16th Edition",
    "isbn": "9788187433170",
    "conditionNotes": "Water technology & polymers highlighted",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "chemistry",
      "polymers",
      "corrosion"
    ]
  },
  {
    "id": 86,
    "title": "Solid State Physics",
    "author": "Neil W. Ashcroft, N. David Mermin",
    "course": "25PHY0302",
    "subject": "Physics",
    "semester": 3,
    "price": 310,
    "originalPrice": 840,
    "discountPercent": 63,
    "edition": "1st Edition",
    "isbn": "9780030839931",
    "conditionNotes": "Crystal lattice & band theory diagrams",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 4,
    "available": true,
    "tags": [
      "solid-state",
      "lattice",
      "crystals"
    ]
  },
  {
    "id": 87,
    "title": "Optics",
    "author": "Eugene Hecht",
    "course": "25PHY0202",
    "subject": "Physics",
    "semester": 2,
    "price": 330,
    "originalPrice": 890,
    "discountPercent": 63,
    "edition": "5th Edition",
    "isbn": "9780133977226",
    "conditionNotes": "Interference & diffraction proofs neat",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "optics",
      "lasers",
      "diffraction"
    ]
  },
  {
    "id": 88,
    "title": "Thermal Physics",
    "author": "Charles Kittel, Herbert Kroemer",
    "course": "25PHY0203",
    "subject": "Physics",
    "semester": 2,
    "price": 260,
    "originalPrice": 690,
    "discountPercent": 62,
    "edition": "2nd Edition",
    "isbn": "9780716710882",
    "conditionNotes": "Entropy & partition function notes",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 4,
    "available": true,
    "tags": [
      "thermo",
      "entropy",
      "statistical"
    ]
  },
  {
    "id": 89,
    "title": "Vector Mechanics for Engineers: Statics & Dynamics",
    "author": "Ferdinand P. Beer, E. Russell Johnston",
    "course": "25MEC0101",
    "subject": "Mechanical",
    "semester": 1,
    "price": 350,
    "originalPrice": 950,
    "discountPercent": 63,
    "edition": "11th Edition",
    "isbn": "9780073398242",
    "conditionNotes": "Free body diagrams & friction problem sets",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "statics",
      "dynamics",
      "mechanics"
    ]
  },
  {
    "id": 90,
    "title": "Strength of Materials",
    "author": "S. Ramamrutham, R. Narayanan",
    "course": "25MEC0301",
    "subject": "Mechanical",
    "semester": 3,
    "price": 260,
    "originalPrice": 720,
    "discountPercent": 64,
    "edition": "18th Edition",
    "isbn": "9788187433545",
    "conditionNotes": "Bending moment & shear force diagrams",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "som",
      "shear-force",
      "stress"
    ]
  },
  {
    "id": 91,
    "title": "Fluid Mechanics",
    "author": "Frank M. White",
    "course": "25MEC0302",
    "subject": "Mechanical",
    "semester": 3,
    "price": 330,
    "originalPrice": 880,
    "discountPercent": 63,
    "edition": "8th Edition",
    "isbn": "9780073398273",
    "conditionNotes": "Bernoulli & Navier-Stokes equations clean",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "fluids",
      "bernoulli",
      "flow"
    ]
  },
  {
    "id": 92,
    "title": "Thermodynamics: An Engineering Approach",
    "author": "Yunus A. Çengel, Michael A. Boles",
    "course": "25MEC0303",
    "subject": "Mechanical",
    "semester": 3,
    "price": 360,
    "originalPrice": 960,
    "discountPercent": 63,
    "edition": "9th Edition",
    "isbn": "9781259822674",
    "conditionNotes": "Steam tables & Rankine cycle clean",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "thermo",
      "rankine",
      "entropy"
    ]
  },
  {
    "id": 93,
    "title": "Theory of Machines",
    "author": "S. S. Rattan",
    "course": "25MEC0401",
    "subject": "Mechanical",
    "semester": 4,
    "price": 280,
    "originalPrice": 740,
    "discountPercent": 62,
    "edition": "4th Edition",
    "isbn": "9789351343479",
    "conditionNotes": "Gear trains & governor problem sheets",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "machines",
      "gears",
      "cams"
    ]
  },
  {
    "id": 94,
    "title": "Heat and Mass Transfer",
    "author": "R. K. Rajput",
    "course": "25MEC0501",
    "subject": "Mechanical",
    "semester": 5,
    "price": 290,
    "originalPrice": 760,
    "discountPercent": 62,
    "edition": "6th Edition",
    "isbn": "9788121926171",
    "conditionNotes": "Conduction & radiation heat exchangers",
    "highlightLevel": "MODERATE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 5,
    "available": true,
    "tags": [
      "heat-transfer",
      "radiation",
      "convection"
    ]
  },
  {
    "id": 95,
    "title": "Design of Machine Elements",
    "author": "V. B. Bhandari",
    "course": "25MEC0502",
    "subject": "Mechanical",
    "semester": 5,
    "price": 340,
    "originalPrice": 920,
    "discountPercent": 63,
    "edition": "4th Edition",
    "isbn": "9789339221126",
    "conditionNotes": "Shafts, keys & bearing design notes",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 5,
    "available": true,
    "tags": [
      "machine-design",
      "shafts",
      "bearings"
    ]
  },
  {
    "id": 96,
    "title": "Basic Civil and Environmental Engineering",
    "author": "C. P. Kaushik, Anubha Kaushik",
    "course": "25CIV0101",
    "subject": "Civil",
    "semester": 1,
    "price": 180,
    "originalPrice": 480,
    "discountPercent": 63,
    "edition": "3rd Edition",
    "isbn": "9788122430080",
    "conditionNotes": "Surveying & green building materials",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "FREE_PASS",
    "typeLabel": "Free pass",
    "ownerId": 5,
    "available": true,
    "tags": [
      "civil",
      "surveying",
      "environment"
    ]
  },
  {
    "id": 97,
    "title": "Technical Communication: Principles and Practice",
    "author": "Meenakshi Raman, Sangeeta Sharma",
    "course": "25HUM0102",
    "subject": "Humanities",
    "semester": 1,
    "price": 0,
    "originalPrice": 420,
    "discountPercent": 100,
    "edition": "3rd Edition",
    "isbn": "9780199457496",
    "conditionNotes": "Well read, great grammar reference",
    "highlightLevel": "NONE",
    "condition": "FAIR",
    "conditionLabel": "Fair",
    "type": "FREE_PASS",
    "typeLabel": "Free pass",
    "ownerId": 5,
    "available": true,
    "tags": [
      "writing",
      "soft-skills",
      "english"
    ]
  },
  {
    "id": 98,
    "title": "Engineering Ethics: Concepts and Cases",
    "author": "Charles E. Harris, Michael S. Pritchard",
    "course": "25HUM0201",
    "subject": "Humanities",
    "semester": 2,
    "price": 210,
    "originalPrice": 520,
    "discountPercent": 60,
    "edition": "6th Edition",
    "isbn": "9781337554503",
    "conditionNotes": "Whistleblowing & safety case studies",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "BOTH",
    "typeLabel": "Sale or Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "ethics",
      "case-studies",
      "professional"
    ]
  },
  {
    "id": 99,
    "title": "Managerial Economics and Financial Analysis",
    "author": "A. R. Aryasri",
    "course": "25MGT0501",
    "subject": "Management",
    "semester": 5,
    "price": 240,
    "originalPrice": 620,
    "discountPercent": 61,
    "edition": "3rd Edition",
    "isbn": "9780070077867",
    "conditionNotes": "Break-even analysis & capital budgeting",
    "highlightLevel": "LIGHT",
    "condition": "GOOD",
    "conditionLabel": "Good",
    "type": "SALE",
    "typeLabel": "For Sale",
    "ownerId": 1,
    "available": true,
    "tags": [
      "economics",
      "finance",
      "budgeting"
    ]
  },
  {
    "id": 100,
    "title": "Total Quality Management (TQM)",
    "author": "Dale H. Besterfield, Carol Besterfield",
    "course": "25MGT0701",
    "subject": "Management",
    "semester": 7,
    "price": 280,
    "originalPrice": 710,
    "discountPercent": 61,
    "edition": "3rd Edition",
    "isbn": "9780130993069",
    "conditionNotes": "Six Sigma & ISO standards clean",
    "highlightLevel": "NONE",
    "condition": "LIKE_NEW",
    "conditionLabel": "Like new",
    "type": "SWAP",
    "typeLabel": "Swap / Exchange",
    "ownerId": 3,
    "available": true,
    "tags": [
      "tqm",
      "six-sigma",
      "quality"
    ]
  }
];

let exSeq = 5;
let exchanges = [
  { id: 1, bookId: 1, requesterId: 3, ownerId: 1, message: "Can I buy or swap this for Java lab exam prep?", status: "PENDING", dealType: "SALE", agreedPrice: 290, offeredBookId: 0, meetupSpot: "Central Library — 2nd Floor Reference Desk", meetupTime: "Today 4:30 PM", securityPin: "482-194", createdAt: "10:15 AM, 21 Nov" },
  { id: 2, bookId: 3, requesterId: 6, ownerId: 1, message: "Would love to swap you Pattern Recognition for Hands-On ML!", status: "PENDING", dealType: "SWAP", agreedPrice: 0, offeredBookId: 12, meetupSpot: "Campus Canteen Foyer", meetupTime: "Tomorrow lunch break 1:15 PM", securityPin: "839-204", createdAt: "11:30 AM, 21 Nov" },
  { id: 3, bookId: 2, requesterId: 1, ownerId: 3, message: "Need CLRS for the competitive programming contest.", status: "APPROVED", dealType: "SALE", agreedPrice: 450, offeredBookId: 0, meetupSpot: "Student Activity Center Lounge", meetupTime: "Today 5:00 PM", securityPin: "912-741", createdAt: "Yesterday" }
];

let chatMessages = [
  { id: 1, fromStudentId: 3, toStudentId: 1, bookId: 1, exchangeId: 1, text: "Hey Aarav, is the Java Complete Reference still available for ₹290?", isOffer: false, offerPrice: 0, sentAt: "10:16 AM, 21 Nov" },
  { id: 2, fromStudentId: 1, toStudentId: 3, bookId: 1, exchangeId: 1, text: "Hi Rohan! Yes, absolutely. I can do ₹270 if you pick it up today at the library.", isOffer: true, offerPrice: 270, sentAt: "10:20 AM, 21 Nov" },
  { id: 3, fromStudentId: 3, toStudentId: 1, bookId: 1, exchangeId: 1, text: "Deal! Let's meet at Central Library 2nd floor desk at 4:30 PM.", isOffer: false, offerPrice: 0, sentAt: "10:22 AM, 21 Nov" }
];

let reviews = [
  { id: 1, fromStudentId: 3, toStudentId: 1, bookId: 1, exchangeId: 1, rating: 5, tag: "Punctual & Friendly", comment: "Super smooth handoff! Book was in mint condition exactly as listed.", createdAt: "20 Nov 2026" },
  { id: 2, fromStudentId: 2, toStudentId: 3, bookId: 2, exchangeId: 2, rating: 5, tag: "Book in Mint Condition", comment: "Helped me right before midterms, genuine textbook and nice notes inside.", createdAt: "19 Nov 2026" },
  { id: 3, fromStudentId: 1, toStudentId: 6, bookId: 10, exchangeId: 3, rating: 5, tag: "Academic Hero", comment: "Handed down the database textbook without hassle. Thanks a ton!", createdAt: "18 Nov 2026" }
];

let auditLogs = [
  "10:15:22  Rohan Verma offered to buy \"Java: The Complete Reference\" from Aarav Sharma",
  "10:20:45  Aarav Sharma listed \"Hands-On Machine Learning\" (For Sale / Swap for ₹380)",
  "11:30:10  Nisha Rao requested \"Hands-On Machine Learning\" from Aarav Sharma with swap offer"
];

function logEvent(txt) {
  const line = new Date().toLocaleTimeString() + "  " + txt;
  auditLogs.unshift(line);
  if (auditLogs.length > 20) auditLogs.pop();
}

function sendJson(res, code, data) {
  const body = JSON.stringify(data);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (e) { resolve({}); }
    });
    req.on('error', reject);
  });
}

function viewExchange(r) {
  const b = books.find(x => x.id === r.bookId) || {};
  const req = students.find(s => s.id === r.requesterId) || {};
  const own = students.find(s => s.id === r.ownerId) || {};
  const off = r.offeredBookId ? books.find(x => x.id === r.offeredBookId) : null;
  return {
    ...r,
    bookTitle: b.title || 'Unknown Book',
    bookAuthor: b.author || '',
    bookSubject: b.subject || '',
    bookSemester: b.semester || 1,
    type: b.type || 'SWAP',
    typeLabel: b.typeLabel || 'Swap',
    requesterName: req.name || '#' + r.requesterId,
    ownerName: own.name || '#' + r.ownerId,
    offeredBookTitle: off ? off.title : null,
    offeredBookAuthor: off ? off.author : null
  };
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const q = parsedUrl.query;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    res.end();
    return;
  }

  try {
    // API ROUTES
    if (pathname.startsWith('/api/')) {
      const parts = pathname.substring(5).split('/');
      const r0 = parts[0];

      // AUTH
      if (req.method === 'POST' && r0 === 'auth' && parts[1] === 'login') {
        const b = await parseBody(req);
        const s = students.find(x => x.email.toLowerCase() === (b.email || '').toLowerCase());
        if (!s) return sendJson(res, 400, { error: 'No account registered with that email' });
        logEvent(s.name + " signed in");
        return sendJson(res, 200, s);
      }
      if (req.method === 'POST' && r0 === 'auth' && parts[1] === 'register') {
        const b = await parseBody(req);
        if (students.find(x => x.email.toLowerCase() === (b.email || '').toLowerCase())) {
          return sendJson(res, 409, { error: 'Account with that email already exists' });
        }
        const newStudent = {
          id: students.length + 1,
          name: b.name || "Student",
          email: b.email,
          department: b.department || "Engineering",
          semester: parseInt(b.semester || '1'),
          studentIdNum: b.studentIdNum || '2024BCSE' + (students.length + 1),
          password: b.password || 'password123',
          karma: 15,
          rating: 5.0,
          reviewsCount: 1,
          badges: ["Verified Student", "New Exchanger"],
          wishlist: []
        };
        students.push(newStudent);
        logEvent("New student registered: " + newStudent.name);
        return sendJson(res, 201, newStudent);
      }
      if (req.method === 'GET' && r0 === 'auth' && parts[1] === 'me') {
        const sid = parseInt(q.student || '1');
        const s = students.find(x => x.id === sid) || students[0];
        return sendJson(res, 200, s);
      }

      // BOOKS
      if (req.method === 'GET' && r0 === 'books' && parts.length === 1) {
        let resList = [...books];
        if (q.q) {
          const needle = q.q.toLowerCase().trim();
          resList = resList.filter(b => (b.title + " " + b.author + " " + b.course + " " + b.subject + " " + (b.tags||[]).join(" ") + " sem " + b.semester).toLowerCase().includes(needle));
        }
        if (q.subject) resList = resList.filter(b => b.subject.toLowerCase() === q.subject.toLowerCase());
        if (q.semester && q.semester !== 'all') {
          const sem = parseInt(q.semester);
          if (sem > 0) resList = resList.filter(b => b.semester === sem);
        }
        if (q.author) resList = resList.filter(b => b.author.toLowerCase().includes(q.author.toLowerCase()));
        if (q.condition) resList = resList.filter(b => b.condition.toUpperCase() === q.condition.toUpperCase());
        if (q.type) {
          if (q.type === 'SALE') resList = resList.filter(b => b.type === 'SALE' || b.type === 'BOTH');
          else if (q.type === 'SWAP') resList = resList.filter(b => b.type === 'SWAP' || b.type === 'BOTH');
          else resList = resList.filter(b => b.type === q.type);
        }
        if (q.maxPrice) resList = resList.filter(b => b.price <= parseFloat(q.maxPrice));
        if (q.available === 'true') resList = resList.filter(b => b.available);

        // Sort
        if (q.sort === 'price_low') resList.sort((a,b) => a.price - b.price);
        else if (q.sort === 'price_high') resList.sort((a,b) => b.price - a.price);
        else if (q.sort === 'semester') resList.sort((a,b) => a.semester - b.semester);
        else if (q.sort === 'author') resList.sort((a,b) => a.author.localeCompare(b.author));
        else if (q.sort === 'title') resList.sort((a,b) => a.title.localeCompare(b.title));
        else resList.sort((a,b) => b.id - a.id);

        return sendJson(res, 200, resList);
      }
      if (req.method === 'GET' && r0 === 'books' && parts.length === 2) {
        const id = parseInt(parts[1]);
        const b = books.find(x => x.id === id);
        return b ? sendJson(res, 200, b) : sendJson(res, 404, { error: 'Book not found' });
      }
      if (req.method === 'POST' && r0 === 'books' && parts.length === 1) {
        const b = await parseBody(req);
        const price = parseFloat(b.price || '0');
        const orig = parseFloat(b.originalPrice || (price > 0 ? price * 2.2 : 550));
        const disc = orig > price && orig > 0 ? Math.round(((orig - price) / orig) * 100) : 0;
        const newBook = {
          id: ++bookSeq,
          title: b.title,
          author: b.author,
          course: b.course,
          subject: b.subject,
          semester: parseInt(b.semester || '1'),
          price,
          originalPrice: orig,
          discountPercent: disc,
          edition: b.edition || 'Standard Edition',
          isbn: b.isbn || '',
          conditionNotes: b.conditionNotes || 'Inspected and clean',
          highlightLevel: b.highlightLevel || 'NONE',
          condition: b.condition || 'GOOD',
          conditionLabel: { LIKE_NEW: 'Like new', GOOD: 'Good', FAIR: 'Fair', WORN: 'Well loved' }[b.condition] || 'Good',
          type: b.type || 'SWAP',
          typeLabel: { SALE: 'For Sale', SWAP: 'Swap / Exchange', BOTH: 'Sale or Exchange', BORROW: 'Borrow', FREE_PASS: 'Free pass' }[b.type] || 'Swap',
          ownerId: parseInt(b.studentId || '1'),
          available: true,
          tags: (b.tags || '').split(/[,;]/).map(t => t.trim().toLowerCase()).filter(Boolean)
        };
        books.push(newBook);
        const owner = students.find(s => s.id === newBook.ownerId);
        if (owner) owner.karma = (owner.karma || 0) + 5;
        logEvent((owner ? owner.name : 'Student') + " listed \"" + newBook.title + "\" (Sem " + newBook.semester + ")");
        return sendJson(res, 201, newBook);
      }

      // STUDENTS
      if (req.method === 'GET' && r0 === 'students') {
        return sendJson(res, 200, students);
      }

      // EXCHANGES
      if (req.method === 'GET' && r0 === 'exchanges') {
        const sid = parseInt(q.student || '1');
        const inc = exchanges.filter(x => x.ownerId === sid).map(viewExchange);
        const out = exchanges.filter(x => x.requesterId === sid).map(viewExchange);
        return sendJson(res, 200, { incoming: inc, outgoing: out });
      }
      if (req.method === 'POST' && r0 === 'exchanges' && parts.length === 1) {
        const b = await parseBody(req);
        const newEx = {
          id: ++exSeq,
          bookId: parseInt(b.bookId),
          requesterId: parseInt(b.studentId),
          ownerId: (books.find(x => x.id === parseInt(b.bookId)) || {}).ownerId || 1,
          message: b.message || 'Hi, can we meet for this exchange?',
          status: 'PENDING',
          dealType: b.dealType || 'EXCHANGE',
          agreedPrice: parseFloat(b.agreedPrice || '0'),
          offeredBookId: parseInt(b.offeredBookId || '0'),
          meetupSpot: 'Central Library — 2nd Floor Reference Desk',
          meetupTime: 'Today 4:30 PM',
          securityPin: String(Math.floor(100 + Math.random() * 900)) + '-' + String(Math.floor(100 + Math.random() * 900)),
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })
        };
        exchanges.push(newEx);
        const reqStudent = students.find(s => s.id === newEx.requesterId);
        logEvent((reqStudent ? reqStudent.name : 'Student') + " requested book #" + newEx.bookId);
        return sendJson(res, 201, viewExchange(newEx));
      }
      if (req.method === 'POST' && r0 === 'exchanges' && parts.length === 3) {
        const id = parseInt(parts[1]);
        const act = parts[2];
        const b = await parseBody(req);
        const ex = exchanges.find(x => x.id === id);
        if (!ex) return sendJson(res, 404, { error: 'Request not found' });
        const book = books.find(x => x.id === ex.bookId);

        if (act === 'approve') {
          ex.status = 'APPROVED';
          if (book) book.available = false;
          // Decline rivals
          exchanges.forEach(x => { if (x.bookId === ex.bookId && x.id !== id && x.status === 'PENDING') x.status = 'DECLINED'; });
          logEvent("Approved request #" + id + " (PIN: " + ex.securityPin + ")");
        } else if (act === 'decline') {
          ex.status = 'DECLINED';
          logEvent("Declined request #" + id);
        } else if (act === 'complete') {
          ex.status = 'COMPLETED';
          if (book) {
            book.available = true;
            if (book.type !== 'BORROW') book.ownerId = ex.requesterId;
          }
          if (ex.offeredBookId) {
            const offBook = books.find(x => x.id === ex.offeredBookId);
            if (offBook) { offBook.available = true; offBook.ownerId = ex.ownerId; }
          }
          logEvent("Completed handoff #" + id);
        } else if (act === 'meetup') {
          if (b.location) ex.meetupSpot = b.location;
          if (b.scheduledTime) ex.meetupTime = b.scheduledTime;
          logEvent("Scheduled safe meetup for #" + id + " at " + ex.meetupSpot);
        }
        return sendJson(res, 200, viewExchange(ex));
      }
      if (req.method === 'POST' && r0 === 'exchanges' && parts.length === 4 && parts[2] === 'verify-pin') {
        const id = parseInt(parts[1]);
        const b = await parseBody(req);
        const ex = exchanges.find(x => x.id === id);
        if (!ex) return sendJson(res, 404, { error: 'Not found' });
        const cleanA = (b.pin || '').replace(/[^0-9]/g, '');
        const cleanB = (ex.securityPin || '').replace(/[^0-9]/g, '');
        const ok = cleanA === cleanB;
        if (ok) logEvent("Security PIN verified for request #" + id);
        return sendJson(res, 200, { verified: ok });
      }

      // CHAT MESSAGES
      if (req.method === 'GET' && r0 === 'messages') {
        if (q.studentA && q.studentB) {
          const a = parseInt(q.studentA), b = parseInt(q.studentB);
          const msgs = chatMessages.filter(m => (m.fromStudentId === a && m.toStudentId === b) || (m.fromStudentId === b && m.toStudentId === a));
          return sendJson(res, 200, msgs);
        }
        const sid = parseInt(q.student || '1');
        return sendJson(res, 200, chatMessages.filter(m => m.fromStudentId === sid || m.toStudentId === sid));
      }
      if (req.method === 'POST' && r0 === 'messages') {
        const b = await parseBody(req);
        const newMsg = {
          id: chatMessages.length + 1,
          fromStudentId: parseInt(b.fromStudentId),
          toStudentId: parseInt(b.toStudentId),
          bookId: parseInt(b.bookId || '0'),
          exchangeId: parseInt(b.exchangeId || '0'),
          text: b.text || '',
          isOffer: !!b.isOffer,
          offerPrice: parseFloat(b.offerPrice || '0'),
          sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })
        };
        chatMessages.push(newMsg);
        return sendJson(res, 201, newMsg);
      }

      // WISHLIST
      if (req.method === 'GET' && r0 === 'wishlist') {
        const sid = parseInt(q.student || '1');
        const s = students.find(x => x.id === sid);
        const list = s ? books.filter(b => (s.wishlist || []).includes(b.id)) : [];
        return sendJson(res, 200, list);
      }
      if (req.method === 'POST' && r0 === 'wishlist' && parts[1] === 'toggle') {
        const b = await parseBody(req);
        const s = students.find(x => x.id === parseInt(b.studentId));
        const bId = parseInt(b.bookId);
        if (!s) return sendJson(res, 404, { error: 'Student not found' });
        s.wishlist = s.wishlist || [];
        const idx = s.wishlist.indexOf(bId);
        let added = false;
        if (idx >= 0) s.wishlist.splice(idx, 1);
        else { s.wishlist.push(bId); added = true; }
        return sendJson(res, 200, { wishlisted: added });
      }

      // REVIEWS
      if (req.method === 'GET' && r0 === 'reviews') {
        const sid = parseInt(q.student || '1');
        return sendJson(res, 200, reviews.filter(r => r.toStudentId === sid));
      }
      if (req.method === 'POST' && r0 === 'reviews') {
        const b = await parseBody(req);
        const newRev = {
          id: reviews.length + 1,
          fromStudentId: parseInt(b.fromStudentId),
          toStudentId: parseInt(b.toStudentId),
          bookId: parseInt(b.bookId || '0'),
          exchangeId: parseInt(b.exchangeId || '0'),
          rating: parseInt(b.rating || '5'),
          tag: b.tag || 'Recommended Classmate',
          comment: b.comment || 'Smooth transaction',
          createdAt: new Date().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
        };
        reviews.push(newRev);
        const target = students.find(s => s.id === newRev.toStudentId);
        if (target) {
          target.reviewsCount = (target.reviewsCount || 0) + 1;
          target.karma = (target.karma || 0) + 10;
        }
        return sendJson(res, 201, newRev);
      }

      // STATS & ANALYTICS
      if (pathname === '/api/stats') {
        return sendJson(res, 200, {
          books: books.length,
          available: books.filter(b => b.available).length,
          students: students.length,
          completed: exchanges.filter(x => x.status === 'COMPLETED').length,
          pending: exchanges.filter(x => x.status === 'PENDING').length
        });
      }
      if (pathname === '/api/analytics') {
        const bySubject = {};
        const bySemester = {};
        const byType = {};
        books.forEach(b => {
          bySubject[b.subject] = (bySubject[b.subject] || 0) + 1;
          const sKey = "Sem " + b.semester;
          bySemester[sKey] = (bySemester[sKey] || 0) + 1;
          byType[b.typeLabel] = (byType[b.typeLabel] || 0) + 1;
        });
        const exStatus = {};
        exchanges.forEach(x => { exStatus[x.status] = (exStatus[x.status] || 0) + 1; });

        return sendJson(res, 200, {
          bySubject,
          bySemester,
          byType,
          availability: {
            available: books.filter(b => b.available).length,
            onLoan: books.filter(b => !b.available).length
          },
          condition: { count: books.length, average: 0.78 },
          exchangeStatus: exStatus,
          topStudents: students.slice().sort((a,b) => (b.karma||0) - (a.karma||0)).slice(0, 4),
          workerEvents: auditLogs.length
        });
      }
      if (pathname === '/api/notifications') {
        return sendJson(res, 200, auditLogs);
      }
      if (pathname === '/api/export') {
        let csv = "title,author,course,subject,semester,price,condition,type\n";
        books.forEach(b => {
          csv += `"${b.title}","${b.author}","${b.course}","${b.subject}",${b.semester},${b.price},"${b.condition}","${b.type}"\n`;
        });
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename=bookloop-catalog.csv'
        });
        return res.end(csv);
      }

      return sendJson(res, 404, { error: 'Unknown endpoint' });
    }

    // STATIC FILES
    let filePath = path.join(WEB_ROOT, pathname === '/' ? 'index.html' : pathname);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(WEB_ROOT, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeMap = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.png': 'image/png'
    };

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end('File not found');
      }
      res.writeHead(200, { 'Content-Type': mimeMap[ext] || 'application/octet-stream' });
      res.end(data);
    });
  } catch (err) {
    console.error('Server error:', err);
    sendJson(res, 500, { error: 'Server error: ' + err.message });
  }
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` BookLoop Academic Book Marketplace is running!`);
  console.log(` Access in your browser at: http://localhost:${PORT}`);
  console.log(` Ready with all 8 new features + P2P Chat + Auth!`);
  console.log(`=======================================================`);
});
