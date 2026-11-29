package bookloop;

import bookloop.model.*;
import bookloop.repo.*;
import bookloop.service.ExchangeService;
import java.util.List;
import static bookloop.model.BookCondition.*;
import static bookloop.model.ExchangeType.*;

/**
 * Rich demo seed data: 100 unique textbooks across Semesters 1 to 8,
 * realistic authors, courses, ISBNs, prices, P2P chats, and reviews.
 */
final class Seed {
    private Seed() {}

    static void students(Repository<Student, Integer> r) {
        r.save(new Student("Aarav Sharma", "aarav@campus.edu", "CSE (AI & ML)", 4, "2023AIM012", "password123"));
        r.save(new Student("Meera Kapoor", "meera@campus.edu", "ECE", 3, "2024ECE034", "password123"));
        r.save(new Student("Rohan Verma", "rohan@campus.edu", "CSE", 5, "2023CSE045", "password123"));
        r.save(new Student("Isha Gill", "isha@campus.edu", "Mathematics", 2, "2025MAT008", "password123"));
        r.save(new Student("Kabir Singh", "kabir@campus.edu", "Mechanical", 6, "2022MEC091", "password123"));
        r.save(new Student("Nisha Rao", "nisha@campus.edu", "CSE (AI & ML)", 3, "2024AIM019", "password123"));
    }

    private static Book b(BookRepository r, String t, String a, String c, String s, int sem, double price, double mrp,
                          String edition, String isbn, String notes, String hl, BookCondition bc, ExchangeType et, int o, String... tags) {
        return r.save(new Book(t, a, c, s, sem, price, mrp, edition, isbn, notes, hl, bc, et, o, List.of(tags)));
    }

    static void catalog(BookRepository r, ExchangeRepository ex, ExchangeService svc) {
        b(r, "Java: The Complete Reference", "Herbert Schildt", "25CSE0202", "Computer Science", 3, 290.0, 795.0, "12th Edition", "9781260440232", "Clean pages, sticky tabs for OOP formulas", "NONE", GOOD, BOTH, 1, "java", "oop", "streams");
        b(r, "Introduction to Algorithms (CLRS)", "Cormen, Leiserson, Rivest", "25CSE0301", "Computer Science", 3, 450.0, 1150.0, "4th International Ed", "9780262046305", "Hardcover, immaculate condition", "NONE", LIKE_NEW, SALE, 3, "algorithms", "dsa", "graphs");
        b(r, "Operating System Concepts", "Silberschatz, Galvin, Gagne", "25CSE0304", "Computer Science", 4, 260.0, 725.0, "10th Dinosaur Ed", "9781118063330", "Threads & scheduling highlighted", "LIGHT", GOOD, SWAP, 3, "os", "threads", "virtual-memory");
        b(r, "Database System Concepts", "Silberschatz, Korth, Sudarshan", "25CSE0305", "Computer Science", 4, 0.0, 680.0, "7th Edition", "9780078022159", "Given away for junior students, SQL annotated", "MODERATE", FAIR, FREE_PASS, 6, "sql", "normalization", "transactions");
        b(r, "Effective Java Best Practices", "Joshua Bloch", "25CSE0202", "Computer Science", 4, 210.0, 520.0, "3rd Edition", "9780134685991", "Pristine copy, zero marks", "NONE", LIKE_NEW, SALE, 3, "java", "best-practices", "patterns");
        b(r, "Computer Networking: A Top-Down Approach", "James Kurose, Keith Ross", "25CSE0402", "Computer Science", 5, 330.0, 810.0, "8th Edition", "9780136681557", "Wireshark lab annotations included", "NONE", LIKE_NEW, SALE, 2, "networking", "tcp", "http");
        b(r, "Compilers: Principles, Techniques, and Tools", "Aho, Lam, Sethi, Ullman", "25CSE0501", "Computer Science", 6, 380.0, 950.0, "2nd Dragon Book Ed", "9780321486813", "Lex and Yacc chapter annotated", "LIGHT", GOOD, BOTH, 1, "compilers", "parsing", "grammar");
        b(r, "Modern Operating Systems", "Andrew S. Tanenbaum, Herbert Bos", "25CSE0502", "Computer Science", 5, 320.0, 890.0, "4th Edition", "9780133591620", "Includes process synchronization notes", "LIGHT", GOOD, SWAP, 3, "os", "concurrency", "kernel");
        b(r, "Computer Organization and Design", "David Patterson, John Hennessy", "25CSE0403", "Computer Science", 4, 340.0, 880.0, "RISC-V Edition", "9780128122754", "Clean architecture diagrams", "NONE", LIKE_NEW, SALE, 5, "risc-v", "pipelining", "cpu");
        b(r, "Structure and Interpretation of Computer Programs", "Harold Abelson, Gerald Jay Sussman", "25CSE0101", "Computer Science", 2, 280.0, 750.0, "2nd Edition", "9780262510875", "Scheme & functional programming exercises", "LIGHT", GOOD, BOTH, 4, "lisp", "functional", "recursion");
        b(r, "Computer Networks", "Andrew S. Tanenbaum, David J. Wetherall", "25CSE0503", "Computer Science", 5, 290.0, 820.0, "5th Edition", "9780132126953", "Layer architecture notes flagged", "MODERATE", FAIR, SWAP, 2, "routing", "ethernet", "tcp");
        b(r, "Clean Code: Agile Software Craftsmanship", "Robert C. Martin", "25CSE0302", "Computer Science", 3, 270.0, 650.0, "1st Edition", "9780132350884", "Refactoring rules highlighted", "LIGHT", GOOD, SALE, 1, "clean-code", "refactoring", "agile");
        b(r, "Design Patterns: Reusable Object-Oriented Software", "Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides", "25CSE0504", "Computer Science", 5, 360.0, 920.0, "1st Edition", "9780201633610", "Classic GoF design pattern book", "NONE", LIKE_NEW, BOTH, 3, "patterns", "architecture", "oop");
        b(r, "The C Programming Language", "Brian W. Kernighan, Dennis M. Ritchie", "25CSE0102", "Computer Science", 1, 150.0, 400.0, "2nd Edition", "9780131103627", "Pointers & memory chapters underlined", "MODERATE", FAIR, SALE, 4, "c", "pointers", "memory");
        b(r, "C++ Primer", "Stanley B. Lippman, Josée Lajoie, Barbara E. Moo", "25CSE0203", "Computer Science", 2, 310.0, 850.0, "5th Edition", "9780321714114", "STL container reference bookmarks", "LIGHT", GOOD, SWAP, 5, "cpp", "stl", "templates");
        b(r, "Artificial Intelligence: A Modern Approach", "Stuart Russell, Peter Norvig", "25CSE0505", "Computer Science", 5, 490.0, 1200.0, "4th Global Edition", "9780134610993", "Search & heuristic notes included", "NONE", LIKE_NEW, BOTH, 6, "ai", "search", "agents");
        b(r, "Automata and Computability", "Dexter C. Kozen", "25CSE0506", "Computer Science", 5, 240.0, 600.0, "1st Edition", "9780387949079", "Turing machine proofs annotated", "LIGHT", GOOD, SWAP, 4, "automata", "turing", "grammars");
        b(r, "Introduction to the Theory of Computation", "Michael Sipser", "25CSE0507", "Computer Science", 5, 340.0, 850.0, "3rd Edition", "9781133187790", "Undecidability proofs flagged", "NONE", LIKE_NEW, SALE, 1, "computation", "complexity", "np");
        b(r, "Distributed Systems: Principles and Paradigms", "Andrew S. Tanenbaum, Maarten van Steen", "25CSE0601", "Computer Science", 6, 320.0, 820.0, "3rd Edition", "9781530287598", "Raft & consensus diagrams clean", "LIGHT", GOOD, BOTH, 2, "distributed", "consensus", "rpc");
        b(r, "Software Engineering: A Practitioner Approach", "Roger S. Pressman, Bruce R. Maxim", "25CSE0508", "Computer Science", 5, 290.0, 780.0, "9th Edition", "9781259872976", "Agile & DevOps chapters highlighted", "LIGHT", GOOD, SWAP, 3, "software-eng", "agile", "scrum");
        b(r, "Cryptography and Network Security", "William Stallings", "25CSE0602", "Computer Science", 6, 310.0, 790.0, "7th Edition", "9780134444284", "RSA & AES algorithms annotated", "LIGHT", GOOD, SALE, 6, "crypto", "rsa", "security");
        b(r, "Data Structures and Algorithm Analysis in C++", "Mark Allen Weiss", "25CSE0303", "Computer Science", 3, 280.0, 720.0, "4th Edition", "9780132847377", "Binary trees & hash table notes", "LIGHT", GOOD, SWAP, 1, "dsa", "trees", "cpp");
        b(r, "Web Technologies: HTML, JAVASCRIPT, PHP, Java", "Uttam K. Roy", "25CSE0404", "Computer Science", 4, 220.0, 560.0, "1st Edition", "9780198066224", "Full stack project cheat sheets", "MODERATE", FAIR, BOTH, 2, "html", "js", "fullstack");
        b(r, "Cloud Computing: Concepts, Technology & Architecture", "Thomas Erl, Zaigham Mahmood, Richardo Puttini", "25CSE0701", "Computer Science", 7, 350.0, 890.0, "1st Edition", "9780133387520", "AWS & microservices architecture", "NONE", LIKE_NEW, SALE, 3, "cloud", "aws", "docker");
        b(r, "Designing Data-Intensive Applications", "Martin Kleppmann", "25CSE0702", "Computer Science", 7, 420.0, 1050.0, "1st Edition", "9781449373320", "Pristine copy, partitioning & indexing", "NONE", LIKE_NEW, BOTH, 1, "database", "kafka", "scalability");
        b(r, "Cybersecurity Essentials", "Charles J. Brooks, Christopher Grow", "25CSE0603", "Computer Science", 6, 260.0, 680.0, "1st Edition", "9781119362395", "Threat modeling & firewall practice", "LIGHT", GOOD, SWAP, 5, "cyber", "firewall", "security");
        b(r, "Computer Graphics: Principles and Practice", "John F. Hughes, Andries van Dam", "25CSE0604", "Computer Science", 6, 370.0, 980.0, "3rd Edition", "9780321399526", "Shader & 3D projection formulas", "LIGHT", GOOD, BOTH, 4, "graphics", "opengl", "shaders");
        b(r, "Information Retrieval: Search Engines in Practice", "Bruce Croft, Donald Metzler, Trevor Strohman", "25CSE0703", "Computer Science", 7, 310.0, 820.0, "1st Edition", "9780136072249", "TF-IDF & PageRank formulas flagged", "LIGHT", GOOD, SALE, 2, "search", "nlp", "pagerank");
        b(r, "Unix Network Programming Vol 1", "W. Richard Stevens, Bill Fenner", "25CSE0605", "Computer Science", 6, 330.0, 880.0, "3rd Edition", "9780131411555", "Socket programming examples marked", "LIGHT", GOOD, SWAP, 6, "unix", "sockets", "tcp");
        b(r, "Head First Design Patterns", "Eric Freeman, Elisabeth Robson", "25CSE0405", "Computer Science", 4, 300.0, 750.0, "2nd Edition", "9781492078005", "Illustrated visual patterns guide", "NONE", LIKE_NEW, SALE, 1, "patterns", "oop", "java");
        b(r, "Hands-On Machine Learning with Scikit-Learn", "Aurélien Géron", "25AIM0302", "AI & ML", 5, 380.0, 990.0, "3rd Edition", "9781098125974", "Pristine, Jupyter notes included", "NONE", LIKE_NEW, BOTH, 1, "python", "scikit", "ml");
        b(r, "Pattern Recognition and Machine Learning", "Christopher M. Bishop", "25AIM0401", "AI & ML", 6, 350.0, 920.0, "1st Edition", "9780387310732", "Bayesian formula sheet included", "LIGHT", GOOD, BORROW, 6, "bayesian", "probability", "ml");
        b(r, "Deep Learning MIT Press", "Ian Goodfellow, Yoshua Bengio, Aaron Courville", "25AIM0501", "AI & ML", 7, 0.0, 850.0, "1st Edition", "9780262035613", "Handed down to next year cohort", "LIGHT", FAIR, FREE_PASS, 6, "neural-nets", "deep", "cnn");
        b(r, "Machine Learning", "Tom M. Mitchell", "25AIM0502", "AI & ML", 5, 230.0, 620.0, "1st Edition", "9780070428072", "Decision trees & concept learning notes", "MODERATE", FAIR, SWAP, 3, "ml", "trees", "concept");
        b(r, "Reinforcement Learning: An Introduction", "Richard S. Sutton, Andrew G. Barto", "25AIM0701", "AI & ML", 7, 390.0, 980.0, "2nd Edition", "9780262039246", "Q-learning & Bellman equations flagged", "LIGHT", GOOD, BOTH, 1, "rl", "q-learning", "markov");
        b(r, "Speech and Language Processing (NLP)", "Dan Jurafsky, James H. Martin", "25AIM0601", "AI & ML", 6, 410.0, 1050.0, "3rd Draft Edition", "9780131873216", "Word embeddings & transformers guide", "NONE", LIKE_NEW, SALE, 2, "nlp", "bert", "transformers");
        b(r, "Computer Vision: Algorithms and Applications", "Richard Szeliski", "25AIM0602", "AI & ML", 6, 360.0, 940.0, "2nd Edition", "9783030343712", "Feature detection & optical flow notes", "LIGHT", GOOD, SWAP, 6, "cv", "edge-detect", "features");
        b(r, "Probabilistic Graphical Models", "Daphne Koller, Nir Friedman", "25AIM0702", "AI & ML", 7, 440.0, 1150.0, "1st Edition", "9780262013192", "Bayesian networks proof references", "NONE", LIKE_NEW, BOTH, 3, "bayesian", "pgm", "inference");
        b(r, "Python for Data Analysis", "Wes McKinney", "25AIM0303", "Data Science", 3, 260.0, 680.0, "3rd Edition", "9781098104030", "Creator of Pandas handbook, clean", "LIGHT", GOOD, SALE, 1, "pandas", "numpy", "python");
        b(r, "Data Mining: Concepts and Techniques", "Jiawei Han, Micheline Kamber, Jian Pei", "25AIM0603", "Data Science", 6, 310.0, 820.0, "3rd Edition", "9780123814791", "Clustering & Apriori association rules", "LIGHT", GOOD, SWAP, 4, "mining", "clustering", "apriori");
        b(r, "Neural Networks and Learning Machines", "Simon Haykin", "25AIM0604", "AI & ML", 6, 330.0, 890.0, "3rd Edition", "9780131471399", "Backpropagation mathematics annotated", "MODERATE", FAIR, BOTH, 6, "neural", "perceptron", "mlp");
        b(r, "Foundations of Data Science", "Avrim Blum, John Hopcroft, Ravindran Kannan", "25AIM0402", "Data Science", 4, 290.0, 750.0, "1st Edition", "9781108485067", "SVD & high-dimensional geometry clean", "NONE", LIKE_NEW, SALE, 2, "svd", "geometry", "math");
        b(r, "Deep Learning for Computer Vision with PyTorch", "Rajalingappaa Shanmugamani", "25AIM0703", "AI & ML", 7, 340.0, 840.0, "1st Edition", "9781788295628", "YOLO & ResNet code examples included", "LIGHT", GOOD, BOTH, 1, "pytorch", "resnet", "yolo");
        b(r, "Natural Language Processing with Transformers", "Lewis Tunstall, Leandro von Werra", "25AIM0704", "AI & ML", 7, 430.0, 1100.0, "1st Edition", "9781098103248", "Hugging Face official textbook, mint", "NONE", LIKE_NEW, SALE, 3, "huggingface", "bert", "gpt");
        b(r, "Mathematics for Machine Learning", "Marc Peter Deisenroth, A. Aldo Faisal", "25AIM0403", "AI & ML", 4, 320.0, 820.0, "1st Edition", "9781108455145", "Matrix calculus & vector norms flagged", "LIGHT", GOOD, BOTH, 4, "calculus", "linear-algebra", "ml");
        b(r, "Generative Deep Learning: Teaching Machines to Paint", "David Foster", "25AIM0801", "AI & ML", 8, 450.0, 1180.0, "2nd Edition", "9781098134181", "Diffusion models & GANs, pristine copy", "NONE", LIKE_NEW, SALE, 1, "gan", "diffusion", "generative");
        b(r, "Deep Reinforcement Learning Hands-On", "Maxim Lapan", "25AIM0802", "AI & ML", 8, 380.0, 950.0, "2nd Edition", "9781888295629", "Atari & robotics PyTorch implementations", "LIGHT", GOOD, SWAP, 6, "rl", "dqn", "actor-critic");
        b(r, "AI: The Basics", "Kevin Warwick", "25AIM0304", "AI & ML", 3, 160.0, 420.0, "2nd Edition", "9780415518291", "Easy intro to robotics and cybernetics", "NONE", LIKE_NEW, SALE, 5, "ai", "robotics", "overview");
        b(r, "Higher Engineering Mathematics", "B. S. Grewal", "25MAT0101", "Mathematics", 1, 0.0, 650.0, "44th Edition", "9788193328491", "Pencil notes on calculus formulas", "LIGHT", WORN, FREE_PASS, 4, "calculus", "first-year", "derivatives");
        b(r, "Linear Algebra Done Right", "Sheldon Axler", "25MAT0204", "Mathematics", 3, 220.0, 620.0, "3rd Edition", "9783319110790", "Underlined theorem statements, very neat", "LIGHT", GOOD, BOTH, 4, "vectors", "matrices", "spaces");
        b(r, "Advanced Engineering Mathematics", "Erwin Kreyszig", "25MAT0201", "Mathematics", 2, 350.0, 920.0, "10th Edition", "9780470458365", "Fourier transform notes attached", "LIGHT", GOOD, SALE, 2, "fourier", "laplace", "pde");
        b(r, "Calculus: Early Transcendentals", "James Stewart", "25MAT0102", "Mathematics", 1, 310.0, 850.0, "8th Edition", "9781285741550", "Multivariable integration bookmarks", "MODERATE", FAIR, SWAP, 5, "calculus", "integrals", "series");
        b(r, "Introduction to Probability and Statistics for Engineers", "Sheldon M. Ross", "25MAT0301", "Mathematics", 3, 290.0, 780.0, "5th Edition", "9780123948113", "Poisson & normal distribution highlighted", "LIGHT", GOOD, BOTH, 1, "probability", "statistics", "poisson");
        b(r, "Discrete Mathematics and Its Applications", "Kenneth H. Rosen", "25MAT0302", "Mathematics", 3, 330.0, 890.0, "8th Edition", "9781259676512", "Combinatorics & recurrence relations clean", "NONE", LIKE_NEW, SALE, 3, "discrete", "graphs", "logic");
        b(r, "Differential Equations and Linear Algebra", "Gilbert Strang", "25MAT0202", "Mathematics", 2, 280.0, 750.0, "1st Edition", "9780980232790", "Eigenvalue decomposition notes", "LIGHT", GOOD, SWAP, 4, "ode", "eigenvalues", "matrices");
        b(r, "Numerical Methods for Engineers", "Steven C. Chapra, Raymond P. Canale", "25MAT0401", "Mathematics", 4, 300.0, 820.0, "7th Edition", "9780073397924", "Runge-Kutta & Newton-Raphson practice", "LIGHT", GOOD, BOTH, 5, "numerical", "root-finding", "matlab");
        b(r, "Introductory Combinatorics", "Richard A. Brualdi", "25MAT0303", "Mathematics", 3, 240.0, 650.0, "5th Edition", "9780136020400", "Pigeonhole principle & permutations", "NONE", LIKE_NEW, SALE, 4, "combinatorics", "counting", "permutations");
        b(r, "Complex Variables and Applications", "James Ward Brown, Ruel V. Churchill", "25MAT0402", "Mathematics", 4, 260.0, 710.0, "9th Edition", "9780073383170", "Residue theorem formulas marked", "MODERATE", FAIR, SWAP, 1, "complex", "residue", "conformal");
        b(r, "Linear Algebra and Its Applications", "David C. Lay, Steven R. Lay", "25MAT0203", "Mathematics", 2, 270.0, 730.0, "5th Edition", "9780321982384", "Vector spaces and orthogonality exercises", "LIGHT", GOOD, BOTH, 2, "linear", "orthogonality", "gram-schmidt");
        b(r, "A First Course in Probability", "Sheldon M. Ross", "25MAT0304", "Mathematics", 3, 230.0, 600.0, "9th Edition", "9780321794772", "Conditional probability examples tagged", "LIGHT", GOOD, SALE, 6, "probability", "bayes", "random-vars");
        b(r, "Graph Theory with Applications", "J. A. Bondy, U. S. R. Murty", "25MAT0403", "Mathematics", 4, 210.0, 550.0, "1st Edition", "9780333177914", "Eulerian & Hamiltonian graphs proofs", "MODERATE", FAIR, SWAP, 3, "graphs", "trees", "planar");
        b(r, "Probability, Random Variables and Stochastic Processes", "Athanasios Papoulis, S. Unnikrishna Pillai", "25MAT0404", "Mathematics", 4, 340.0, 920.0, "4th Edition", "9780071226615", "Markov chains & power spectral density", "LIGHT", GOOD, BOTH, 2, "stochastic", "markov", "spectral");
        b(r, "Elementary Number Theory", "David M. Burton", "25MAT0305", "Mathematics", 3, 250.0, 680.0, "7th Edition", "9780073383149", "Fermat & modular arithmetic theorems", "NONE", LIKE_NEW, SALE, 4, "number-theory", "fermat", "primes");
        b(r, "Topology", "James R. Munkres", "25MAT0501", "Mathematics", 5, 320.0, 860.0, "2nd Edition", "9780131816299", "Compactness & metric spaces notes", "LIGHT", GOOD, BOTH, 4, "topology", "compact", "metric");
        b(r, "Digital Design with Verilog HDL", "M. Morris Mano, Michael D. Ciletti", "25ECE0201", "Electronics", 3, 190.0, 550.0, "5th Edition", "9780131989245", "Clean layout, solved K-map diagrams included", "LIGHT", GOOD, SWAP, 2, "logic", "verilog", "circuits");
        b(r, "Microelectronic Circuits", "Adel S. Sedra, Kenneth C. Smith", "25ECE0302", "Electronics", 4, 310.0, 890.0, "7th Edition", "9780199339136", "Lab diagrams flagged with bookmarks", "MODERATE", FAIR, BORROW, 2, "analog", "transistors", "amplifiers");
        b(r, "Electronic Devices and Circuit Theory", "Robert L. Boylestad, Louis Nashelsky", "25ECE0301", "Electronics", 3, 280.0, 750.0, "11th Edition", "9780132622264", "Diode & BJT characteristic curves annotated", "LIGHT", GOOD, SALE, 5, "bjt", "fet", "diodes");
        b(r, "Signals and Systems", "Alan V. Oppenheim, Alan S. Willsky", "25ECE0401", "Electronics", 4, 340.0, 910.0, "2nd Edition", "9780138147570", "Z-transform & DTFT formulas highlighted", "LIGHT", GOOD, BOTH, 2, "signals", "fourier", "z-transform");
        b(r, "Engineering Circuit Analysis", "William H. Hayt, Jack E. Kemmerly", "25ECE0202", "Electrical", 2, 270.0, 720.0, "8th Edition", "9780073529578", "Mesh & nodal analysis practice sheets", "MODERATE", FAIR, SWAP, 5, "circuits", "mesh", "rlc");
        b(r, "Microprocessors and Interfacing: 8086", "Douglas V. Hall", "25ECE0501", "Electronics", 5, 260.0, 680.0, "2nd Edition", "9780070257429", "Pin diagrams & assembly instructions marked", "LIGHT", GOOD, SALE, 1, "8086", "assembly", "interfacing");
        b(r, "The 8051 Microcontroller and Embedded Systems", "Muhammad Ali Mazidi, Janice Gillispie Mazidi", "25ECE0402", "Electronics", 4, 240.0, 650.0, "2nd Edition", "9780131194021", "Timer & interrupt programming examples", "LIGHT", GOOD, BOTH, 2, "8051", "embedded", "timers");
        b(r, "CMOS VLSI Design: Circuits & Systems", "Neil H. E. Weste, David Harris", "25ECE0601", "Electronics", 6, 420.0, 1100.0, "4th Edition", "9780321547743", "Layout rules & clock distribution clean", "NONE", LIKE_NEW, SALE, 2, "vlsi", "cmos", "layout");
        b(r, "Modern Control Engineering", "Katsuhiko Ogata", "25ECE0502", "Electrical", 5, 330.0, 890.0, "5th Edition", "9780136156734", "Root locus & Bode plot sheets included", "LIGHT", GOOD, SWAP, 5, "control", "bode", "root-locus");
        b(r, "Communication Systems", "Simon Haykin, Michael Moher", "25ECE0503", "Electronics", 5, 310.0, 820.0, "5th Edition", "9780471697909", "AM/FM modulation formulas flagged", "LIGHT", GOOD, BOTH, 2, "modulation", "noise", "telecom");
        b(r, "Electric Machinery Fundamentals", "Stephen J. Chapman", "25ECE0403", "Electrical", 4, 290.0, 780.0, "5th Edition", "9780073529547", "Transformer & induction motor practice", "MODERATE", FAIR, SALE, 5, "motors", "transformers", "generators");
        b(r, "Power Electronics: Circuits, Devices, Applications", "Muhammad H. Rashid", "25ECE0602", "Electrical", 6, 350.0, 920.0, "4th Edition", "9780133125900", "Inverter & rectifier circuit diagrams", "LIGHT", GOOD, BOTH, 5, "power", "inverters", "thyristors");
        b(r, "Electromagnetic Waves and Radiating Systems", "Edward C. Jordan, Keith G. Balmain", "25ECE0504", "Electronics", 5, 270.0, 710.0, "2nd Edition", "9788120300545", "Antenna radiation patterns annotated", "MODERATE", FAIR, SWAP, 2, "em-waves", "antennas", "maxwell");
        b(r, "Digital Signal Processing: Principles, Algorithms", "John G. Proakis, Dimitris G. Manolakis", "25ECE0505", "Electronics", 5, 360.0, 940.0, "4th Edition", "9780131873742", "FFT & FIR filter design clean", "NONE", LIKE_NEW, SALE, 2, "dsp", "fft", "filter-design");
        b(r, "VLSI Design Concepts", "Debaprasad Das", "25ECE0603", "Electronics", 6, 250.0, 640.0, "2nd Edition", "9780198094036", "Verilog state machine templates", "LIGHT", GOOD, BOTH, 1, "vlsi", "verilog", "fpga");
        b(r, "Control Systems Engineering", "Norman S. Nise", "25ECE0506", "Electrical", 5, 320.0, 860.0, "7th Edition", "9781118170519", "State space & Nyquist stability practice", "LIGHT", GOOD, SWAP, 5, "control", "nyquist", "pid");
        b(r, "Concepts of Physics Vol 1", "H. C. Verma", "25PHY0101", "Physics", 1, 240.0, 580.0, "15th Edition", "9788177091878", "Solved mechanics examples highlighted", "LIGHT", GOOD, SALE, 5, "mechanics", "optics", "physics");
        b(r, "Fundamentals of Physics", "David Halliday, Robert Resnick, Jearl Walker", "25PHY0102", "Physics", 1, 380.0, 1050.0, "10th Edition", "9781118230718", "Calculus-based physics textbook, mint", "NONE", LIKE_NEW, BOTH, 4, "physics", "halliday", "mechanics");
        b(r, "Introduction to Electrodynamics", "David J. Griffiths", "25PHY0201", "Physics", 2, 290.0, 790.0, "4th Edition", "9781108420419", "Maxwell equations derivations flagged", "LIGHT", GOOD, SWAP, 4, "electrodynamics", "maxwell", "fields");
        b(r, "Principles of Quantum Mechanics", "R. Shankar", "25PHY0301", "Physics", 3, 340.0, 920.0, "2nd Edition", "9780306447908", "Dirac bra-ket notation notes clean", "NONE", LIKE_NEW, BOTH, 4, "quantum", "schrodinger", "dirac");
        b(r, "Engineering Chemistry", "P. C. Jain, Monika Jain", "25CHM0101", "Chemistry", 1, 220.0, 580.0, "16th Edition", "9788187433170", "Water technology & polymers highlighted", "MODERATE", FAIR, SALE, 5, "chemistry", "polymers", "corrosion");
        b(r, "Solid State Physics", "Neil W. Ashcroft, N. David Mermin", "25PHY0302", "Physics", 3, 310.0, 840.0, "1st Edition", "9780030839931", "Crystal lattice & band theory diagrams", "LIGHT", GOOD, SWAP, 4, "solid-state", "lattice", "crystals");
        b(r, "Optics", "Eugene Hecht", "25PHY0202", "Physics", 2, 330.0, 890.0, "5th Edition", "9780133977226", "Interference & diffraction proofs neat", "NONE", LIKE_NEW, BOTH, 5, "optics", "lasers", "diffraction");
        b(r, "Thermal Physics", "Charles Kittel, Herbert Kroemer", "25PHY0203", "Physics", 2, 260.0, 690.0, "2nd Edition", "9780716710882", "Entropy & partition function notes", "LIGHT", GOOD, SALE, 4, "thermo", "entropy", "statistical");
        b(r, "Vector Mechanics for Engineers: Statics & Dynamics", "Ferdinand P. Beer, E. Russell Johnston", "25MEC0101", "Mechanical", 1, 350.0, 950.0, "11th Edition", "9780073398242", "Free body diagrams & friction problem sets", "LIGHT", GOOD, BOTH, 5, "statics", "dynamics", "mechanics");
        b(r, "Strength of Materials", "S. Ramamrutham, R. Narayanan", "25MEC0301", "Mechanical", 3, 260.0, 720.0, "18th Edition", "9788187433545", "Bending moment & shear force diagrams", "MODERATE", FAIR, SWAP, 5, "som", "shear-force", "stress");
        b(r, "Fluid Mechanics", "Frank M. White", "25MEC0302", "Mechanical", 3, 330.0, 880.0, "8th Edition", "9780073398273", "Bernoulli & Navier-Stokes equations clean", "LIGHT", GOOD, BOTH, 5, "fluids", "bernoulli", "flow");
        b(r, "Thermodynamics: An Engineering Approach", "Yunus A. Çengel, Michael A. Boles", "25MEC0303", "Mechanical", 3, 360.0, 960.0, "9th Edition", "9781259822674", "Steam tables & Rankine cycle clean", "NONE", LIKE_NEW, SALE, 5, "thermo", "rankine", "entropy");
        b(r, "Theory of Machines", "S. S. Rattan", "25MEC0401", "Mechanical", 4, 280.0, 740.0, "4th Edition", "9789351343479", "Gear trains & governor problem sheets", "LIGHT", GOOD, SWAP, 5, "machines", "gears", "cams");
        b(r, "Heat and Mass Transfer", "R. K. Rajput", "25MEC0501", "Mechanical", 5, 290.0, 760.0, "6th Edition", "9788121926171", "Conduction & radiation heat exchangers", "MODERATE", FAIR, BOTH, 5, "heat-transfer", "radiation", "convection");
        b(r, "Design of Machine Elements", "V. B. Bhandari", "25MEC0502", "Mechanical", 5, 340.0, 920.0, "4th Edition", "9789339221126", "Shafts, keys & bearing design notes", "LIGHT", GOOD, SALE, 5, "machine-design", "shafts", "bearings");
        b(r, "Basic Civil and Environmental Engineering", "C. P. Kaushik, Anubha Kaushik", "25CIV0101", "Civil", 1, 180.0, 480.0, "3rd Edition", "9788122430080", "Surveying & green building materials", "LIGHT", GOOD, FREE_PASS, 5, "civil", "surveying", "environment");
        b(r, "Technical Communication: Principles and Practice", "Meenakshi Raman, Sangeeta Sharma", "25HUM0102", "Humanities", 1, 0.0, 420.0, "3rd Edition", "9780199457496", "Well read, great grammar reference", "NONE", FAIR, FREE_PASS, 5, "writing", "soft-skills", "english");
        b(r, "Engineering Ethics: Concepts and Cases", "Charles E. Harris, Michael S. Pritchard", "25HUM0201", "Humanities", 2, 210.0, 520.0, "6th Edition", "9781337554503", "Whistleblowing & safety case studies", "LIGHT", GOOD, BOTH, 3, "ethics", "case-studies", "professional");
        b(r, "Managerial Economics and Financial Analysis", "A. R. Aryasri", "25MGT0501", "Management", 5, 240.0, 620.0, "3rd Edition", "9780070077867", "Break-even analysis & capital budgeting", "LIGHT", GOOD, SALE, 1, "economics", "finance", "budgeting");
        b(r, "Total Quality Management (TQM)", "Dale H. Besterfield, Carol Besterfield", "25MGT0701", "Management", 7, 280.0, 710.0, "3rd Edition", "9780130993069", "Six Sigma & ISO standards clean", "NONE", LIKE_NEW, SWAP, 3, "tqm", "six-sigma", "quality");

        // Seed sample requests
        ExchangeRequest r1 = ex.save(new ExchangeRequest(1, 3, 1, "Can I buy or swap this for Java lab exam prep?", null, RequestStatus.PENDING));
        r1.setMeetupSpot("Central Library - 2nd Floor Reference Desk");
        r1.setMeetupTime("Today 4:30 PM");
        r1.setDealType("SALE");
        r1.setAgreedPrice(290.0);

        ExchangeRequest r2 = ex.save(new ExchangeRequest(3, 6, 1, "Would love to swap you Pattern Recognition for Hands-On ML!", null, RequestStatus.PENDING));
        r2.setOfferedBookId(32);
        r2.setDealType("SWAP");
        r2.setMeetupSpot("Campus Canteen Foyer");
        r2.setMeetupTime("Tomorrow lunch break 1:15 PM");

        ExchangeRequest r3 = ex.save(new ExchangeRequest(2, 1, 3, "Need CLRS for competitive programming contest.", null, RequestStatus.APPROVED));
        r3.setDealType("SALE");
        r3.setAgreedPrice(450.0);
        r3.setMeetupSpot("Student Activity Center Lounge");

        if (svc != null) {
            svc.addReview(3, 1, 1, 1, 5, "Super smooth handoff! Book was in mint condition exactly as listed.", "Punctual & Friendly");
            svc.addReview(2, 3, 2, 2, 5, "Helped me right before midterms, genuine textbook and nice notes inside.", "Book in Mint Condition");
            svc.addReview(1, 6, 4, 3, 5, "Handed down the database textbook without hassle. Thanks a ton!", "Academic Hero");

            svc.sendMessage(3, 1, 1, 1, "Hey Aarav, is the Java Complete Reference still available for ₹290?", false, 0);
            svc.sendMessage(1, 3, 1, 1, "Hi Rohan! Yes, absolutely. I can do ₹270 if you pick it up today at the library.", true, 270);
            svc.sendMessage(3, 1, 1, 1, "Deal! Let's meet at Central Library 2nd floor desk at 4:30 PM.", false, 0);

            svc.toggleWishlist(1, 2); // Aarav wants CLRS
            svc.toggleWishlist(1, 8); // Aarav wants OS
            svc.toggleWishlist(2, 1); // Meera wants Java
            svc.toggleWishlist(3, 31); // Rohan wants Hands-On ML
        }
    }
}
