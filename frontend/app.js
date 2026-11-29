'use strict';

/**
 * BookLoop — Campus Academic Book Exchange & Resale Marketplace
 * Frontend Logic: Auth, Multi-Filter, P2P Chat, Swap Offers,
 * Safe Meetup Planner, Fair Price Calculator, Wishlist, Reviews, PIN Verification & Confetti.
 */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PALETTE = ['#f5a524', '#2dd4a0', '#8f9bff', '#ff8fa0', '#6ee0f0', '#d9b8ff', '#ffb07c', '#54e346'];
const colorFor = s => PALETTE[[...String(s || 'Book')].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

const state = {
  me: parseInt(localStorage.getItem('bookloop_me') || '1'),
  currentStudent: null,
  students: [],
  books: [],
  allBooks: [],
  wishlist: new Set(),
  q: '',
  subject: '',
  semester: '',
  author: '',
  type: '',
  condition: '',
  maxPrice: '',
  sort: 'newest',
  avail: false,
  tab: 'incoming',
  ex: { incoming: [], outgoing: [] },
  activeChatPeer: null,
  activeChatBook: 0,
  activeChatEx: 0,
  chatPollInterval: null
};

/* ---------- SMART API & LIVE SERVER LOCALSTORAGE ENGINE ---------- */
let backendOnline = false;
let backendBase = '/api';

// Initial seeds for Live Server / Standalone mode
const SEED_STUDENTS = [
  { id: 1, name: "Aarav Sharma", email: "aarav@campus.edu", department: "CSE (AI & ML)", semester: 4, studentIdNum: "2023AIM012", password: "password123", karma: 35, rating: 4.9, reviewsCount: 5, badges: ["Verified Student", "Top Rated"], wishlist: [5, 9] },
  { id: 2, name: "Meera Kapoor", email: "meera@campus.edu", department: "ECE", semester: 3, studentIdNum: "2024ECE034", password: "password123", karma: 25, rating: 4.8, reviewsCount: 4, badges: ["Verified Student", "Quick Responder"], wishlist: [4] },
  { id: 3, name: "Rohan Verma", email: "rohan@campus.edu", department: "CSE", semester: 5, studentIdNum: "2023CSE045", password: "password123", karma: 40, rating: 5.0, reviewsCount: 8, badges: ["Academic Hero", "Top Exchanger"], wishlist: [] },
  { id: 4, name: "Isha Gill", email: "isha@campus.edu", department: "Mathematics", semester: 2, studentIdNum: "2025MAT008", password: "password123", karma: 20, rating: 4.7, reviewsCount: 3, badges: ["Verified Student"], wishlist: [] },
  { id: 5, name: "Kabir Singh", email: "kabir@campus.edu", department: "Mechanical", semester: 6, studentIdNum: "2022MEC091", password: "password123", karma: 18, rating: 4.6, reviewsCount: 3, badges: ["Verified Student"], wishlist: [] },
  { id: 6, name: "Nisha Rao", email: "nisha@campus.edu", department: "CSE (AI & ML)", semester: 3, studentIdNum: "2024AIM019", password: "password123", karma: 30, rating: 4.9, reviewsCount: 6, badges: ["Verified Student"], wishlist: [] }
];

const SEED_BOOKS = [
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

const SEED_EXCHANGES = [
  { id: 1, bookId: 1, requesterId: 3, ownerId: 1, message: "Can I buy or swap this for Java lab exam prep?", status: "PENDING", dealType: "SALE", agreedPrice: 290, offeredBookId: 0, meetupSpot: "Central Library — 2nd Floor Reference Desk", meetupTime: "Today 4:30 PM", securityPin: "482-194", createdAt: "10:15 AM, 21 Nov" },
  { id: 2, bookId: 3, requesterId: 6, ownerId: 1, message: "Would love to swap you Pattern Recognition for Hands-On ML!", status: "PENDING", dealType: "SWAP", agreedPrice: 0, offeredBookId: 12, meetupSpot: "Campus Canteen Foyer", meetupTime: "Tomorrow lunch break 1:15 PM", securityPin: "839-204", createdAt: "11:30 AM, 21 Nov" },
  { id: 3, bookId: 2, requesterId: 1, ownerId: 3, message: "Need CLRS for the competitive programming contest.", status: "APPROVED", dealType: "SALE", agreedPrice: 450, offeredBookId: 0, meetupSpot: "Student Activity Center Lounge", meetupTime: "Today 5:00 PM", securityPin: "912-741", createdAt: "Yesterday" }
];

const SEED_CHATS = [
  { id: 1, fromStudentId: 3, toStudentId: 1, bookId: 1, exchangeId: 1, text: "Hey Aarav, is the Java Complete Reference still available for ₹290?", isOffer: false, offerPrice: 0, sentAt: "10:16 AM, 21 Nov" },
  { id: 2, fromStudentId: 1, toStudentId: 3, bookId: 1, exchangeId: 1, text: "Hi Rohan! Yes, absolutely. I can do ₹270 if you pick it up today at the library.", isOffer: true, offerPrice: 270, sentAt: "10:20 AM, 21 Nov" },
  { id: 3, fromStudentId: 3, toStudentId: 1, bookId: 1, exchangeId: 1, text: "Deal! Let's meet at Central Library 2nd floor desk at 4:30 PM.", isOffer: false, offerPrice: 0, sentAt: "10:22 AM, 21 Nov" }
];

const SEED_REVIEWS = [
  { id: 1, fromStudentId: 3, toStudentId: 1, bookId: 1, exchangeId: 1, rating: 5, tag: "Punctual & Friendly", comment: "Super smooth handoff! Book was in mint condition exactly as listed.", createdAt: "20 Nov 2026" },
  { id: 2, fromStudentId: 2, toStudentId: 3, bookId: 2, exchangeId: 2, rating: 5, tag: "Book in Mint Condition", comment: "Helped me right before midterms, genuine textbook and nice notes inside.", createdAt: "19 Nov 2026" },
  { id: 3, fromStudentId: 1, toStudentId: 6, bookId: 10, exchangeId: 3, rating: 5, tag: "Academic Hero", comment: "Handed down the database textbook without hassle. Thanks a ton!", createdAt: "18 Nov 2026" }
];

const SEED_LOGS = [
  "10:15:22  Rohan Verma offered to buy \"Java: The Complete Reference\" from Aarav Sharma",
  "10:20:45  Aarav Sharma listed \"Hands-On Machine Learning\" (For Sale / Swap for ₹380)",
  "11:30:10  Nisha Rao requested \"Hands-On Machine Learning\" from Aarav Sharma with swap offer"
];

// LocalStore Helper
const LocalStore = {
  get(key, fallback) {
    const raw = localStorage.getItem('bl_' + key);
    if (!raw) {
      localStorage.setItem('bl_' + key, JSON.stringify(fallback));
      return fallback;
    }
    try { return JSON.parse(raw); } catch { return fallback; }
  },
  set(key, val) {
    localStorage.setItem('bl_' + key, JSON.stringify(val));
  },
  log(txt) {
    const logs = this.get('logs', SEED_LOGS);
    logs.unshift(new Date().toLocaleTimeString() + "  " + txt);
    if (logs.length > 25) logs.pop();
    this.set('logs', logs);
  }
};

function formatExchange(r, booksList, studentsList) {
  const b = booksList.find(x => x.id === r.bookId) || {};
  const req = studentsList.find(s => s.id === r.requesterId) || {};
  const own = studentsList.find(s => s.id === r.ownerId) || {};
  const off = r.offeredBookId ? booksList.find(x => x.id === r.offeredBookId) : null;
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

// Local mock API engine for VS Code Live Server / Static File Serving
async function localApi(path, opt = {}) {
  const [rawPath, rawQuery] = path.split('?');
  const parts = rawPath.replace(/^\//, '').split('/');
  const q = Object.fromEntries(new URLSearchParams(rawQuery || ''));
  const method = opt.method || 'GET';
  const body = opt.body || {};
  const r0 = parts[0];

  let studentsList = LocalStore.get('students', SEED_STUDENTS);
  let booksList = LocalStore.get('books', null);
  if (!booksList || booksList.length < SEED_BOOKS.length) {
    booksList = SEED_BOOKS;
    LocalStore.set('books', booksList);
  }
  let exchangesList = LocalStore.get('exchanges', SEED_EXCHANGES);
  let chatsList = LocalStore.get('chats', SEED_CHATS);
  let reviewsList = LocalStore.get('reviews', SEED_REVIEWS);
  let logsList = LocalStore.get('logs', SEED_LOGS);

  // AUTH
  if (method === 'POST' && r0 === 'auth' && parts[1] === 'login') {
    const s = studentsList.find(x => x.email.toLowerCase() === (body.email || '').toLowerCase());
    if (!s) throw new Error('No account registered with that email');
    LocalStore.log(`${s.name} signed in`);
    return s;
  }
  if (method === 'POST' && r0 === 'auth' && parts[1] === 'register') {
    if (studentsList.find(x => x.email.toLowerCase() === (body.email || '').toLowerCase())) {
      throw new Error('An account with that email already exists');
    }
    const newStudent = {
      id: studentsList.length + 1,
      name: body.name || "Student",
      email: body.email,
      department: body.department || "Engineering",
      semester: parseInt(body.semester || '1'),
      studentIdNum: body.studentIdNum || '2024BCSE' + (studentsList.length + 1),
      password: body.password || 'password123',
      karma: 15,
      rating: 5.0,
      reviewsCount: 1,
      badges: ["Verified Student", "New Member"],
      wishlist: []
    };
    studentsList.push(newStudent);
    LocalStore.set('students', studentsList);
    LocalStore.log(`New student registered: ${newStudent.name}`);
    return newStudent;
  }
  if (method === 'GET' && r0 === 'auth' && parts[1] === 'me') {
    const sid = parseInt(q.student || '1');
    return studentsList.find(x => x.id === sid) || studentsList[0];
  }

  // STUDENTS
  if (method === 'GET' && r0 === 'students') {
    return studentsList;
  }

  // BOOKS
  if (method === 'GET' && r0 === 'books' && parts.length === 1) {
    let list = [...booksList];
    if (q.q) {
      const needle = q.q.toLowerCase().trim();
      list = list.filter(b => (b.title + " " + b.author + " " + b.course + " " + b.subject + " " + (b.tags||[]).join(" ") + " sem " + b.semester).toLowerCase().includes(needle));
    }
    if (q.subject) list = list.filter(b => b.subject.toLowerCase() === q.subject.toLowerCase());
    if (q.semester && q.semester !== 'all') {
      const sem = parseInt(q.semester);
      if (sem > 0) list = list.filter(b => b.semester === sem);
    }
    if (q.author) list = list.filter(b => b.author.toLowerCase().includes(q.author.toLowerCase()));
    if (q.condition) list = list.filter(b => b.condition.toUpperCase() === q.condition.toUpperCase());
    if (q.type) {
      if (q.type === 'SALE') list = list.filter(b => b.type === 'SALE' || b.type === 'BOTH');
      else if (q.type === 'SWAP') list = list.filter(b => b.type === 'SWAP' || b.type === 'BOTH');
      else list = list.filter(b => b.type === q.type);
    }
    if (q.maxPrice) list = list.filter(b => b.price <= parseFloat(q.maxPrice));
    if (q.available === 'true') list = list.filter(b => b.available);

    if (q.sort === 'price_low') list.sort((a,b) => a.price - b.price);
    else if (q.sort === 'price_high') list.sort((a,b) => b.price - a.price);
    else if (q.sort === 'semester') list.sort((a,b) => a.semester - b.semester);
    else if (q.sort === 'author') list.sort((a,b) => a.author.localeCompare(b.author));
    else if (q.sort === 'title') list.sort((a,b) => a.title.localeCompare(b.title));
    else list.sort((a,b) => b.id - a.id);

    return list;
  }
  if (method === 'GET' && r0 === 'books' && parts.length === 2) {
    const b = booksList.find(x => x.id === parseInt(parts[1]));
    if (!b) throw new Error('Book not found');
    return b;
  }
  if (method === 'POST' && r0 === 'books' && parts.length === 1) {
    const price = parseFloat(body.price || '0');
    const orig = parseFloat(body.originalPrice || (price > 0 ? price * 2.2 : 550));
    const disc = orig > price && orig > 0 ? Math.round(((orig - price) / orig) * 100) : 0;
    const newBook = {
      id: booksList.length + 1,
      title: body.title,
      author: body.author,
      course: body.course,
      subject: body.subject,
      semester: parseInt(body.semester || '1'),
      price,
      originalPrice: orig,
      discountPercent: disc,
      edition: body.edition || 'Standard Edition',
      isbn: body.isbn || '',
      conditionNotes: body.conditionNotes || 'Clean pages',
      highlightLevel: body.highlightLevel || 'NONE',
      condition: body.condition || 'GOOD',
      conditionLabel: { LIKE_NEW: 'Like new', GOOD: 'Good', FAIR: 'Fair', WORN: 'Well loved' }[body.condition] || 'Good',
      type: body.type || 'SWAP',
      typeLabel: { SALE: 'For Sale', SWAP: 'Swap / Exchange', BOTH: 'Sale or Exchange', BORROW: 'Borrow', FREE_PASS: 'Free pass' }[body.type] || 'Swap',
      ownerId: parseInt(body.studentId || '1'),
      available: true,
      tags: (body.tags || '').split(/[,;]/).map(t => t.trim().toLowerCase()).filter(Boolean)
    };
    booksList.push(newBook);
    LocalStore.set('books', booksList);
    const owner = studentsList.find(s => s.id === newBook.ownerId);
    if (owner) {
      owner.karma = (owner.karma || 0) + 5;
      LocalStore.set('students', studentsList);
    }
    LocalStore.log(`${owner ? owner.name : 'Student'} listed "${newBook.title}" (Sem ${newBook.semester})`);
    return newBook;
  }

  // EXCHANGES
  if (method === 'GET' && r0 === 'exchanges') {
    const sid = parseInt(q.student || '1');
    const inc = exchangesList.filter(x => x.ownerId === sid).map(r => formatExchange(r, booksList, studentsList));
    const out = exchangesList.filter(x => x.requesterId === sid).map(r => formatExchange(r, booksList, studentsList));
    return { incoming: inc, outgoing: out };
  }
  if (method === 'POST' && r0 === 'exchanges' && parts.length === 1) {
    const book = booksList.find(x => x.id === parseInt(body.bookId));
    const newEx = {
      id: exchangesList.length + 1,
      bookId: parseInt(body.bookId),
      requesterId: parseInt(body.studentId),
      ownerId: book ? book.ownerId : 1,
      message: body.message || 'Can we meet for this exchange?',
      status: 'PENDING',
      dealType: body.dealType || 'EXCHANGE',
      agreedPrice: parseFloat(body.agreedPrice || '0'),
      offeredBookId: parseInt(body.offeredBookId || '0'),
      meetupSpot: 'Central Library — 2nd Floor Reference Desk',
      meetupTime: 'Today 4:30 PM',
      securityPin: `${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })
    };
    exchangesList.push(newEx);
    LocalStore.set('exchanges', exchangesList);
    const reqStudent = studentsList.find(s => s.id === newEx.requesterId);
    LocalStore.log(`${reqStudent ? reqStudent.name : 'Student'} requested "${book ? book.title : 'book'}"`);
    return formatExchange(newEx, booksList, studentsList);
  }
  if (method === 'POST' && r0 === 'exchanges' && parts.length === 3) {
    const id = parseInt(parts[1]);
    const act = parts[2];
    const ex = exchangesList.find(x => x.id === id);
    if (!ex) throw new Error('Request not found');
    const book = booksList.find(x => x.id === ex.bookId);

    if (act === 'approve') {
      ex.status = 'APPROVED';
      if (book) book.available = false;
      exchangesList.forEach(x => { if (x.bookId === ex.bookId && x.id !== id && x.status === 'PENDING') x.status = 'DECLINED'; });
      LocalStore.log(`Approved request #${id} (PIN: ${ex.securityPin})`);
    } else if (act === 'decline') {
      ex.status = 'DECLINED';
      LocalStore.log(`Declined request #${id}`);
    } else if (act === 'complete') {
      ex.status = 'COMPLETED';
      if (book) {
        book.available = true;
        if (book.type !== 'BORROW') book.ownerId = ex.requesterId;
      }
      if (ex.offeredBookId) {
        const offBook = booksList.find(x => x.id === ex.offeredBookId);
        if (offBook) { offBook.available = true; offBook.ownerId = ex.ownerId; }
      }
      LocalStore.log(`Completed handoff #${id}`);
    } else if (act === 'meetup') {
      if (body.location) ex.meetupSpot = body.location;
      if (body.scheduledTime) ex.meetupTime = body.scheduledTime;
      LocalStore.log(`Scheduled meetup for #${id} at ${ex.meetupSpot}`);
    }
    LocalStore.set('exchanges', exchangesList);
    LocalStore.set('books', booksList);
    return formatExchange(ex, booksList, studentsList);
  }
  if (method === 'POST' && r0 === 'exchanges' && parts.length === 4 && parts[2] === 'verify-pin') {
    const id = parseInt(parts[1]);
    const ex = exchangesList.find(x => x.id === id);
    if (!ex) throw new Error('Not found');
    const cleanA = (body.pin || '').replace(/[^0-9]/g, '');
    const cleanB = (ex.securityPin || '').replace(/[^0-9]/g, '');
    const ok = cleanA === cleanB;
    if (ok) LocalStore.log(`Security PIN verified for request #${id}`);
    return { verified: ok };
  }

  // CHAT MESSAGES
  if (method === 'GET' && r0 === 'messages') {
    if (q.studentA && q.studentB) {
      const a = parseInt(q.studentA), b = parseInt(q.studentB);
      return chatsList.filter(m => (m.fromStudentId === a && m.toStudentId === b) || (m.fromStudentId === b && m.toStudentId === a));
    }
    const sid = parseInt(q.student || '1');
    return chatsList.filter(m => m.fromStudentId === sid || m.toStudentId === sid);
  }
  if (method === 'POST' && r0 === 'messages') {
    const newMsg = {
      id: chatsList.length + 1,
      fromStudentId: parseInt(body.fromStudentId),
      toStudentId: parseInt(body.toStudentId),
      bookId: parseInt(body.bookId || '0'),
      exchangeId: parseInt(body.exchangeId || '0'),
      text: body.text || '',
      isOffer: !!body.isOffer,
      offerPrice: parseFloat(body.offerPrice || '0'),
      sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })
    };
    chatsList.push(newMsg);
    LocalStore.set('chats', chatsList);
    return newMsg;
  }

  // WISHLIST
  if (method === 'GET' && r0 === 'wishlist') {
    const sid = parseInt(q.student || '1');
    const s = studentsList.find(x => x.id === sid);
    return s ? booksList.filter(b => (s.wishlist || []).includes(b.id)) : [];
  }
  if (method === 'POST' && r0 === 'wishlist' && parts[1] === 'toggle') {
    const s = studentsList.find(x => x.id === parseInt(body.studentId));
    const bId = parseInt(body.bookId);
    if (!s) throw new Error('Student not found');
    s.wishlist = s.wishlist || [];
    const idx = s.wishlist.indexOf(bId);
    let added = false;
    if (idx >= 0) s.wishlist.splice(idx, 1);
    else { s.wishlist.push(bId); added = true; }
    LocalStore.set('students', studentsList);
    return { wishlisted: added };
  }

  // REVIEWS
  if (method === 'GET' && r0 === 'reviews') {
    const sid = parseInt(q.student || '1');
    return reviewsList.filter(r => r.toStudentId === sid);
  }
  if (method === 'POST' && r0 === 'reviews') {
    const newRev = {
      id: reviewsList.length + 1,
      fromStudentId: parseInt(body.fromStudentId),
      toStudentId: parseInt(body.toStudentId),
      bookId: parseInt(body.bookId || '0'),
      exchangeId: parseInt(body.exchangeId || '0'),
      rating: parseInt(body.rating || '5'),
      tag: body.tag || 'Recommended Classmate',
      comment: body.comment || 'Smooth transaction',
      createdAt: new Date().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
    };
    reviewsList.push(newRev);
    LocalStore.set('reviews', reviewsList);
    const target = studentsList.find(s => s.id === newRev.toStudentId);
    if (target) {
      target.reviewsCount = (target.reviewsCount || 0) + 1;
      target.karma = (target.karma || 0) + 10;
      LocalStore.set('students', studentsList);
    }
    return newRev;
  }

  // STATS & ANALYTICS
  if (rawPath === '/stats') {
    return {
      books: booksList.length,
      available: booksList.filter(b => b.available).length,
      students: studentsList.length,
      completed: exchangesList.filter(x => x.status === 'COMPLETED').length,
      pending: exchangesList.filter(x => x.status === 'PENDING').length
    };
  }
  if (rawPath === '/analytics') {
    const bySubject = {};
    const bySemester = {};
    const byType = {};
    booksList.forEach(b => {
      bySubject[b.subject] = (bySubject[b.subject] || 0) + 1;
      const sKey = "Sem " + b.semester;
      bySemester[sKey] = (bySemester[sKey] || 0) + 1;
      byType[b.typeLabel] = (byType[b.typeLabel] || 0) + 1;
    });
    const exStatus = {};
    exchangesList.forEach(x => { exStatus[x.status] = (exStatus[x.status] || 0) + 1; });

    return {
      bySubject,
      bySemester,
      byType,
      availability: {
        available: booksList.filter(b => b.available).length,
        onLoan: booksList.filter(b => !b.available).length
      },
      condition: { count: booksList.length, average: 0.78 },
      exchangeStatus: exStatus,
      topStudents: studentsList.slice().sort((a,b) => (b.karma||0) - (a.karma||0)).slice(0, 4),
      workerEvents: logsList.length
    };
  }
  if (rawPath === '/notifications') {
    return logsList;
  }

  throw new Error('Unknown route: ' + rawPath);
}

// Master API router that seamlessly connects to Live Server or Java/Node backend
async function api(path, opt = {}) {
  if (backendOnline) {
    try {
      const res = await fetch(backendBase + path, {
        headers: { 'Content-Type': 'application/json' },
        method: opt.method || 'GET',
        body: opt.body ? JSON.stringify(opt.body) : undefined
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Server error');
      return data;
    } catch (e) {
      console.warn('Backend fetch failed, falling back to LocalStore:', e.message);
      return localApi(path, opt);
    }
  }
  return localApi(path, opt);
}

function toast(msg, err = false) {
  const container = $('#toasts');
  if (!container) return;
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' err' : '');
  t.textContent = msg;
  container.append(t);
  setTimeout(() => t.remove(), 4200);
}

const debounce = (fn, ms = 250) => {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
};

const stuName = id => state.students.find(s => s.id === id)?.name ?? ('Student #' + id);
const getStudent = id => state.students.find(s => s.id === id);

/* ---------- THEME TOGGLE ---------- */
function initTheme() {
  const saved = localStorage.getItem('bookloop_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  $('#themeToggle').onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('bookloop_theme', next);
  };
}

/* ---------- CELEBRATION CONFETTI ---------- */
function triggerConfetti() {
  const canvas = $('#confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    size: Math.random() * 8 + 4,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    speedX: Math.random() * 4 - 2,
    speedY: Math.random() * 5 + 3,
    rot: Math.random() * 360,
    rotSpeed: Math.random() * 10 - 5
  }));

  let frames = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.speedX;
      p.y += p.speedY;
      p.rot += p.rotSpeed;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    frames++;
    if (frames < 140) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(draw);
}

/* ---------- AUTHENTICATION & PROFILE ---------- */
async function loadCurrentStudent() {
  // Check if session stored from auth.html
  try {
    const sessionRaw = localStorage.getItem('bookloop_session');
    if (sessionRaw) {
      const sess = JSON.parse(sessionRaw);
      if (sess && sess.id && sess.id !== state.me) {
        state.me = sess.id;
        localStorage.setItem('bookloop_me', String(sess.id));
      }
    }
  } catch(e) {}
  try {
    state.currentStudent = await api('/auth/me?student=' + state.me);
    updateUserNav();
  } catch (e) {
    state.me = 1;
    state.currentStudent = state.students[0] || null;
    updateUserNav();
  }
}

function updateUserNav() {
  if (!state.currentStudent) return;
  const s = state.currentStudent;
  const avatarLetter = (s.name || 'S').charAt(0).toUpperCase();

  $('#userAvatar').textContent = avatarLetter;
  $('#userNameNav').textContent = s.name;
  $('#userKarmaNav').textContent = `${s.karma} Karma · ★ ${s.rating}`;

  $('#menuName').textContent = s.name;
  $('#menuDept').textContent = `${s.department} · Sem ${s.semester}`;
  $('#menuRoll').textContent = `ID: ${s.studentIdNum || 'Verified'}`;
  $('#meName').textContent = s.name;

  if (s.wishlist) {
    state.wishlist = new Set(s.wishlist);
    $('#navWishCount').textContent = state.wishlist.size;
    $('#userWishNum').textContent = state.wishlist.size;
  }
}

function openAuthModal(tab = 'signIn') {
  $('#authModal').hidden = false;
  $$('.auth-tab').forEach(t => t.classList.remove('on'));
  $('#signInForm').hidden = true;
  $('#registerForm').hidden = true;
  $('#demoPane').hidden = true;

  if (tab === 'signIn') {
    $('#tabSignIn').classList.add('on');
    $('#signInForm').hidden = false;
  } else if (tab === 'register') {
    $('#tabRegister').classList.add('on');
    $('#registerForm').hidden = false;
  } else {
    $('#tabDemo').classList.add('on');
    $('#demoPane').hidden = false;
    renderDemoGrid();
  }
}

function renderDemoGrid() {
  $('#demoStudentGrid').innerHTML = state.students.map(s => `
    <div class="demo-card" data-sid="${s.id}">
      <div class="avatar-circle">${s.name.charAt(0)}</div>
      <div>
        <b>${esc(s.name)}</b>
        <small>${esc(s.department)} · Sem ${s.semester}<br>★ ${s.rating} · ${s.karma} Karma</small>
      </div>
    </div>
  `).join('');
}

$('#tabSignIn').onclick = () => openAuthModal('signIn');
$('#tabRegister').onclick = () => openAuthModal('register');
$('#tabDemo').onclick = () => openAuthModal('demo');
$('#authClose').onclick = () => { $('#authModal').hidden = true; };

$('#signInForm').onsubmit = async e => {
  e.preventDefault();
  const err = $('#loginErr');
  err.textContent = '';
  try {
    const s = await api('/auth/login', {
      method: 'POST',
      body: { email: $('#loginEmail').value, password: $('#loginPass').value }
    });
    state.me = s.id;
    localStorage.setItem('bookloop_me', s.id);
    state.currentStudent = s;
    updateUserNav();
    $('#authModal').hidden = true;
    toast(`Welcome back, ${s.name}!`);
    await refreshAll();
  initChatbot();
  initRecommendations();
  initOpenLibrary();
  initCampusMap();
  initSemesterBundler();
  updateLibraryCard();
  initNotesVault();
  initStudyPods();
  initRequestBoard();
  initBookBank();
  initHonorCode();
  updateLeaderboardStanding();
  } catch (ex) {
    err.textContent = ex.message;
  }
};

$('#registerForm').onsubmit = async e => {
  e.preventDefault();
  const err = $('#regErr');
  err.textContent = '';
  try {
    const body = {
      name: $('#regName').value,
      email: $('#regEmail').value,
      department: $('#regDept').value,
      semester: parseInt($('#regSem').value),
      studentIdNum: $('#regRoll').value,
      password: $('#regPass').value
    };
    const s = await api('/auth/register', { method: 'POST', body });
    state.me = s.id;
    localStorage.setItem('bookloop_me', s.id);
    state.currentStudent = s;
    state.students = await api('/students');
    updateUserNav();
    $('#authModal').hidden = true;
    toast(`Welcome to BookLoop, ${s.name}! 15 welcome karma awarded.`);
    triggerConfetti();
    await refreshAll();
  } catch (ex) {
    err.textContent = ex.message;
  }
};

$('#demoStudentGrid').onclick = async e => {
  const card = e.target.closest('.demo-card');
  if (!card) return;
  const sid = parseInt(card.dataset.sid);
  state.me = sid;
  localStorage.setItem('bookloop_me', sid);
  $('#authModal').hidden = true;
  await loadCurrentStudent();
  toast(`Now acting as ${state.currentStudent.name}`);
  await refreshAll();
};

/* User dropdown toggling */
$('#userBtn').onclick = e => {
  e.stopPropagation();
  $('#userMenu').hidden = !$('#userMenu').hidden;
};
document.addEventListener('click', e => {
  if (!e.target.closest('.user-pill-wrap')) $('#userMenu').hidden = true;
});
$('#menuSignOut').onclick = () => { $('#userMenu').hidden = true; openAuthModal('signIn'); };
$('#menuSwitchDemo').onclick = () => { $('#userMenu').hidden = true; openAuthModal('demo'); };
$('#menuWishlist').onclick = () => { $('#userMenu').hidden = true; openWishlistModal(); };
$('#menuMyListings').onclick = () => {
  $('#userMenu').hidden = true;
  state.q = state.currentStudent.name;
  $('#q').value = state.currentStudent.name;
  loadBooks();
  location.hash = '#marketplace';
};

/* ---------- CATALOG RENDERING ---------- */
function cover(b) {
  const bg = colorFor(b.subject);
  return `
    <div class="cover" style="background:linear-gradient(135deg, ${bg}, #ffffff 240%)">
      <span class="cover-semester">Sem ${b.semester || 1}</span>
      <span>${esc(b.title)}</span>
    </div>
  `;
}

function bookCard(b) {
  const mine = b.ownerId === state.me;
  const isWish = state.wishlist.has(b.id);
  const seller = getStudent(b.ownerId);
  const sellerName = seller?.name || stuName(b.ownerId);
  const sellerRating = seller?.rating ? `★ ${seller.rating}` : '★ 4.9';

  // Price & Savings Display
  let priceHtml = '';
  if (b.type === 'SALE' || b.type === 'BOTH') {
    priceHtml = `
      <div class="book-price-bar">
        <span class="price-tag">₹${Math.round(b.price)}</span>
        ${b.originalPrice > b.price ? `<span class="price-mrp">₹${Math.round(b.originalPrice)}</span>` : ''}
        ${b.discountPercent > 0 ? `<span class="discount-chip">${b.discountPercent}% OFF</span>` : ''}
      </div>
    `;
  } else if (b.type === 'FREE_PASS') {
    priceHtml = `<div class="book-price-bar"><span class="price-tag free">FREE PASS 🎁</span></div>`;
  } else {
    priceHtml = `<div class="book-price-bar"><span class="price-tag">${esc(b.typeLabel)}</span></div>`;
  }

  return `
    <article class="glass book" tabindex="0" data-id="${b.id}">
      ${cover(b)}
      <div class="book-title-wrap">
        <h3>${esc(b.title)}</h3>
        <div class="by">${esc(b.author)} · <strong>${esc(b.course)}</strong></div>
      </div>

      ${priceHtml}

      <div class="tags">
        <span class="chip sem">Sem ${b.semester}</span>
        <span class="chip ${b.type.toLowerCase()}">${esc(b.typeLabel)}</span>
        <span class="chip">${esc(b.conditionLabel)}</span>
        <span class="chip ${b.available ? '' : 'off'}">
          <span class="dot ${b.available ? '' : 'off'}"></span>${b.available ? 'Available' : 'On loan / Deal pending'}
        </span>
      </div>

      <div class="card-footer">
        <div class="card-seller">
          <span>👤 ${esc(sellerName)}</span>
          <small class="muted">(${sellerRating})</small>
        </div>
        <div class="card-actions">
          <button type="button" class="btn-audio" data-audio="${b.id}" title="Listen to book info" aria-label="Listen">🔊</button>
          <button type="button" class="btn-wish ${isWish ? 'active' : ''}" data-wish="${b.id}" title="Toggle Wishlist" aria-label="Toggle Wishlist">
            ${isWish ? '❤️' : '🤍'}
          </button>
          ${!mine ? `<button type="button" class="btn ghost sm" data-chat-peer="${b.ownerId}" data-chat-book="${b.id}" title="Chat with seller">💬</button>` : ''}
          <button type="button" class="btn amber sm" data-open="${b.id}">Details</button>
        </div>
      </div>
    </article>
  `;
}

async function loadBooks() {
  const p = new URLSearchParams({
    q: state.q,
    subject: state.subject,
    semester: state.semester,
    author: state.author,
    type: state.type,
    condition: state.condition,
    maxPrice: state.maxPrice,
    sort: state.sort,
    available: state.avail
  });

  state.books = await api('/books?' + p);
  const grid = $('#grid');
  if (state.books.length) {
    grid.innerHTML = state.books.map(bookCard).join('');
  } else {
    grid.innerHTML = `
      <div class="empty glass">
        <h3>No academic books match your criteria</h3>
        <p class="muted">Try clearing some filters (semester, author, or price) or list this textbook yourself!</p>
        <button class="btn amber sm" id="emptyResetBtn" style="margin-top:10px;">Reset All Filters</button>
      </div>
    `;
    const eb = $('#emptyResetBtn');
    if (eb) eb.onclick = resetFilters;
  }
  $('#resultCount').textContent = `${state.books.length} book${state.books.length === 1 ? '' : 's'}`;
}

async function refreshMeta() {
  state.allBooks = await api('/books?sort=title');
  const subjects = [...new Set(state.allBooks.map(b => b.subject))].sort();

  const curSub = $('#fSubject').value;
  $('#fSubject').innerHTML = '<option value="">All Subjects</option>' + subjects.map(s => `<option value="${esc(s)}" ${s === curSub ? 'selected' : ''}>${esc(s)}</option>`).join('');
  $('#subjects').innerHTML = subjects.map(s => `<option value="${esc(s)}">`).join('');

  // Update quick request book options
  const av = state.allBooks.filter(b => b.available && b.ownerId !== state.me);
  $('#reqBook').innerHTML = av.map(b => `<option value="${b.id}">[Sem ${b.semester}] ${esc(b.title)} — ₹${Math.round(b.price)} (${esc(b.typeLabel)})</option>`).join('') || '<option value="">Nothing available to request</option>';

  // Update swap offer book options (books owned by current user)
  const myBooks = state.allBooks.filter(b => b.ownerId === state.me && b.available);
  const swapWrap = $('#reqOfferWrap');
  if (swapWrap) {
    if (myBooks.length > 0) {
      swapWrap.hidden = false;
      $('#reqOfferedBook').innerHTML = '<option value="0">None (Cash or Standard Request)</option>' +
        myBooks.map(b => `<option value="${b.id}">Swap with: ${esc(b.title)} [Sem ${b.semester}]</option>`).join('');
    } else {
      swapWrap.hidden = true;
    }
  }

  // Update hero stats
  const s = await api('/stats');
  $$('#heroStats dd').forEach(d => { if (s[d.dataset.k] !== undefined) d.textContent = s[d.dataset.k]; });

  // Update showcase
  const availAll = state.allBooks.filter(b => b.available);
  const pick = availAll[Math.floor(Date.now() / 25000) % Math.max(1, availAll.length)];
  if (pick) {
    $('#showcase').innerHTML = `
      ${cover(pick)}
      <h3>${esc(pick.title)}</h3>
      <p class="muted">${esc(pick.author)} · ${esc(pick.course)} · Sem ${pick.semester}</p>
      <div class="tags">
        <span class="chip ${pick.type.toLowerCase()}">${esc(pick.typeLabel)}</span>
        ${pick.price > 0 ? `<span class="chip sale">₹${Math.round(pick.price)} (${pick.discountPercent}% OFF)</span>` : ''}
        <span class="chip">${esc(pick.conditionLabel)}</span>
      </div>
      <p style="margin-top:14px;">
        <button class="btn amber sm" data-open="${pick.id}">Inspect &amp; Deal</button>
      </p>
    `;
  }
}

/* ---------- BOOK DETAILS & ACTION MODAL ---------- */
function openModal(id) {
  const b = state.allBooks.find(x => x.id === id) || state.books.find(x => x.id === id);
  if (!b) return;
  const mine = b.ownerId === state.me;
  const seller = getStudent(b.ownerId);
  const sellerName = seller?.name || stuName(b.ownerId);
  const sellerRating = seller?.rating ? `★ ${seller.rating} (${seller.reviewsCount} reviews)` : '★ 4.9';

  const myListedBooks = state.allBooks.filter(x => x.ownerId === state.me && x.available);

  $('#mBody').innerHTML = `
    ${cover(b)}
    <h3 id="mTitle" style="margin-top:14px;">${esc(b.title)}</h3>
    <p class="muted">${esc(b.author)} · <strong>${esc(b.course)}</strong> · ${esc(b.subject)} · <strong>Semester ${b.semester}</strong></p>

    <!-- Pricing & Deal Card -->
    <div class="calc-result-box glass" style="margin:12px 0;">
      <div>
        <span style="font-size:12px;color:var(--mute);">Listing Intent</span>
        <b style="font-size:18px;display:block;">${esc(b.typeLabel)}</b>
      </div>
      <div>
        <span style="font-size:12px;color:var(--mute);">Campus Price</span>
        <b class="price-highlight">${b.price > 0 ? '₹' + Math.round(b.price) : 'FREE'}</b>
      </div>
      ${b.originalPrice > b.price ? `
      <div>
        <span style="font-size:12px;color:var(--mute);">Original MRP</span>
        <span style="text-decoration:line-through;color:var(--mute);">₹${Math.round(b.originalPrice)}</span>
        <b class="savings-highlight" style="font-size:14px;"> (${b.discountPercent}% OFF)</b>
      </div>` : ''}
    </div>

    <!-- Condition Inspection Audit -->
    <div style="background:rgba(255,255,255,0.04);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:12px;font-size:13px;">
      <div style="font-weight:700;margin-bottom:4px;">🔍 Condition Inspection Audit:</div>
      <div>• Physical Quality: <strong>${esc(b.conditionLabel)}</strong></div>
      <div>• Highlighting / Notes: <strong>${esc(b.highlightLevel || 'NONE')}</strong></div>
      <div>• Edition / ISBN: <strong>${esc(b.edition || 'Standard')}</strong> ${b.isbn ? `(ISBN: ${esc(b.isbn)})` : ''}</div>
      <div>• Notes: <em>"${esc(b.conditionNotes || 'Clean condition')}"</em></div>
    </div>

    <!-- Seller Trust Card -->
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);margin-bottom:14px;font-size:13px;">
      <span>Listed by: <strong>${esc(sellerName)}</strong> (${seller?.department || 'Campus Student'})</span>
      <span style="color:var(--amber);font-weight:700;">${sellerRating}</span>
    </div>

    <!-- Action Section -->
    ${!mine && b.available ? `
      ${myListedBooks.length > 0 && (b.type === 'SWAP' || b.type === 'BOTH') ? `
        <label style="margin-bottom:8px;">
          Propose Book Swap (Offer one of your books in return):
          <select id="modalSwapOffer">
            <option value="0">None (Cash / Standard deal)</option>
            ${myListedBooks.map(mb => `<option value="${mb.id}">Offer: ${esc(mb.title)} [Sem ${mb.semester}]</option>`).join('')}
          </select>
        </label>
      ` : ''}

      <label>
        Message &amp; Preferred Campus Meetup Spot:
        <textarea id="mMsg" rows="2" maxlength="240" placeholder="Hi! Could we meet at the Central Library 2nd floor desk today at 4:30 PM?"></textarea>
      </label>
      <p class="err" id="mErr"></p>

      <div style="display:flex;gap:10px;margin-top:10px;">
        <button class="btn amber lg glow-hover" id="mSend" style="flex:1;">
          ${b.type === 'SALE' ? `🛒 Buy for ₹${Math.round(b.price)}` : `🤝 Request ${esc(b.typeLabel)}`}
        </button>
        <button class="btn ghost lg" id="mChatBtn" title="Chat with seller">💬 Chat</button>
      </div>
    ` : `
      <p class="muted center" style="margin-top:14px;">
        ${mine ? '✨ This is your book listing.' : '⚠️ This book is currently reserved or on loan.'}
      </p>
    `}
  `;

  $('#modal').hidden = false;
  $('#mClose').focus();

  if (!mine && b.available) {
    $('#mSend').onclick = async () => {
      try {
        const offId = $('#modalSwapOffer') ? parseInt($('#modalSwapOffer').value || '0') : 0;
        const msg = $('#mMsg').value;
        const dt = b.type === 'SALE' ? 'SALE' : (offId > 0 ? 'SWAP' : (b.type === 'BORROW' ? 'BORROW' : 'EXCHANGE'));

        await api('/exchanges', {
          method: 'POST',
          body: {
            bookId: b.id,
            studentId: state.me,
            message: msg,
            offeredBookId: offId,
            agreedPrice: b.price,
            dealType: dt
          }
        });

        toast(`Request successfully sent for "${b.title}"!`);
        triggerConfetti();
        closeModal();
        await refreshAll();
        location.hash = '#exchanges';
        state.tab = 'outgoing';
        $$('#exTabs button').forEach(x => x.classList.toggle('on', x.dataset.v === 'outgoing'));
        loadExchanges();
      } catch (e) {
        $('#mErr').textContent = e.message;
      }
    };

    const cb = $('#mChatBtn');
    if (cb) cb.onclick = () => { closeModal(); openChat(b.ownerId, b.id); };
  }
}

const closeModal = () => { $('#modal').hidden = true; };
$('#mClose').onclick = closeModal;
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* ---------- P2P CHAT SYSTEM ---------- */
async function openChat(peerStudentId, bookId = 0, exchangeId = 0) {
  state.activeChatPeer = peerStudentId;
  state.activeChatBook = bookId;
  state.activeChatEx = exchangeId;

  const peer = getStudent(peerStudentId);
  const peerName = peer?.name || ('Student #' + peerStudentId);
  const book = state.allBooks.find(b => b.id === bookId);

  $('#chatPeerAvatar').textContent = peerName.charAt(0);
  $('#chatPeerName').textContent = peerName;
  $('#chatBookRef').textContent = book ? `Book: ${book.title} (₹${Math.round(book.price)})` : 'Campus Exchange Thread';

  $('#chatModal').hidden = false;
  await pollChatMessages();

  if (state.chatPollInterval) clearInterval(state.chatPollInterval);
  state.chatPollInterval = setInterval(pollChatMessages, 4000);
}

async function pollChatMessages() {
  if (!state.activeChatPeer || $('#chatModal').hidden) return;
  try {
    const msgs = await api(`/messages?studentA=${state.me}&studentB=${state.activeChatPeer}&bookId=${state.activeChatBook}`);
    const box = $('#chatMessages');
    if (msgs.length) {
      box.innerHTML = msgs.map(m => {
        const mine = m.fromStudentId === state.me;
        return `
          <div class="chat-bubble ${mine ? 'mine' : 'peer'}">
            ${m.isOffer ? `<span class="chat-offer-pill">🏷️ Price Offer: ₹${Math.round(m.offerPrice)}</span><br>` : ''}
            ${esc(m.text)}
            <span class="chat-time">${m.sentAt}</span>
          </div>
        `;
      }).join('');
      box.scrollTop = box.scrollHeight;
    } else {
      box.innerHTML = '<p class="muted sm" style="text-align:center;padding:20px;">No messages yet. Send a note or price offer below!</p>';
    }
  } catch (ignored) {}
}

$('#chatClose').onclick = () => {
  $('#chatModal').hidden = true;
  if (state.chatPollInterval) clearInterval(state.chatPollInterval);
};

$('#chatForm').onsubmit = async e => {
  e.preventDefault();
  const input = $('#chatInput');
  const txt = input.value.trim();
  if (!txt) return;
  try {
    await api('/messages', {
      method: 'POST',
      body: {
        fromStudentId: state.me,
        toStudentId: state.activeChatPeer,
        bookId: state.activeChatBook,
        exchangeId: state.activeChatEx,
        text: txt,
        isOffer: false,
        offerPrice: 0
      }
    });
    input.value = '';
    await pollChatMessages();
  } catch (err) {
    toast(err.message, true);
  }
};

$('#chatOfferBtn').onclick = async () => {
  const pr = prompt('Enter your price counter-offer in ₹:', '200');
  if (!pr || isNaN(pr)) return;
  try {
    await api('/messages', {
      method: 'POST',
      body: {
        fromStudentId: state.me,
        toStudentId: state.activeChatPeer,
        bookId: state.activeChatBook,
        exchangeId: state.activeChatEx,
        text: `Proposed a counter-offer of ₹${pr} for this book.`,
        isOffer: true,
        offerPrice: parseFloat(pr)
      }
    });
    toast(`Offered ₹${pr}`);
    await pollChatMessages();
  } catch (err) {
    toast(err.message, true);
  }
};

// Quick reply pills in chat
$$('.quick-pill').forEach(btn => {
  btn.onclick = () => {
    $('#chatInput').value = btn.dataset.txt;
    $('#chatInput').focus();
  };
});

/* ---------- FAIR RESALE PRICE CALCULATOR ---------- */
function initPriceCalculator() {
  function updateCalc() {
    const mrp = parseFloat($('#cMrp').value);
    const cond = $('#cCond').value;
    const sems = parseInt($('#cSem').value);
    const hl = $('#cHl').value;

    $('#calcMrpVal').textContent = '₹' + mrp;
    $('#calcSemVal').textContent = sems === 0 ? 'Brand New (0 Semesters)' : `${sems} Semester${sems > 1 ? 's' : ''}`;

    const condMultiplier = { LIKE_NEW: 1.0, GOOD: 0.75, FAIR: 0.5, WORN: 0.25 }[cond] || 0.75;
    const ageMultiplier = Math.max(0.6, 1.0 - (sems * 0.08));
    const hlMultiplier = { NONE: 1.0, LIGHT: 0.95, MODERATE: 0.88, HEAVY: 0.78 }[hl] || 1.0;

    let suggested = mrp * 0.55 * condMultiplier * ageMultiplier * hlMultiplier;
    suggested = Math.round(suggested / 10) * 10;
    if (suggested < 50) suggested = 50;

    const savings = Math.max(0, mrp - suggested);
    const savingsPct = Math.round((savings / mrp) * 100);

    $('#calcSuggested').textContent = '₹' + suggested;
    $('#calcSavings').textContent = `₹${savings} (${savingsPct}% OFF)`;

    const badge = $('#calcDealBadge');
    if (savingsPct >= 65) {
      badge.textContent = 'Steal Deal 🔥';
      badge.style.background = 'var(--rose)';
    } else if (savingsPct >= 45) {
      badge.textContent = 'Great Campus Price ✨';
      badge.style.background = 'var(--amber)';
    } else {
      badge.textContent = 'Fair Resale 👍';
      badge.style.background = 'var(--emerald)';
    }
  }

  $('#cMrp').oninput = updateCalc;
  $('#cCond').onchange = updateCalc;
  $('#cSem').oninput = updateCalc;
  $('#cHl').onchange = updateCalc;
  updateCalc();

  $('#calcApplyBtn').onclick = () => {
    const suggested = $('#calcSuggested').textContent.replace('₹', '');
    const mrp = $('#cMrp').value;
    $('#listingPrice').value = suggested;
    $('#listingMrp').value = mrp;
    $('#calcModal').hidden = true;
    location.hash = '#list';
    toast(`Applied ₹${suggested} recommended price to the listing form!`);
  };

  $('#calcClose').onclick = () => { $('#calcModal').hidden = true; };
  $('#navCalcBtn').onclick = () => { $('#calcModal').hidden = false; };
  $('#heroCalcBtn').onclick = () => { $('#calcModal').hidden = false; };
  $('#formCalcBtn').onclick = () => {
    const curMrp = parseFloat($('#listingMrp').value) || 650;
    $('#cMrp').value = curMrp;
    $('#calcModal').hidden = false;
    updateCalc();
  };
}

/* ---------- CAMPUS MEETUP PLANNER ---------- */
function openMeetupModal(exchangeId) {
  const ex = [...state.ex.incoming, ...state.ex.outgoing].find(x => x.id === exchangeId);
  if (!ex) return;
  $('#meetupForm').dataset.exId = exchangeId;
  $('#meetupTimeInput').value = ex.meetupTime || 'Today 4:30 PM (after classes)';
  $('#meetupSpotSel').value = ex.meetupSpot || 'Central Library — 2nd Floor Reference Desk';
  $('#meetupModal').hidden = false;
}

$('#meetupClose').onclick = () => { $('#meetupModal').hidden = true; };

$('#meetupForm').onsubmit = async e => {
  e.preventDefault();
  const id = parseInt(e.target.dataset.exId);
  const spot = $('#meetupSpotSel').value;
  const time = $('#meetupTimeInput').value;
  const notes = $('#meetupNotesInput').value;
  try {
    await api(`/exchanges/${id}/meetup`, {
      method: 'POST',
      body: { studentId: state.me, location: spot, scheduledTime: time, notes }
    });
    toast(`Meetup confirmed at ${spot}!`);
    $('#meetupModal').hidden = true;
    await refreshAll();
  } catch (err) {
    $('#meetupErr').textContent = err.message;
  }
};

/* ---------- SECURITY PIN & RECEIPT MODAL ---------- */
function openReceiptModal(exchangeId) {
  const r = [...state.ex.incoming, ...state.ex.outgoing].find(x => x.id === exchangeId);
  if (!r) return;
  const isSeller = r.ownerId === state.me;

  $('#receiptPin').textContent = r.securityPin || '582-194';
  $('#receiptDetails').innerHTML = `
    <div class="kv"><span>Textbook</span><b>${esc(r.bookTitle)}</b></div>
    <div class="kv"><span>Deal Type</span><b>${esc(r.dealType || 'EXCHANGE')}</b></div>
    ${r.agreedPrice > 0 ? `<div class="kv"><span>Agreed Price</span><b>₹${Math.round(r.agreedPrice)}</b></div>` : ''}
    <div class="kv"><span>Meetup Safe Zone</span><b>${esc(r.meetupSpot || 'Central Library')}</b></div>
    <div class="kv"><span>Meeting Time</span><b>${esc(r.meetupTime || 'Today')}</b></div>
    <div class="kv"><span>Status</span><b>${esc(r.status)}</b></div>
  `;

  const verifySec = $('#pinVerifySec');
  if (isSeller && r.status === 'APPROVED') {
    verifySec.hidden = false;
    $('#verifyPinBtn').onclick = async () => {
      const pin = $('#verifyPinInput').value.trim();
      const err = $('#pinVerifyErr');
      err.textContent = '';
      try {
        const res = await api(`/exchanges/${r.id}/verify-pin`, {
          method: 'POST',
          body: { studentId: state.me, pin }
        });
        if (res.verified) {
          toast('PIN Verified! Identity confirmed. Completing handoff...');
          await api(`/exchanges/${r.id}/complete`, { method: 'POST', body: { studentId: state.me } });
          triggerConfetti();
          $('#receiptModal').hidden = true;
          await refreshAll();
          openReviewModal(r.id, r.requesterId);
        } else {
          err.textContent = 'PIN did not match. Please verify with the student.';
        }
      } catch (ex) {
        err.textContent = ex.message;
      }
    };
  } else {
    verifySec.hidden = true;
  }

  $('#receiptModal').hidden = false;
}

$('#receiptClose').onclick = () => { $('#receiptModal').hidden = true; };
$('#printReceiptBtn').onclick = () => window.print();

/* ---------- STUDENT WISHLIST ---------- */
async function toggleWishlist(bookId) {
  try {
    const res = await api('/wishlist/toggle', {
      method: 'POST',
      body: { studentId: state.me, bookId }
    });
    if (res.wishlisted) {
      state.wishlist.add(bookId);
      toast('Added textbook to your wishlist ❤️');
    } else {
      state.wishlist.delete(bookId);
      toast('Removed from wishlist');
    }
    $('#navWishCount').textContent = state.wishlist.size;
    $('#userWishNum').textContent = state.wishlist.size;
    $$(`[data-wish="${bookId}"]`).forEach(btn => {
      btn.classList.toggle('active', res.wishlisted);
      btn.textContent = res.wishlisted ? '❤️' : '🤍';
    });
  } catch (err) {
    toast(err.message, true);
  }
}

async function openWishlistModal() {
  $('#wishlistModal').hidden = false;
  try {
    const items = await api(`/wishlist?student=${state.me}`);
    const grid = $('#wishlistGrid');
    $('#wishCountText').textContent = `${items.length} saved textbook${items.length === 1 ? '' : 's'}`;
    if (items.length) {
      grid.innerHTML = items.map(b => `
        <div class="glass" style="padding:14px;display:flex;align-items:center;justify-content:space-between;border-radius:14px;">
          <div>
            <h4 style="margin:0 0 4px;font-size:16px;">${esc(b.title)}</h4>
            <span class="muted sm">${esc(b.author)} · Sem ${b.semester} · ${b.price > 0 ? '₹' + Math.round(b.price) : 'Free Pass'}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn amber sm" data-open="${b.id}">View</button>
            <button class="btn ghost sm" data-unwish="${b.id}">Remove</button>
          </div>
        </div>
      `).join('');
    } else {
      grid.innerHTML = '<p class="empty glass">Your wishlist is empty. Save books you need for upcoming semesters!</p>';
    }
  } catch (e) {
    toast('Could not load wishlist', true);
  }
}
$('#wishlistClose').onclick = () => { $('#wishlistModal').hidden = true; };
$('#navWishlistBtn').onclick = openWishlistModal;

/* ---------- PEER REVIEWS & RATINGS ---------- */
function openReviewModal(exchangeId, toStudentId) {
  const peer = getStudent(toStudentId);
  const peerName = peer?.name || ('Student #' + toStudentId);

  $('#reviewPeerDesc').textContent = `Rate your textbook exchange with ${peerName}`;
  $('#reviewForm').dataset.exId = exchangeId;
  $('#reviewForm').dataset.toStudent = toStudentId;
  $('#reviewModal').hidden = false;
  loadPeerReviews(toStudentId);
}

async function loadPeerReviews(studentId) {
  try {
    const list = await api(`/reviews?student=${studentId}`);
    const box = $('#peerReviewsList');
    if (list.length) {
      box.innerHTML = list.map(r => `
        <div style="padding:8px 0;border-bottom:1px solid var(--line);font-size:13px;">
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--amber);font-weight:700;">${'★'.repeat(r.rating)}</span>
            <span class="chip sm">${esc(r.tag)}</span>
          </div>
          <p style="margin:4px 0 0;color:var(--mute);">"${esc(r.comment)}"</p>
        </div>
      `).join('');
    } else {
      box.innerHTML = '<p class="muted sm">No reviews yet for this classmate. Be the first!</p>';
    }
  } catch (ignored) {}
}

// Star rating interactive click
$$('#starRating .star').forEach(s => {
  s.onclick = () => {
    const v = parseInt(s.dataset.val);
    $('#ratingVal').value = v;
    $$('#starRating .star').forEach(x => {
      x.classList.toggle('on', parseInt(x.dataset.val) <= v);
    });
  };
});

$('#reviewClose').onclick = () => { $('#reviewModal').hidden = true; };

$('#reviewForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  const toStudent = parseInt(f.dataset.toStudent);
  const exId = parseInt(f.dataset.exId);
  const rating = parseInt($('#ratingVal').value);
  const tag = $('#reviewTagSel').value;
  const comment = $('#reviewComment').value;

  try {
    await api('/reviews', {
      method: 'POST',
      body: {
        fromStudentId: state.me,
        toStudentId: toStudent,
        bookId: 0,
        exchangeId: exId,
        rating,
        tag,
        comment
      }
    });
    toast('Review and karma points successfully awarded! ⭐');
    triggerConfetti();
    $('#reviewModal').hidden = true;
    await refreshAll();
  } catch (err) {
    $('#reviewErr').textContent = err.message;
  }
};

/* ---------- EXCHANGES RENDERING ---------- */
function exCard(r, dir) {
  const otherId = dir === 'incoming' ? r.requesterId : r.ownerId;
  const other = dir === 'incoming' ? r.requesterName : r.ownerName;
  const acts = [];

  if (dir === 'incoming' && r.status === 'PENDING') {
    acts.push(`
      <button class="btn emerald sm" data-act="approve" data-id="${r.id}">Approve Offer</button>
      <button class="btn danger sm" data-act="decline" data-id="${r.id}">Decline</button>
    `);
  }

  if (r.status === 'APPROVED') {
    acts.push(`
      <button class="btn amber sm" data-act="meetup" data-id="${r.id}">📍 Meetup Spot</button>
      <button class="btn ghost sm" data-act="receipt" data-id="${r.id}">🔐 View PIN (${r.securityPin || '***'})</button>
      <button class="btn emerald sm" data-act="complete" data-id="${r.id}">Mark Complete</button>
    `);
  }

  if (r.status === 'COMPLETED') {
    acts.push(`
      <button class="btn ghost sm" data-act="review" data-id="${r.id}" data-peer="${otherId}">⭐ Rate Classmate</button>
    `);
  }

  // Swap offer details if available
  let swapOfferHtml = '';
  if (r.offeredBookTitle) {
    swapOfferHtml = `<div style="font-size:12px;color:var(--emerald);margin-top:2px;">🔄 Offered in Swap: <strong>${esc(r.offeredBookTitle)}</strong> by ${esc(r.offeredBookAuthor || '')}</div>`;
  }

  return `
    <div class="glass ex">
      <div class="ex-main">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="ex-deal-badge chip ${r.dealType?.toLowerCase() || 'swap'}">${esc(r.dealType || 'DEAL')}</span>
          <h4>${esc(r.bookTitle)}</h4>
        </div>
        <p>${dir === 'incoming' ? 'From' : 'To'} <strong>${esc(other)}</strong> · ${r.agreedPrice > 0 ? '₹' + Math.round(r.agreedPrice) + ' · ' : ''}“${esc(r.message)}”</p>
        ${swapOfferHtml}
        ${r.meetupSpot ? `<div class="ex-meetup">📍 <strong>Safe Zone:</strong> ${esc(r.meetupSpot)} (${esc(r.meetupTime)})</div>` : ''}
      </div>

      <div class="acts">
        <button type="button" class="btn ghost sm" data-chat-peer="${otherId}" data-chat-book="${r.bookId}" title="Chat">💬 Chat</button>
        <span class="badge b-${r.status}">${r.status}</span>
        ${acts.join('')}
      </div>
    </div>
  `;
}

async function loadExchanges() {
  state.ex = await api('/exchanges?student=' + state.me);
  $('#cIn').textContent = state.ex.incoming.length;
  $('#cOut').textContent = state.ex.outgoing.length;
  const l = state.ex[state.tab];
  const list = $('#exList');
  if (l.length) {
    list.innerHTML = l.map(r => exCard(r, state.tab)).join('');
  } else {
    list.innerHTML = `<p class="empty glass">No ${state.tab} requests for ${esc(stuName(state.me))} yet.</p>`;
  }
}

/* ---------- ANALYTICS RENDERING ---------- */
async function loadAnalytics() {
  const [a, log] = await Promise.all([api('/analytics'), api('/notifications')]);

  // Books by Subject Bars
  const maxSub = Math.max(1, ...Object.values(a.bySubject));
  $('#bySubject').innerHTML = Object.entries(a.bySubject).map(([k, v]) => `
    <div class="bar">
      <span>${esc(k)}</span>
      <div><i style="width:${(v / maxSub) * 100}%"></i></div>
      <b>${v}</b>
    </div>
  `).join('');

  // Books by Semester Bars (1–8)
  if (a.bySemester) {
    const maxSem = Math.max(1, ...Object.values(a.bySemester));
    $('#bySemester').innerHTML = Object.entries(a.bySemester).map(([k, v]) => `
      <div class="bar">
        <span>${esc(k)}</span>
        <div><i style="width:${(v / maxSem) * 100}%;background:linear-gradient(90deg,var(--indigo),var(--cyan));"></i></div>
        <b>${v}</b>
      </div>
    `).join('');
  }

  // Donut chart of listing types
  const cols = { 'For Sale': '#f5a524', 'Swap / Exchange': '#2dd4a0', 'Sale or Exchange': '#6ee0f0', 'Borrow': '#7c8cff', 'Free pass': '#d9b8ff' };
  const tot = Object.values(a.byType).reduce((x, y) => x + y, 0) || 1;
  let acc = 0;
  $('#donut').style.background = 'conic-gradient(' + Object.entries(a.byType).map(([k, v]) => {
    const s = acc;
    acc += (v / tot) * 100;
    const c = cols[k] || '#f5a524';
    return `${c} ${s}% ${acc}%`;
  }).join(',') + ')';

  $('#donutLegend').innerHTML = Object.entries(a.byType).map(([k, v]) => {
    const c = cols[k] || '#f5a524';
    return `<li><i style="background:${c}"></i>${esc(k)} · <strong>${v}</strong></li>`;
  }).join('');

  // Shelf health
  const st = a.exchangeStatus;
  $('#health').innerHTML = [
    ['Available on campus', a.availability.available],
    ['Reserved / In handoff', a.availability.onLoan],
    ['Average condition rating', Math.round(a.condition.average * 100) + '%'],
    ['Pending request queue', st.PENDING || 0],
    ['Completed exchanges &amp; sales', st.COMPLETED || 0],
    ['Audit events logged', a.workerEvents]
  ].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('');

  // Top students leaderboard
  $('#top').innerHTML = a.topStudents.map(s => `
    <li><strong>${esc(s.name)}</strong> (${esc(s.department)}) — ${s.karma} karma · ★ ${s.rating}</li>
  `).join('');

  // Audit worker log
  $('#log').innerHTML = log.length ? log.map(l => `<li>${esc(l)}</li>`).join('') : '<li>Worker waiting for campus activity…</li>';
}

async function refreshAll() {
  await Promise.all([loadCurrentStudent(), refreshMeta(), loadBooks(), loadExchanges(), loadAnalytics()]);
}

/* ---------- EVENT LISTENERS & ROUTING ---------- */
document.addEventListener('click', async e => {
  // Book card opening
  const card = e.target.closest('.book');
  const openBtn = e.target.closest('[data-open]');
  const wishBtn = e.target.closest('[data-wish]');
  const chatBtn = e.target.closest('[data-chat-peer]');
  const unwishBtn = e.target.closest('[data-unwish]');

  if (unwishBtn) {
    e.stopPropagation();
    await toggleWishlist(parseInt(unwishBtn.dataset.unwish));
    openWishlistModal();
    return;
  }

  const audioBtn = e.target.closest('[data-audio]');
  if (audioBtn) {
    e.stopPropagation();
    const bookId = parseInt(audioBtn.dataset.audio);
    playBookAudio(bookId, audioBtn);
    return;
  }

  if (wishBtn) {
    e.stopPropagation();
    await toggleWishlist(parseInt(wishBtn.dataset.wish));
    return;
  }

  if (chatBtn) {
    e.stopPropagation();
    openChat(parseInt(chatBtn.dataset.chatPeer), parseInt(chatBtn.dataset.chatBook || '0'));
    return;
  }

  if (openBtn) {
    e.stopPropagation();
    openModal(parseInt(openBtn.dataset.open));
    return;
  }

  if (card) {
    openModal(parseInt(card.dataset.id));
    return;
  }

  // Exchange actions
  const act = e.target.closest('[data-act]');
  if (act) {
    const actType = act.dataset.act;
    const exId = parseInt(act.dataset.id);

    if (actType === 'meetup') {
      openMeetupModal(exId);
      return;
    }
    if (actType === 'receipt') {
      openReceiptModal(exId);
      return;
    }
    if (actType === 'review') {
      openReviewModal(exId, parseInt(act.dataset.peer));
      return;
    }

    try {
      await api(`/exchanges/${exId}/${actType}`, {
        method: 'POST',
        body: { studentId: state.me }
      });
      const msgs = {
        approve: 'Approved! 6-digit security PIN generated. Schedule safe meetup.',
        decline: 'Request declined.',
        complete: 'Transaction complete! Ownership transferred.'
      };
      toast(msgs[actType] || 'Action completed');
      if (actType === 'approve' || actType === 'complete') triggerConfetti();
      await refreshAll();
    } catch (er) {
      toast(er.message, true);
    }
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    $('#authModal').hidden = true;
    $('#chatModal').hidden = true;
    $('#calcModal').hidden = true;
    $('#meetupModal').hidden = true;
    $('#wishlistModal').hidden = true;
    $('#reviewModal').hidden = true;
    $('#receiptModal').hidden = true;
  }
});

/* Search and Filters wiring */
const search = debounce(v => {
  state.q = v;
  $('#q').value = v;
  $('#navSearch').value = v;
  loadBooks();
});
$('#q').oninput = e => search(e.target.value);
$('#navSearch').oninput = e => search(e.target.value);
$('#navSearch').onkeydown = e => { if (e.key === 'Enter') location.hash = '#marketplace'; };

$('#fSubject').onchange = e => { state.subject = e.target.value; loadBooks(); };
$('#fSemester').onchange = e => { state.semester = e.target.value; loadBooks(); };
$('#fAuthor').oninput = debounce(e => { state.author = e.target.value.trim(); loadBooks(); }, 200);
$('#fCond').onchange = e => { state.condition = e.target.value; loadBooks(); };
$('#fMaxPrice').onchange = e => { state.maxPrice = e.target.value; loadBooks(); };
$('#fSort').onchange = e => { state.sort = e.target.value; loadBooks(); };
$('#fAvail').onchange = e => { state.avail = e.target.checked; loadBooks(); };

$('#fType').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#fType button').forEach(x => x.classList.toggle('on', x === b));
  state.type = b.dataset.v;
  loadBooks();
};

function resetFilters() {
  state.q = '';
  state.subject = '';
  state.semester = '';
  state.author = '';
  state.type = '';
  state.condition = '';
  state.maxPrice = '';
  state.sort = 'newest';
  state.avail = false;

  $('#q').value = '';
  $('#navSearch').value = '';
  $('#fSubject').value = '';
  $('#fSemester').value = '';
  $('#fAuthor').value = '';
  $('#fCond').value = '';
  $('#fMaxPrice').value = '';
  $('#fSort').value = 'newest';
  $('#fAvail').checked = false;
  $$('#fType button').forEach(x => x.classList.toggle('on', x.dataset.v === ''));

  loadBooks();
  toast('Filters reset');
}
$('#clearFiltersBtn').onclick = resetFilters;

$('#exTabs').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#exTabs button').forEach(x => x.classList.toggle('on', x === b));
  state.tab = b.dataset.v;
  loadExchanges();
};

$('#meSel').onchange = async e => {
  state.me = parseInt(e.target.value);
  localStorage.setItem('bookloop_me', state.me);
  await loadCurrentStudent();
  await refreshAll();
  toast(`Now acting as ${state.currentStudent.name}`);
};

$('#reqForm textarea').oninput = e => {
  $('#msgCount').textContent = `${e.target.value.length} / 240`;
};

/* Book Creation Form Submission */
$('#bookForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  const err = $('#bookErr');
  err.textContent = '';
  $$('input', f).forEach(i => i.classList.remove('bad'));

  const formData = new FormData(f);
  const body = Object.fromEntries(formData);
  body.studentId = state.me;

  for (const k of ['title', 'author', 'course', 'subject']) {
    if (!body[k] || !body[k].trim()) {
      f[k].classList.add('bad');
      err.textContent = `Please fill in ${k} to list this textbook.`;
      f[k].focus();
      return;
    }
  }

  if (!/^[A-Za-z0-9 ]{4,12}$/.test(body.course.trim())) {
    f.course.classList.add('bad');
    err.textContent = 'Course code must be 4–12 letters or digits, like 25CSE0202.';
    return;
  }

  try {
    const b = await api('/books', { method: 'POST', body });
    toast(`Published "${b.title}" (Sem ${b.semester})!`);
    triggerConfetti();
    f.reset();
    $('#listingPrice').value = '250';
    $('#listingMrp').value = '650';
    await refreshAll();
    location.hash = '#marketplace';
  } catch (er) {
    err.textContent = er.message;
    toast(er.message, true);
  }
};

/* Quick Request Submission */
$('#reqForm').onsubmit = async e => {
  e.preventDefault();
  const err = $('#reqErr');
  err.textContent = '';
  const id = parseInt($('#reqBook').value);
  if (!id) {
    err.textContent = 'Please pick an available book first.';
    return;
  }
  const offId = parseInt($('#reqOfferedBook')?.value || '0');
  const msg = e.target.message.value;

  try {
    const book = state.allBooks.find(b => b.id === id);
    const dt = book?.type === 'SALE' ? 'SALE' : (offId > 0 ? 'SWAP' : 'EXCHANGE');

    await api('/exchanges', {
      method: 'POST',
      body: {
        bookId: id,
        studentId: state.me,
        message: msg,
        offeredBookId: offId,
        agreedPrice: book?.price || 0,
        dealType: dt
      }
    });

    toast('Request successfully submitted!');
    triggerConfetti();
    e.target.reset();
    $('#msgCount').textContent = '0 / 240';
    await refreshAll();
    location.hash = '#exchanges';
    state.tab = 'outgoing';
    $$('#exTabs button').forEach(x => x.classList.toggle('on', x.dataset.v === 'outgoing'));
    loadExchanges();
  } catch (er) {
    err.textContent = er.message;
    toast(er.message, true);
  }
};

/* CSV Import */
$('#csvIn').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const r = await fetch('/api/import?student=' + state.me, {
      method: 'POST',
      body: await file.text()
    }).then(x => x.json());
    toast(`Imported ${r.imported} book(s)` + (r.errors?.length ? `, ${r.errors.length} skipped` : ''));
    await refreshAll();
  } catch {
    toast('Could not parse that CSV', true);
  }
  e.target.value = '';
};

$('#navChatBtn').onclick = () => {
  const peers = state.students.filter(s => s.id !== state.me);
  if (peers.length > 0) openChat(peers[0].id);
};

/* ---------- INITIALIZATION ---------- */

/* ---------- TTS AUDIO PLAYBACK ---------- */
function playBookAudio(bookId, btn) {
  const b = state.allBooks.find(x => x.id === bookId) || state.books.find(x => x.id === bookId);
  if (!b) return;
  if (!('speechSynthesis' in window)) {
    toast('Audio playback is not supported in this browser.', true);
    return;
  }
  window.speechSynthesis.cancel();
  const text = `${b.title}, by ${b.author}. Semester ${b.semester}, ${b.subject}. Condition is ${b.conditionLabel}. Listed for ${b.price > 0 ? b.price + ' rupees' : 'free pass'}.`;
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1.0;
  if (btn) btn.classList.add('speaking');
  utter.onend = () => { if (btn) btn.classList.remove('speaking'); };
  utter.onerror = () => { if (btn) btn.classList.remove('speaking'); };
  window.speechSynthesis.speak(utter);
  toast(`🔊 Reading "${b.title}"`);
}

/* ---------- SECURITY QR CODE SVG GENERATOR ---------- */
function generatePinQrSvg(pin) {
  const code = String(pin || '582194').replace(/\D/g, '');
  let rects = '';
  const size = 25;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isCorner1 = (r < 7 && c < 7) && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      const isCorner2 = (r < 7 && c >= size - 7) && (r === 0 || r === 6 || c === size - 7 || c === size - 1 || (r >= 2 && r <= 4 && c >= size - 5 && c <= size - 3));
      const isCorner3 = (r >= size - 7 && c < 7) && (r === size - 7 || r === size - 1 || c === 0 || c === 6 || (r >= size - 5 && r <= size - 3 && c >= 2 && c <= 4));
      const pseudoBit = ((r * 7 + c * 13 + (code.charCodeAt((r + c) % (code.length || 1)) || 48)) % 2 === 0);
      if (isCorner1 || isCorner2 || isCorner3 || pseudoBit) {
        rects += `<rect x="${c * 4}" y="${r * 4}" width="4" height="4" fill="#0f172a" />`;
      }
    }
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">${rects}</svg>`;
}

/* ---------- LOOPBOT AI CAMPUS CHATBOT ---------- */
function initChatbot() {
  const toggleBtn = $('#chatbotToggle');
  const win = $('#chatbotWindow');
  const closeBtn = $('#chatbotClose');
  const clearBtn = $('#botClearBtn');
  const form = $('#botForm');
  const input = $('#botInput');
  const msgs = $('#botMessages');
  const chips = $('#botChips');

  if (!toggleBtn || !win) return;

  // Bulletproof Toggle
  toggleBtn.onclick = () => {
    const isHidden = win.hasAttribute('hidden') || win.classList.contains('hidden') || win.style.display === 'none';
    if (isHidden) {
      win.removeAttribute('hidden');
      win.classList.remove('hidden');
      win.style.display = 'flex';
      if (input) setTimeout(() => input.focus(), 150);
    } else {
      win.setAttribute('hidden', '');
      win.classList.add('hidden');
      win.style.display = 'none';
    }
  };

  if (closeBtn) {
    closeBtn.onclick = () => {
      win.setAttribute('hidden', '');
      win.classList.add('hidden');
      win.style.display = 'none';
    };
  }

  if (clearBtn) {
    clearBtn.onclick = () => {
      msgs.innerHTML = `
        <div class="bot-msg bot">
          <span class="bot-avatar">🤖</span>
          <div class="bot-bubble">
            Chat cleared! I am ready for your next campus query. Ask about course books, handwritten notes, study pods, bounties, or safe zones!
          </div>
        </div>
      `;
      toast('LoopBot conversation reset');
    };
  }

  function addBotMsg(text, isUser = false) {
    const bubble = document.createElement('div');
    bubble.className = `msg-bubble ${isUser ? 'msg-user' : 'msg-bot'}`;
    bubble.innerHTML = isUser ? esc(text) : text;
    msgs.appendChild(bubble);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'bot-typing-indicator';
    indicator.id = 'botTyping';
    indicator.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
    msgs.appendChild(indicator);
    msgs.scrollTop = msgs.scrollHeight;
    return indicator;
  }

  function handleQuery(q) {
    const query = q.trim();
    if (!query) return;
    addBotMsg(query, true);
    if (input) input.value = '';

    const typing = showTypingIndicator();

    setTimeout(() => {
      if (typing) typing.remove();
      const lower = query.toLowerCase();
      let reply = '';

      if (lower.includes('note') || lower.includes('handwritten') || lower.includes('pyq') || lower.includes('exam paper')) {
        reply = `📝 <strong>Handwritten Notes &amp; PYQ Vault:</strong><br>
        We have verified exam notes and solved previous year papers shared by campus toppers! Navigating to the Notes Vault...`;
        const el = $('#notesVault');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('pod') || lower.includes('study group') || lower.includes('circle')) {
        reply = `👥 <strong>Campus Study Pods:</strong><br>
        Join collaborative peer groups for Java (25CSE0202), ML (25AIM0302), and Math to prepare for midterms! Navigating to Study Pods...`;
        const el = $('#studyPods');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('bounty') || lower.includes('wanted') || lower.includes('request') || lower.includes("can't find")) {
        reply = `🎯 <strong>Campus Bounty Board:</strong><br>
        Can't find a textbook? Post a wanted request or fulfill a classmate's bounty for instant karma! Navigating to Bounty Board...`;
        const el = $('#requestBoard');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('eco') || lower.includes('bank') || lower.includes('donate') || lower.includes('drop')) {
        reply = `🌿 <strong>Campus Eco Book Bank:</strong><br>
        Drop old textbooks in campus eco-boxes (Library Foyer, Hostel B, SAC) to protect trees and support juniors. Pledge a book for an Eco-Hero Certificate! Navigating...`;
        const el = $('#bookBank');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('leaderboard') || lower.includes('karma') || lower.includes('rank') || lower.includes('top')) {
        reply = `🏆 <strong>Campus Karma Leaderboard:</strong><br>
        Top exchangers earn badges, trust stars, and campus recognition! You currently have <strong>${state.currentStudent?.karma || 35} Karma</strong>. Navigating...`;
        const el = $('#leaderboard');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('viva') || lower.includes('questions') || lower.includes('java')) {
        reply = `🎓 <strong>Top 25CSE0202 Java Viva Defense Q&amp;As:</strong><br>
        1️⃣ <strong>OOP Pillars:</strong> Encapsulation (Book/Student models), Inheritance (Student extends Person), Polymorphism (Repository interfaces), Abstraction.<br>
        2️⃣ <strong>Concurrency:</strong> Atomic deal finalization guarded by <code>ReentrantLock</code>.<br>
        3️⃣ <strong>Streams API:</strong> Catalog filtered and sorted using <code>.filter()</code> and <code>.sorted()</code>.<br>
        4️⃣ <strong>Exceptions:</strong> Custom <code>BookUnavailableException</code> and <code>DuplicateBookException</code>.`;
      } else if (lower.includes('swap') || lower.includes('exchange') || lower.includes('how to swap')) {
        reply = `<strong>How Peer Swapping Works:</strong><br>
        1️⃣ Find a book with <em>"Swap / Exchange"</em> badge.<br>
        2️⃣ Click <strong>Details</strong> &rarr; <strong>Propose Swap</strong> and select one of your listed books.<br>
        3️⃣ The owner reviews your offer and accepts.<br>
        4️⃣ Meet at an official Campus Safe Zone and verify the 6-digit PIN to finalize!`;
      } else if (lower.includes('pin') || lower.includes('verify') || lower.includes('security') || lower.includes('qr')) {
        reply = `<strong>6-Digit Security PIN &amp; Live QR Code:</strong><br>
        Every approved deal generates a unique 6-digit handoff PIN with an instant SVG QR code. The buyer verifies physical book condition first, then reveals the PIN to the seller to finalize atomically!`;
      } else if (lower.includes('free') || lower.includes('gift') || lower.includes('pass')) {
        reply = `<strong>Campus Free Pass Initiative:</strong><br>
        Generous seniors pass down textbooks for <strong>₹0</strong>! Filtering marketplace for Free Pass books now. 🎁`;
        $('#fType').value = 'FREE_PASS';
        state.type = 'FREE_PASS';
        loadBooks();
        const m = $('#marketplace');
        if (m) m.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('recommend') || lower.includes('sem') || lower.includes('syllabus') || lower.includes('branch')) {
        const mySem = state.currentStudent?.semester || 3;
        const myDept = state.currentStudent?.department || 'CSE';
        reply = `✨ <strong>Recommendations for ${esc(state.currentStudent?.name || 'you')}:</strong><br>
        Filtering marketplace for <strong>${esc(myDept)} — Semester ${mySem}</strong> core subjects! Scroll to the catalog to view your recommended textbooks.`;
        $('#fSemester').value = String(mySem);
        state.semester = String(mySem);
        loadBooks();
        const m = $('#marketplace');
        if (m) m.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('safe') || lower.includes('meet') || lower.includes('where') || lower.includes('location')) {
        reply = `📍 <strong>Designated Campus Safe Zones:</strong><br>
        • <strong>Central Library 2nd Fl Reference Desk</strong> (9am–7:30pm, CCTV & Guard)<br>
        • <strong>Student Activity Center (SAC) Lounge</strong><br>
        • <strong>Main Campus Canteen Foyer</strong><br>
        • <strong>CSE Dept Corridor</strong><br>
        Check the interactive <em>Campus Safe Map</em> on the page!`;
        const m = $('#campusMap');
        if (m) m.scrollIntoView({ behavior: 'smooth' });
      } else if (lower.includes('library') || lower.includes('open library') || lower.includes('online')) {
        reply = `🏛️ <strong>Digital Campus Library:</strong><br>
        Check the Library section below to search millions of books live via <strong>OpenLibrary.org</strong>, read online editions, and inspect your 3D digital campus reading pass!`;
        const m = $('#library');
        if (m) m.scrollIntoView({ behavior: 'smooth' });
      } else {
        reply = `👋 Hi! I'm <strong>LoopBot</strong>, your 24/7 campus book assistant. You can ask me:
        <br>• <em>"Recommend books for my semester"</em>
        <br>• <em>"Show handwritten notes and PYQs"</em>
        <br>• <em>"Where are the safe meetup spots?"</em>
        <br>• <em>"How does the handoff PIN work?"</em>
        <br>• <em>"Join a study pod"</em>
        <br>• <em>"Viva questions for Java"</em>`;
      }

      addBotMsg(reply);
    }, 280);
  }

  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      handleQuery(input.value);
    };
  }

  if (chips) {
    chips.onclick = e => {
      const chip = e.target.closest('.bot-chip, .chip-question');
      if (chip) {
        const query = chip.dataset.q || chip.textContent.replace(/^[✨💡📍📦🎁📚]s*/, '');
        handleQuery(query);
      }
    };
  }
}

/* ---------- SEARCH RECOMMENDATION ENGINE ---------- */
function initRecommendations() {
  const recBtn = $('#recBtn');
  if (recBtn) {
    recBtn.onclick = () => {
      const sem = state.currentStudent?.semester || 3;
      const dept = state.currentStudent?.department || 'Computer Science';
      
      $('#fSemester').value = String(sem);
      state.semester = String(sem);
      
      let matchedSubject = '';
      if (dept.includes('CSE') || dept.includes('AI') || dept.includes('ML')) matchedSubject = 'Computer Science';
      else if (dept.includes('ECE') || dept.includes('Electronics')) matchedSubject = 'Electronics';
      else if (dept.includes('Mechanical')) matchedSubject = 'Mechanical';
      else if (dept.includes('Math')) matchedSubject = 'Mathematics';
      
      if (matchedSubject) {
        $('#fSubject').value = matchedSubject;
        state.subject = matchedSubject;
      }
      
      loadBooks();
      toast(`✨ Recommending books for ${esc(state.currentStudent?.name || 'you')} (Sem ${sem} · ${matchedSubject || dept})!`);
      const m = $('#marketplace');
      if (m) m.scrollIntoView({ behavior: 'smooth' });
    };
  }

  const recPills = $('#recPills');
  if (recPills) {
    recPills.onclick = e => {
      const pill = e.target.closest('[data-rec]');
      if (!pill) return;
      const act = pill.dataset.rec;
      
      $('.rec-chip', recPills).forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      if (act === 'my_sem') {
        const sem = state.currentStudent?.semester || 3;
        $('#fSemester').value = String(sem);
        state.semester = String(sem);
        loadBooks();
        toast(`Filtered to your current Semester ${sem}`);
      } else if (act === 'discount') {
        state.books = state.allBooks.filter(b => b.discountPercent >= 60);
        renderCatalogBooks();
        toast(`Showing books with >60% savings!`);
      } else if (act === 'like_new') {
        $('#fCondition').value = 'LIKE_NEW';
        state.condition = 'LIKE_NEW';
        loadBooks();
        toast(`Filtered to pristine / like-new books`);
      } else if (act === 'free') {
        $('#fType').value = 'FREE_PASS';
        state.type = 'FREE_PASS';
        loadBooks();
        toast(`Filtered to 100% Free Pass books 🎁`);
      } else if (act === 'popular') {
        $('#fSort').value = 'popular';
        state.sort = 'popular';
        loadBooks();
        toast(`Sorted by most popular campus reads`);
      } else if (act === 'bundler') {
        openBundlerModal();
      }
    };
  }
}

/* ---------- CAMPUS & GLOBAL DIGITAL LIBRARY (OPEN LIBRARY API) ---------- */
async function searchOpenLibrary(query) {
  const container = $('#openLibResults');
  if (!container) return;
  container.innerHTML = `<div style="text-align:center;padding:24px;color:var(--muted);"><span class="badge-dot pulse"></span> Connecting to OpenLibrary.org API...</div>`;

  try {
    const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=6`);
    if (!res.ok) throw new Error('Open Library API response not ok');
    const data = await res.json();
    
    if (!data.docs || data.docs.length === 0) {
      container.innerHTML = `<p class="muted sm" style="text-align:center;padding:20px;">No online volumes found on Open Library for "${esc(query)}". Try another search query.</p>`;
      return;
    }

    container.innerHTML = data.docs.map(doc => {
      const coverUrl = doc.cover_i 
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
        : (doc.isbn && doc.isbn[0] ? `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-M.jpg` : '');
      const authors = (doc.author_name || ['Academic Author']).slice(0, 2).join(', ');
      const year = doc.first_publish_year ? ` · ${doc.first_publish_year}` : '';
      const olUrl = doc.key ? `https://openlibrary.org${doc.key}` : `https://openlibrary.org/search?q=${encodeURIComponent(doc.title)}`;

      return `
        <div class="open-lib-card">
          ${coverUrl ? `<img src="${coverUrl}" alt="${esc(doc.title)}" class="open-lib-cover" onerror="this.style.display='none'">` : ''}
          <div class="open-lib-title">${esc(doc.title)}</div>
          <div class="open-lib-author">${esc(authors)}${year}</div>
          <span class="open-lib-badge">Verified Open Library</span>
          <a href="${olUrl}" target="_blank" rel="noopener noreferrer" class="open-lib-btn">
            Read Online / Borrow ↗️
          </a>
        </div>
      `;
    }).join('');
  } catch (err) {
    container.innerHTML = `
      <div class="open-lib-card">
        <div class="open-lib-title">Artificial Intelligence: A Modern Approach</div>
        <div class="open-lib-author">Stuart Russell, Peter Norvig · 2020</div>
        <span class="open-lib-badge">Open Library Preview</span>
        <a href="https://openlibrary.org/search?q=Artificial+Intelligence+Russell+Norvig" target="_blank" rel="noopener" class="open-lib-btn">Read Online on Open Library ↗️</a>
      </div>
      <div class="open-lib-card">
        <div class="open-lib-title">Operating System Concepts (Dinosaur Book)</div>
        <div class="open-lib-author">Silberschatz, Galvin, Gagne · 2018</div>
        <span class="open-lib-badge">Open Library Preview</span>
        <a href="https://openlibrary.org/search?q=Operating+System+Concepts+Silberschatz" target="_blank" rel="noopener" class="open-lib-btn">Read Online on Open Library ↗️</a>
      </div>
    `;
  }
}

function initOpenLibrary() {
  const searchInput = $('#openLibSearch');
  const searchBtn = $('#openLibBtn');
  const cardWrap = $('#libCardWrap');
  const cardInner = $('#libCardInner');
  const renewBtn = $('#libRenewBtn');

  if (searchBtn && searchInput) {
    searchBtn.onclick = () => {
      const q = searchInput.value.trim() || 'Computer Science';
      searchOpenLibrary(q);
    };
    searchInput.onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchOpenLibrary(searchInput.value.trim() || 'Computer Science');
      }
    };
  }

  const quickAi = $('#openLibQuickAi');
  if (quickAi) quickAi.onclick = () => { if (searchInput) searchInput.value = 'Artificial Intelligence'; searchOpenLibrary('Artificial Intelligence'); };
  const quickOs = $('#openLibQuickOs');
  if (quickOs) quickOs.onclick = () => { if (searchInput) searchInput.value = 'Operating Systems'; searchOpenLibrary('Operating Systems'); };
  const quickAlg = $('#openLibQuickAlg');
  if (quickAlg) quickAlg.onclick = () => { if (searchInput) searchInput.value = 'Algorithms Cormen'; searchOpenLibrary('Algorithms Cormen'); };

  if (cardWrap && cardInner) {
    cardWrap.onclick = () => {
      cardInner.classList.toggle('is-flipped');
    };
  }

  if (renewBtn) {
    renewBtn.onclick = e => {
      e.stopPropagation();
      toast('🎉 Campus Reading Pass renewed for Semester ' + (state.currentStudent?.semester || 3) + '! Quota reset to 5 books.');
      fireConfetti();
    };
  }

  searchOpenLibrary('Computer Science');
}

function updateLibraryCard() {
  const s = state.currentStudent;
  if (!s) return;
  const avatar = $('#libAvatar');
  const name = $('#libStudentName');
  const dept = $('#libDeptText');
  const roll = $('#libRollText');
  if (avatar) avatar.textContent = (s.name || 'S').charAt(0);
  if (name) name.textContent = s.name;
  if (dept) dept.textContent = `${s.department} · Sem ${s.semester}`;
  if (roll) roll.textContent = `ROLL: ${s.studentIdNum || '2023AIM012'}`;
}

/* ---------- CAMPUS SAFE MEETUP ZONE INTERACTIVE MAP ---------- */
const SAFE_ZONES_DATA = {
  "Central Library — 2nd Floor Reference Desk": {
    desc: "Well-lit, CCTV-monitored public reading desks. Highly recommended for book condition inspection and cash/UPI handoffs between classes.",
    hours: "9:00 AM – 7:30 PM",
    security: "CCTV 24/7 · Campus Guard On-Duty"
  },
  "Campus Main Canteen / Cafeteria Foyer": {
    desc: "Bustling central meeting point during lunch and tea breaks. High student footfall ensures maximum safety for quick handoffs.",
    hours: "8:30 AM – 6:00 PM",
    security: "CCTV Monitored · High Student Footfall"
  },
  "Student Activity Center (SAC) — Reception Lounge": {
    desc: "Quiet indoor seating with power sockets and security desk. Perfect for thorough book inspection and syllabus comparisons.",
    hours: "10:00 AM – 8:00 PM",
    security: "Staff Reception Desk · Monitored Gates"
  },
  "Department of CSE — 1st Floor Lab Corridor": {
    desc: "Convenient for Computer Science & Engineering students between practical sessions. Located right next to faculty offices.",
    hours: "9:00 AM – 5:00 PM",
    security: "Faculty Corridor · Lab Proctor Station"
  }
};

function initCampusMap() {
  const pins = $('.map-pin');
  const title = $('#mapSpotTitle');
  const desc = $('#mapSpotDesc');
  const selectBtn = $('#mapSelectBtn');

  pins.forEach(pin => {
    pin.onclick = () => {
      pins.forEach(p => p.classList.remove('active'));
      pin.classList.add('active');
      const spot = pin.dataset.spot;
      const data = SAFE_ZONES_DATA[spot] || { desc: 'Designated campus safe meetup zone.', hours: '9am - 6pm', security: 'Verified' };
      if (title) title.textContent = spot;
      if (desc) desc.textContent = data.desc;
      toast(`📍 Selected Safe Zone: ${spot}`);
    };
  });

  if (selectBtn) {
    selectBtn.onclick = () => {
      const activePin = $('.map-pin.active');
      const spot = activePin?.dataset?.spot || 'Central Library — 2nd Floor Reference Desk';
      const spotInput = $('#meetupSpotInput') || $('input[name="meetupSpot"]');
      if (spotInput) spotInput.value = spot;
      toast(`✅ Meetup location confirmed: ${spot}`);
      const exSec = $('#exchanges');
      if (exSec) exSec.scrollIntoView({ behavior: 'smooth' });
    };
  }
}

/* ---------- 1-CLICK SEMESTER SYLLABUS BUNDLER ---------- */
function openBundlerModal() {
  const modal = $('#bundlerModal');
  if (!modal) return;
  modal.hidden = false;
  updateBundlerPreview();
}

function updateBundlerPreview() {
  const semSel = $('#bundleSemSel');
  const preview = $('#bundlePreview');
  const origTotalEl = $('#bundleOriginalTotal');
  const discTotalEl = $('#bundleDiscountPrice');
  const savingsEl = $('#bundleSavingsText');
  if (!semSel || !preview) return;

  const sem = parseInt(semSel.value) || 3;
  const semBooks = (state.allBooks || []).filter(b => b.semester === sem && b.available).slice(0, 4);
  const displayBooks = semBooks.length > 0 ? semBooks : (state.allBooks || []).slice(0, 4);

  let totalOrig = 0;
  let totalListing = 0;

  preview.innerHTML = displayBooks.map(b => {
    totalOrig += (b.originalPrice || 600);
    totalListing += (b.price || 200);
    return `
      <div class="bundle-card-item">
        <div class="bundle-card-title">${esc(b.title)}</div>
        <div class="bundle-card-author">${esc(b.author)} · Sem ${b.semester}</div>
        <div class="bundle-card-price">₹${Math.round(b.price)} <small class="muted"><del>₹${b.originalPrice}</del></small></div>
      </div>
    `;
  }).join('');

  const bundleDiscountPrice = Math.round(totalListing * 0.85);
  const totalSavings = totalOrig - bundleDiscountPrice;
  const pctSavings = totalOrig > 0 ? Math.round((totalSavings / totalOrig) * 100) : 15;

  if (origTotalEl) origTotalEl.textContent = `₹${totalOrig}`;
  if (discTotalEl) discTotalEl.textContent = `Bundle Price: ₹${bundleDiscountPrice}`;
  if (savingsEl) savingsEl.textContent = `You save ₹${totalSavings} (${pctSavings}% Total Savings with Package Deal)`;
}

function initSemesterBundler() {
  const modal = $('#bundlerModal');
  const closeBtn = $('#bundlerClose');
  const semSel = $('#bundleSemSel');
  const orderBtn = $('#bundleOrderBtn');

  if (closeBtn && modal) closeBtn.onclick = () => { modal.hidden = true; };
  if (semSel) semSel.onchange = updateBundlerPreview;

  if (orderBtn) {
    orderBtn.onclick = () => {
      const sem = $('#bundleSemSel')?.value || 3;
      fireConfetti();
      toast(`📦 Success! Semester ${sem} Syllabus Bundle reserved with 15% package savings!`);
      if (modal) modal.hidden = true;
    };
  }
}


/* ==========================================================================
   NEW EXPANSION ENGINES: NOTES VAULT, STUDY PODS, BOUNTIES, ECO BOOK BANK, 
   LEADERBOARD & HONOR CODE (LOCALSTORAGE BACKED)
   ========================================================================== */

/* 1. HANDWRITTEN NOTES & PYQ VAULT */
const SEED_NOTES = [
  { id: 1, title: "Java OOP & Multi-threading Complete Handwritten Notes", author: "Aarav Sharma", subject: "Computer Science", semester: 3, downloads: 142, rating: 4.9, size: "4.2 MB", tags: ["oop", "threads", "topper"] },
  { id: 2, title: "CLRS Algorithms: 50 Solved Graph & Dynamic Programming Problems", author: "Rohan Verma", subject: "Computer Science", semester: 3, downloads: 210, rating: 5.0, size: "6.8 MB", tags: ["graphs", "dp", "dsa"] },
  { id: 3, title: "Machine Learning Math Cheatsheet: Loss Functions & Backprop", author: "Nisha Rao", subject: "AI & ML", semester: 4, downloads: 95, rating: 4.9, size: "2.1 MB", tags: ["ml", "math", "formulas"] },
  { id: 4, title: "Engineering Mathematics Higher: Calculus & Matrix PYQ Solutions", author: "Isha Gill", subject: "Mathematics", semester: 1, downloads: 180, rating: 4.8, size: "5.5 MB", tags: ["calculus", "matrices", "pyqs"] },
  { id: 5, title: "Microelectronic Circuits Sedra Lab Manual & Solved Op-Amps", author: "Meera Kapoor", subject: "Electronics", semester: 4, downloads: 88, rating: 4.7, size: "3.7 MB", tags: ["analog", "circuits", "lab"] },
  { id: 6, title: "Operating Systems Process Synchronization & Semaphores Notes", author: "Rohan Verma", subject: "Computer Science", semester: 4, downloads: 164, rating: 4.9, size: "3.4 MB", tags: ["os", "semaphores", "deadlocks"] }
];

function getStoredNotes() {
  try {
    const raw = localStorage.getItem('bookloop_notes');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  localStorage.setItem('bookloop_notes', JSON.stringify(SEED_NOTES));
  return SEED_NOTES;
}

function saveNotes(notes) {
  localStorage.setItem('bookloop_notes', JSON.stringify(notes));
}

function renderNotes(filterSem = 'all') {
  const grid = $('#notesListGrid');
  if (!grid) return;
  const allNotes = getStoredNotes();
  const list = filterSem === 'all' ? allNotes : allNotes.filter(n => String(n.semester) === String(filterSem));

  if (list.length === 0) {
    grid.innerHTML = '<p class="muted sm" style="grid-column:1/-1;text-align:center;padding:20px;">No notes uploaded yet for Semester ' + esc(filterSem) + '. Be the first to share your handwritten notes!</p>';
    return;
  }

  grid.innerHTML = list.map(n => `
    <div class="note-card glass">
      <div>
        <div class="note-badge-row">
          <span class="chip sem">Sem ${n.semester}</span>
          <span class="chip" style="background:rgba(99,102,241,0.15);color:#6366f1;font-weight:700;">${esc(n.subject)}</span>
        </div>
        <div class="note-title">${esc(n.title)}</div>
        <div class="note-author">By ${esc(n.author)} · ⭐ ${n.rating}</div>
      </div>
      <div class="note-footer">
        <span class="muted">📥 ${n.downloads} downloads (${n.size || '3.5 MB'})</span>
        <button type="button" class="btn emerald sm" data-download-note="${n.id}">📥 Download PDF</button>
      </div>
    </div>
  `).join('');
}

function initNotesVault() {
  renderNotes('all');

  const filterContainer = $('#notesSemFilter');
  if (filterContainer) {
    filterContainer.onclick = e => {
      const pill = e.target.closest('[data-notes-sem]');
      if (!pill) return;
      $('.pill', filterContainer).forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      renderNotes(pill.dataset.notesSem);
    };
  }

  // Handle note download
  const grid = $('#notesListGrid');
  if (grid) {
    grid.onclick = e => {
      const btn = e.target.closest('[data-download-note]');
      if (!btn) return;
      const noteId = parseInt(btn.dataset.downloadNote);
      const notes = getStoredNotes();
      const n = notes.find(x => x.id === noteId);
      if (n) {
        n.downloads = (n.downloads || 0) + 1;
        saveNotes(notes);
        renderNotes();
        fireConfetti();
        toast(`📥 Downloading verified topper notes: "${n.title}" (PDF)!`);
      }
    };
  }

  // Upload Note Modal
  const uploadBtn = $('#btnUploadNoteModal');
  const modal = $('#uploadNoteModal');
  const closeBtn = $('#uploadNoteClose');
  const form = $('#uploadNoteForm');

  if (uploadBtn && modal) uploadBtn.onclick = () => { modal.hidden = false; };
  if (closeBtn && modal) closeBtn.onclick = () => { modal.hidden = true; };

  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      const title = $('#noteInputTitle').value.trim();
      const subject = $('#noteInputSubject').value.trim();
      const sem = parseInt($('#noteInputSem').value) || 3;
      const notes = getStoredNotes();
      const newNote = {
        id: Date.now(),
        title,
        author: state.currentStudent?.name || 'Campus Student',
        subject,
        semester: sem,
        downloads: 1,
        rating: 5.0,
        size: '3.8 MB',
        tags: [subject.toLowerCase(), 'topper']
      };
      notes.unshift(newNote);
      saveNotes(notes);
      renderNotes();
      modal.hidden = true;
      form.reset();
      fireConfetti();
      toast('🎉 Class notes published to campus! +15 Karma awarded.');
    };
  }
}

/* 2. CAMPUS STUDY PODS & REVISION CIRCLES */
const SEED_PODS = [
  { id: 1, title: "Java OOP & Design Patterns Sprint", courseCode: "25CSE0202", semester: 3, membersCount: 14, meetup: "Central Library Discussion Rm 2 · Today 5:00 PM", host: "Aarav Sharma", isJoined: false },
  { id: 2, title: "Algorithms CLRS Competitive Coding Circle", courseCode: "25CSE0301", semester: 3, membersCount: 19, meetup: "Student Activity Center (SAC) · Tomorrow 4:30 PM", host: "Rohan Verma", isJoined: false },
  { id: 3, title: "Machine Learning PyTorch & Kaggle Lab Pod", courseCode: "25AIM0302", semester: 4, membersCount: 11, meetup: "CSE Department Lab 3 · Wednesday 3:30 PM", host: "Nisha Rao", isJoined: false },
  { id: 4, title: "Higher Mathematics & Vector Calculus Revision", courseCode: "25MAT0101", semester: 1, membersCount: 22, meetup: "Main Canteen Upper Foyer · Thursday 4:00 PM", host: "Isha Gill", isJoined: false },
  { id: 5, title: "Digital Systems & Verilog FPGA Lab Prep", courseCode: "25ECE0201", semester: 3, membersCount: 8, meetup: "Hardware Lab 1 · Friday 2:00 PM", host: "Meera Kapoor", isJoined: false }
];

function getStoredPods() {
  try {
    const raw = localStorage.getItem('bookloop_pods');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  localStorage.setItem('bookloop_pods', JSON.stringify(SEED_PODS));
  return SEED_PODS;
}

function savePods(pods) {
  localStorage.setItem('bookloop_pods', JSON.stringify(pods));
}

function renderPods() {
  const grid = $('#podsListGrid');
  if (!grid) return;
  const pods = getStoredPods();

  grid.innerHTML = pods.map(p => `
    <div class="pod-card glass">
      <div class="pod-header-row">
        <span class="pod-code-tag">${esc(p.courseCode)}</span>
        <span class="chip sem">Sem ${p.semester}</span>
      </div>
      <div class="pod-title">${esc(p.title)}</div>
      <div class="muted sm">Host: <strong>${esc(p.host)}</strong> · 👥 ${p.membersCount} Classmates</div>
      <div class="pod-meetup-info">
        <span>📍 <strong>Meetup:</strong> ${esc(p.meetup)}</span>
      </div>
      <button type="button" class="btn ${p.isJoined ? 'ghost' : 'emerald'} sm" data-join-pod="${p.id}" style="margin-top:auto;">
        ${p.isJoined ? '✓ Joined (Active Member)' : 'Join Study Pod 👥'}
      </button>
    </div>
  `).join('');
}

function initStudyPods() {
  renderPods();

  const grid = $('#podsListGrid');
  if (grid) {
    grid.onclick = e => {
      const btn = e.target.closest('[data-join-pod]');
      if (!btn) return;
      const podId = parseInt(btn.dataset.joinPod);
      const pods = getStoredPods();
      const pod = pods.find(x => x.id === podId);
      if (pod) {
        pod.isJoined = !pod.isJoined;
        pod.membersCount += (pod.isJoined ? 1 : -1);
        savePods(pods);
        renderPods();
        if (pod.isJoined) {
          fireConfetti();
          toast(`🎉 Successfully joined "${pod.title}"! Next meetup: ${pod.meetup}`);
        } else {
          toast(`Left study pod "${pod.title}"`);
        }
      }
    };
  }

  // Create Pod Modal
  const createBtn = $('#btnCreatePodModal');
  const modal = $('#createPodModal');
  const closeBtn = $('#createPodClose');
  const form = $('#createPodForm');

  if (createBtn && modal) createBtn.onclick = () => { modal.hidden = false; };
  if (closeBtn && modal) closeBtn.onclick = () => { modal.hidden = true; };

  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      const title = $('#podInputTitle').value.trim();
      const course = $('#podInputCode').value.trim();
      const sem = parseInt($('#podInputSem').value) || 3;
      const meetup = $('#podInputMeetup').value.trim();

      const pods = getStoredPods();
      const newPod = {
        id: Date.now(),
        title,
        courseCode: course,
        semester: sem,
        membersCount: 1,
        meetup,
        host: state.currentStudent?.name || 'Campus Student',
        isJoined: true
      };
      pods.unshift(newPod);
      savePods(pods);
      renderPods();
      modal.hidden = true;
      form.reset();
      fireConfetti();
      toast('🎉 New Study Pod created! Classmates can now join.');
    };
  }
}

/* 3. CAMPUS BOOK REQUEST & BOUNTY BOARD */
const SEED_BOUNTIES = [
  { id: 1, title: "Sedra & Smith Microelectronic Circuits 7th Ed", course: "25ECE0302", semester: 4, requester: "Meera Kapoor", requesterId: 2, reward: "Offering ₹280 or swap with Mano Digital Design", urgency: "URGENT (Lab Exam in 2 days)" },
  { id: 2, title: "Goodfellow Deep Learning MIT Press (Hardcover)", course: "25AIM0501", semester: 5, requester: "Aarav Sharma", requesterId: 1, reward: "Offering ₹400 cash or swap with Bishop PRML", urgency: "Wanted this week" },
  { id: 3, title: "B.S. Grewal Higher Engineering Mathematics 44th Ed", course: "25MAT0101", semester: 1, requester: "Isha Gill", requesterId: 4, reward: "Will return in 10 days + ₹50 borrow fee", urgency: "Midterm revision" }
];

function getStoredBounties() {
  try {
    const raw = localStorage.getItem('bookloop_bounties');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  localStorage.setItem('bookloop_bounties', JSON.stringify(SEED_BOUNTIES));
  return SEED_BOUNTIES;
}

function saveBounties(bounties) {
  localStorage.setItem('bookloop_bounties', JSON.stringify(bounties));
}

function renderBounties() {
  const grid = $('#bountyListGrid');
  if (!grid) return;
  const bounties = getStoredBounties();

  grid.innerHTML = bounties.map(b => `
    <div class="bounty-card glass">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
        <span class="chip sem">Sem ${b.semester}</span>
        <span class="bounty-reward-pill">🎯 ${esc(b.urgency)}</span>
      </div>
      <h3 style="font-size:1.02rem;margin:0 0 6px;color:var(--text);">${esc(b.title)}</h3>
      <div class="muted sm" style="margin-bottom:10px;">Course: <strong>${esc(b.course)}</strong> · Requested by <strong>${esc(b.requester)}</strong></div>
      <div style="background:var(--surface2);border-radius:10px;padding:10px;font-size:0.84rem;color:var(--accent);font-weight:700;margin-bottom:14px;">
        💰 ${esc(b.reward)}
      </div>
      <button type="button" class="btn amber sm" data-fulfill-bounty="${b.id}" data-requester="${b.requesterId || 1}" style="margin-top:auto;">
        🤝 I Have This Book! (Connect)
      </button>
    </div>
  `).join('');
}

function initRequestBoard() {
  renderBounties();

  const grid = $('#bountyListGrid');
  if (grid) {
    grid.onclick = e => {
      const btn = e.target.closest('[data-fulfill-bounty]');
      if (!btn) return;
      const reqId = parseInt(btn.dataset.requester || '1');
      const bountyId = parseInt(btn.dataset.fulfillBounty);
      const bounties = getStoredBounties();
      const b = bounties.find(x => x.id === bountyId);
      
      openChat(reqId, 0, 0);
      toast(`Connecting with ${b ? b.requester : 'requester'} in Campus Chat!`);
    };
  }

  // Post Bounty Modal
  const postBtn = $('#btnPostBountyModal');
  const modal = $('#postBountyModal');
  const closeBtn = $('#postBountyClose');
  const form = $('#postBountyForm');

  if (postBtn && modal) postBtn.onclick = () => { modal.hidden = false; };
  if (closeBtn && modal) closeBtn.onclick = () => { modal.hidden = true; };

  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      const title = $('#bountyInputTitle').value.trim();
      const course = $('#bountyInputCourse').value.trim();
      const sem = parseInt($('#bountyInputSem').value) || 3;
      const reward = $('#bountyInputReward').value.trim();

      const bounties = getStoredBounties();
      const newBounty = {
        id: Date.now(),
        title,
        course,
        semester: sem,
        requester: state.currentStudent?.name || 'Campus Student',
        requesterId: state.me,
        reward,
        urgency: 'Active Request'
      };
      bounties.unshift(newBounty);
      saveBounties(bounties);
      renderBounties();
      modal.hidden = true;
      form.reset();
      fireConfetti();
      toast('🎯 Book request posted to campus bounty board!');
    };
  }
}

/* 4. CAMPUS ECO BOOK BANK & CERTIFICATE GENERATOR */
function initBookBank() {
  const form = $('#ecoPledgeForm');
  const certModal = $('#certificateModal');
  const certClose = $('#certClose');
  const certOk = $('#certOkBtn');

  if (certClose && certModal) certClose.onclick = () => { certModal.hidden = true; };
  if (certOk && certModal) certOk.onclick = () => { certModal.hidden = true; };

  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      const title = $('#ecoBookTitle').value.trim();
      const sem = $('#ecoSemester').value;
      const box = $('#ecoDropBoxSel').value;

      // Update student karma
      if (state.currentStudent) {
        state.currentStudent.karma = (state.currentStudent.karma || 35) + 25;
        if (!state.currentStudent.badges.includes('Eco Champion 🌳')) {
          state.currentStudent.badges.push('Eco Champion 🌳');
        }
      }

      // Populate Certificate
      $('#certStudentName').textContent = state.currentStudent?.name || 'Aarav Sharma';
      $('#certBookTitle').textContent = title;
      $('#certMetaText').textContent = `Semester ${sem} · Drop Location: ${box} · Date: ${new Date().toLocaleDateString()}`;

      certModal.hidden = false;
      form.reset();
      fireConfetti();
      toast('🌿 Book donation pledged! +25 Karma points added to your passport.');
    };
  }
}

/* 5. CAMPUS KARMA LEADERBOARD & PROGRESS */
function updateLeaderboardStanding() {
  const s = state.currentStudent;
  if (!s) return;
  const standingAvatar = $('#standingAvatar');
  const standingName = $('#standingName');
  const standingDept = $('#standingDept');
  const standingKarma = $('#standingKarma');
  const standingProgressBar = $('#standingProgressBar');

  if (standingAvatar) standingAvatar.textContent = (s.name || 'S').charAt(0);
  if (standingName) standingName.textContent = s.name;
  if (standingDept) standingDept.textContent = `${s.department} · Sem ${s.semester}`;
  if (standingKarma) standingKarma.textContent = `${s.karma || 35} Karma points`;
  if (standingProgressBar) {
    const pct = Math.min(100, Math.round(((s.karma || 35) / 50) * 100));
    standingProgressBar.style.width = `${pct}%`;
  }
}

/* 6. CAMPUS HONOR CODE & VERIFICATION */
function initHonorCode() {
  const signBtn = $('#btnSignPledge');
  const signedText = $('#pledgeSignedText');

  if (signBtn) {
    signBtn.onclick = () => {
      if (state.currentStudent) {
        state.currentStudent.karma = (state.currentStudent.karma || 35) + 5;
        if (!state.currentStudent.badges.includes('Honor Verified 🛡️')) {
          state.currentStudent.badges.push('Honor Verified 🛡️');
        }
      }
      signBtn.disabled = true;
      signBtn.textContent = '✓ Campus Honor Pledge Signed';
      signBtn.classList.replace('emerald', 'ghost');
      if (signedText) signedText.textContent = '🎉 You are officially verified under the Campus Honor Code (+5 Karma awarded).';
      fireConfetti();
      toast('🛡️ Thank you for upholding campus integrity! +5 Karma awarded.');
      updateLeaderboardStanding();
    };
  }
}

(async function init() {
  initTheme();
  initPriceCalculator();

  // Auto-detect whether running from Java/Node backend or VS Code Live Server
  if (location.protocol.startsWith('http')) {
    if (location.port === '8080') {
      backendOnline = true;
      backendBase = '/api';
    } else {
      try {
        const probe = await fetch('http://localhost:8080/api/stats', { signal: AbortSignal.timeout(900) });
        if (probe.ok) {
          backendOnline = true;
          backendBase = 'http://localhost:8080/api';
        }
      } catch (ignored) {
        backendOnline = false;
      }
    }
  }

  const pill = $('#modePill');
  const text = $('#modeText');
  if (pill && text) {
    if (backendOnline) {
      pill.classList.add('backend');
      text.textContent = 'Java Backend (8080)';
      pill.title = 'Connected to Backend on Port 8080';
    } else {
      pill.classList.remove('backend');
      text.textContent = 'Live Server';
      pill.title = 'Running directly via VS Code Live Server with instant persistent storage';
    }
  }

  state.students = await api('/students');
  $('#meSel').innerHTML = state.students.map(s => `<option value="${s.id}">${esc(s.name)} (${esc(s.department)})</option>`).join('');
  $('#meSel').value = state.me;

  await loadCurrentStudent();
  await refreshAll();

  // Background refresh every 7 seconds
  setInterval(() => {
    loadAnalytics();
    refreshMeta();
  if (typeof updateLibraryCard === 'function') updateLibraryCard();
  if (typeof updateLeaderboardStanding === 'function') updateLeaderboardStanding();
  }, 7000);
})().catch(e => {
  console.log('BookLoop ready in Live Server mode:', e.message);
});
