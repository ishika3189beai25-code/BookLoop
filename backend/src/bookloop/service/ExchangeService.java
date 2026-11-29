package bookloop.service;

import bookloop.exception.*;
import bookloop.model.*;
import bookloop.repo.*;
import bookloop.util.CsvUtil;
import bookloop.util.Validator;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.*;

/**
 * Core business rules service for BookLoop.
 * Thread-safe: concurrency guarded by ReentrantLock for atomic swaps, purchases,
 * and state transitions.
 */
public class ExchangeService {
    private final BookRepository books;
    private final ExchangeRepository exchanges;
    private final Repository<Student, Integer> students;
    private final NotificationService notifier;
    private final ReentrantLock lock = new ReentrantLock();

    /** Per-book FIFO queue of pending request IDs. */
    private final Map<Integer, Queue<Integer>> waitQueues = new ConcurrentHashMap<>();
    private final AtomicInteger completed = new AtomicInteger();

    /** In-memory stores for messages and reviews. */
    private final List<ChatMessage> messages = new CopyOnWriteArrayList<>();
    private final List<Review> reviews = new CopyOnWriteArrayList<>();
    private final AtomicInteger messageSeq = new AtomicInteger();
    private final AtomicInteger reviewSeq = new AtomicInteger();

    /** Sort strategies as Comparators. */
    static final Map<String, Comparator<Book>> SORTS = Map.of(
        "title", Comparator.comparing((Book b) -> b.getTitle(), String.CASE_INSENSITIVE_ORDER),
        "author", Comparator.comparing((Book b) -> b.getAuthor(), String.CASE_INSENSITIVE_ORDER),
        "course", Comparator.comparing((Book b) -> b.getCourse()).thenComparing(Book::compareTo),
        "semester", Comparator.comparingInt((Book b) -> b.getSemester()).thenComparing(Book::compareTo),
        "price_low", Comparator.comparingDouble((Book b) -> b.getPrice()).thenComparing(Book::compareTo),
        "price_high", Comparator.comparingDouble((Book b) -> b.getPrice()).reversed().thenComparing(Book::compareTo),
        "condition", Comparator.comparingDouble((Book b) -> b.getCondition().score).reversed().thenComparing(Book::compareTo),
        "availability", Comparator.comparing((Book b) -> !b.isAvailable()).thenComparing(Book::compareTo),
        "newest", Comparator.comparingInt((Book b) -> b.getId()).reversed()
    );

    public ExchangeService(BookRepository books, ExchangeRepository exchanges, Repository<Student, Integer> students, NotificationService notifier) {
        this.books = books;
        this.exchanges = exchanges;
        this.students = students;
        this.notifier = notifier;

        exchanges.stream().filter(r -> r.getStatus() == RequestStatus.PENDING)
                .forEach(r -> waitQueues.computeIfAbsent(r.getBookId(), k -> new ConcurrentLinkedQueue<>()).add(r.getId()));
        completed.set((int) exchanges.stream().filter(r -> r.getStatus() == RequestStatus.COMPLETED).count());
    }

    // ==================== QUERIES & FILTERING ====================

    /**
     * Search and filter catalog by:
     * - text query `q` (title, author, course, subject, semester, tags, etc.)
     * - `subject` (exact or case-insensitive)
     * - `semester` (semester 1..8)
     * - `author` (author search)
     * - `type` (SALE, SWAP, BOTH, BORROW, FREE_PASS)
     * - `condition` (LIKE_NEW, GOOD, FAIR, WORN)
     * - `maxPrice` (upper price threshold)
     * - `minPrice` (lower price threshold)
     * - `available` (boolean)
     */
    public List<Book> listBooks(Map<String, String> f) {
        String subject = f.getOrDefault("subject", "").trim();
        String semStr = f.getOrDefault("semester", "").trim();
        String author = f.getOrDefault("author", "").trim().toLowerCase();
        String cond = f.getOrDefault("condition", "").trim();
        String type = f.getOrDefault("type", "").trim();
        String maxPriceStr = f.getOrDefault("maxPrice", "").trim();
        String minPriceStr = f.getOrDefault("minPrice", "").trim();
        boolean onlyAvail = "true".equalsIgnoreCase(f.get("available"));

        int semesterFilter = -1;
        if (!semStr.isEmpty() && !semStr.equalsIgnoreCase("all")) {
            try { semesterFilter = Integer.parseInt(semStr.replaceAll("[^0-9]", "")); } catch (Exception ignored) {}
        }

        double maxPrice = -1;
        if (!maxPriceStr.isEmpty()) {
            try { maxPrice = Double.parseDouble(maxPriceStr); } catch (Exception ignored) {}
        }
        double minPrice = -1;
        if (!minPriceStr.isEmpty()) {
            try { minPrice = Double.parseDouble(minPriceStr); } catch (Exception ignored) {}
        }

        final int sem = semesterFilter;
        final double maxP = maxPrice;
        final double minP = minPrice;

        return books.stream()
            .filter(b -> b.matches(f.get("q")))
            .filter(b -> subject.isEmpty() || b.getSubject().equalsIgnoreCase(subject))
            .filter(b -> sem <= 0 || b.getSemester() == sem)
            .filter(b -> author.isEmpty() || b.getAuthor().toLowerCase().contains(author))
            .filter(b -> cond.isEmpty() || b.getCondition().name().equalsIgnoreCase(cond))
            .filter(b -> {
                if (type.isEmpty()) return true;
                if (type.equalsIgnoreCase("SALE")) return b.getType() == ExchangeType.SALE || b.getType() == ExchangeType.BOTH;
                if (type.equalsIgnoreCase("SWAP")) return b.getType() == ExchangeType.SWAP || b.getType() == ExchangeType.BOTH;
                return b.getType().name().equalsIgnoreCase(type);
            })
            .filter(b -> maxP < 0 || b.getPrice() <= maxP)
            .filter(b -> minP < 0 || b.getPrice() >= minP)
            .filter(b -> !onlyAvail || b.isAvailable())
            .sorted(SORTS.getOrDefault(f.getOrDefault("sort", "newest"), SORTS.get("newest")))
            .collect(Collectors.toList());
    }

    public Book getBook(int id) {
        return books.findById(id).orElseThrow(() -> new NoSuchElementException("Book #" + id + " not found"));
    }

    public List<Student> listStudents() {
        return students.stream().sorted(Comparator.comparingInt(Student::getId)).toList();
    }

    public Student getStudent(int id) {
        return students.findById(id).orElseThrow(() -> new IllegalArgumentException("Unknown student #" + id));
    }

    public Optional<Student> findStudentByEmail(String email) {
        if (email == null) return Optional.empty();
        String e = email.trim().toLowerCase();
        return students.stream().filter(s -> s.getEmail().equalsIgnoreCase(e)).findFirst();
    }

    public NotificationService notifier() { return notifier; }

    // ==================== AUTHENTICATION ====================

    public Student login(String email, String password) {
        if (email == null || email.isBlank()) throw new IllegalArgumentException("Email is required");
        Student s = findStudentByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("No account registered with " + email));
        if (!s.verifyPassword(password)) {
            throw new IllegalArgumentException("Incorrect password for " + email);
        }
        notifier.publish(s.getName() + " signed in");
        return s;
    }

    public Student register(Map<String, Object> m) {
        lock.lock();
        try {
            String name = str(m, "name");
            String email = Validator.email(str(m, "email"));
            if (findStudentByEmail(email).isPresent()) {
                throw new DuplicateBookException("An account with email " + email + " already exists. Please log in.");
            }
            String dept = m.getOrDefault("department", "Computer Science").toString();
            int sem = intOf(m.getOrDefault("semester", 1), "semester");
            String roll = m.getOrDefault("studentIdNum", "2024" + (1000 + students.findAll().size())).toString();
            String pass = m.getOrDefault("password", "password123").toString();

            Student s = new Student(name, email, dept, sem, roll, pass);
            s.addKarma(15); // Welcome bonus karma
            students.save(s);
            notifier.publish("New student registered: " + s.getName() + " (" + dept + ", Sem " + sem + ")");
            return s;
        } finally { lock.unlock(); }
    }

    // ==================== BOOK COMMANDS ====================

    public Book addBook(Map<String, Object> m) {
        lock.lock();
        try {
            int owner = intOf(m.get("studentId"), "studentId");
            Student s = getStudent(owner);

            int sem = 1;
            if (m.containsKey("semester")) sem = intOf(m.get("semester"), "semester");

            double price = 0.0;
            if (m.containsKey("price")) {
                try { price = Double.parseDouble(String.valueOf(m.get("price"))); } catch (Exception ignored) {}
            }

            double origPrice = price > 0 ? price * 2.2 : 550.0;
            if (m.containsKey("originalPrice")) {
                try { origPrice = Double.parseDouble(String.valueOf(m.get("originalPrice"))); } catch (Exception ignored) {}
            }

            String ed = m.getOrDefault("edition", "Standard Edition").toString();
            String isbn = m.getOrDefault("isbn", "").toString();
            String notes = m.getOrDefault("conditionNotes", "Inspected and clean").toString();
            String hl = m.getOrDefault("highlightLevel", "NONE").toString();

            Book b = new Book(
                    str(m, "title"), str(m, "author"), str(m, "course"), str(m, "subject"),
                    sem, price, origPrice, ed, isbn, notes, hl,
                    BookCondition.parse(str(m, "condition")),
                    ExchangeType.parse(str(m, "type")),
                    owner,
                    Arrays.asList(Optional.ofNullable(m.get("tags")).map(Object::toString).orElse("").split("[,;]"))
            );

            boolean dup = books.stream().anyMatch(x -> x.getOwnerId() == owner && x.getTitle().equalsIgnoreCase(b.getTitle()));
            if (dup) throw new DuplicateBookException("You already listed \"" + b.getTitle() + "\"");

            books.save(b);
            s.addKarma(5); // Karma for listing a book
            notifier.publish(s.getName() + " listed \"" + b.getTitle() + "\" (" + b.getType().label + (b.getPrice() > 0 ? " for ₹" + (int)b.getPrice() : "") + ")");
            return b;
        } finally { lock.unlock(); }
    }

    public Map<String, Object> importCsv(String csv, int studentId) {
        int ok = 0; List<String> errors = new ArrayList<>(); int line = 1;
        for (String[] r : CsvUtil.parse(csv)) {
            line++;
            try {
                if (r.length < 6) throw new IllegalArgumentException("expected 6+ columns");
                Map<String, Object> m = new HashMap<>();
                m.put("title", r[0]); m.put("author", r[1]); m.put("course", r[2]); m.put("subject", r[3]);
                m.put("condition", r[4]); m.put("type", r[5]); m.put("tags", r.length > 6 ? r[6] : ""); m.put("studentId", studentId);
                m.put("semester", r.length > 7 ? r[7] : 1);
                m.put("price", r.length > 8 ? r[8] : 0.0);
                addBook(m); ok++;
            } catch (RuntimeException e) { errors.add("Row " + line + ": " + e.getMessage()); }
        }
        return Map.of("imported", ok, "errors", errors);
    }

    // ==================== EXCHANGE & SALE REQUESTS ====================

    public ExchangeRequest requestExchange(int bookId, int requesterId, String message, int offeredBookId, double agreedPrice, String dealType) {
        lock.lock();
        try {
            Book b = getBook(bookId);
            Student req = getStudent(requesterId);
            if (!b.isAvailable()) throw new BookUnavailableException("\"" + b.getTitle() + "\" is currently reserved or on loan");
            if (b.getOwnerId() == requesterId) throw new InvalidExchangeException("You cannot buy or request your own book");

            boolean already = exchanges.stream().anyMatch(r -> r.getBookId() == bookId && r.getRequesterId() == requesterId && r.getStatus() == RequestStatus.PENDING);
            if (already) throw new InvalidExchangeException("You already have an active pending request for this book");

            if (offeredBookId > 0) {
                Book offered = getBook(offeredBookId);
                if (offered.getOwnerId() != requesterId) throw new InvalidExchangeException("You can only offer books that belong to you");
                if (!offered.isAvailable()) throw new BookUnavailableException("Your offered book \"" + offered.getTitle() + "\" is currently unavailable");
            }

            String msg = message == null || message.isBlank() ? "Hi! Could we arrange this on campus?" : message.trim();
            if (msg.length() > 300) throw new IllegalArgumentException("Message must be 300 characters or fewer");

            ExchangeRequest r = new ExchangeRequest(bookId, requesterId, b.getOwnerId(), msg, offeredBookId, agreedPrice > 0 ? agreedPrice : b.getPrice(), dealType);
            exchanges.save(r);
            waitQueues.computeIfAbsent(bookId, k -> new ConcurrentLinkedQueue<>()).add(r.getId());

            String actionDesc = (dealType != null && dealType.equalsIgnoreCase("SALE")) ? "offered to buy" : "requested";
            notifier.publish(req.getName() + " " + actionDesc + " \"" + b.getTitle() + "\" from " + getStudent(b.getOwnerId()).getName());
            return r;
        } finally { lock.unlock(); }
    }

    public ExchangeRequest requestExchange(int bookId, int requesterId, String message) {
        Book b = getBook(bookId);
        String dt = (b.getType() == ExchangeType.SALE) ? "SALE" : (b.getType() == ExchangeType.BORROW ? "BORROW" : "EXCHANGE");
        return requestExchange(bookId, requesterId, message, 0, b.getPrice(), dt);
    }

    private ExchangeRequest req(int id) {
        return exchanges.findById(id).orElseThrow(() -> new NoSuchElementException("Request #" + id + " not found"));
    }

    public ExchangeRequest approve(int id, int actor) {
        lock.lock();
        try {
            ExchangeRequest r = req(id);
            Book b = getBook(r.getBookId());
            if (r.getOwnerId() != actor) throw new InvalidExchangeException("Only the book's owner can approve");
            if (r.getStatus() != RequestStatus.PENDING) throw new InvalidExchangeException("Request is already " + r.getStatus().name().toLowerCase());
            if (!b.isAvailable()) throw new BookUnavailableException("Book is no longer available");

            r.setStatus(RequestStatus.APPROVED);
            b.setAvailable(false);

            // If an exchange offered another book, reserve that book too
            if (r.getOfferedBookId() > 0) {
                try {
                    Book offered = getBook(r.getOfferedBookId());
                    offered.setAvailable(false);
                    books.save(offered);
                } catch (Exception ignored) {}
            }

            exchanges.saveAtomically(r, b);

            Queue<Integer> q = waitQueues.getOrDefault(r.getBookId(), new ConcurrentLinkedQueue<>());
            q.remove(id);
            for (Integer other; (other = q.poll()) != null; ) {
                ExchangeRequest o = req(other);
                o.setStatus(RequestStatus.DECLINED);
                exchanges.save(o);
            }

            notifier.publish("Approved: \"" + b.getTitle() + "\" → " + getStudent(r.getRequesterId()).getName() + " (PIN: " + r.getSecurityPin() + ")");
            return r;
        } finally { lock.unlock(); }
    }

    public ExchangeRequest decline(int id, int actor) {
        lock.lock();
        try {
            ExchangeRequest r = req(id);
            if (r.getOwnerId() != actor && r.getRequesterId() != actor) {
                throw new InvalidExchangeException("Only the students involved can decline or cancel this");
            }
            if (r.getStatus() != RequestStatus.PENDING) throw new InvalidExchangeException("Request is already " + r.getStatus().name().toLowerCase());
            r.setStatus(RequestStatus.DECLINED);
            exchanges.save(r);
            Optional.ofNullable(waitQueues.get(r.getBookId())).ifPresent(q -> q.remove(id));
            notifier.publish("Declined request #" + id);
            return r;
        } finally { lock.unlock(); }
    }

    public ExchangeRequest complete(int id, int actor) {
        lock.lock();
        try {
            ExchangeRequest r = req(id);
            Book b = getBook(r.getBookId());
            if (actor != r.getOwnerId() && actor != r.getRequesterId()) {
                throw new InvalidExchangeException("Only the two students involved can complete this transaction");
            }
            if (r.getStatus() != RequestStatus.APPROVED) {
                throw new InvalidExchangeException("Only approved requests can be marked as complete");
            }

            // If it's a swap with an offered book, swap ownership of BOTH books atomically!
            if (r.getOfferedBookId() > 0) {
                try {
                    Book offered = getBook(r.getOfferedBookId());
                    offered.setOwnerId(r.getOwnerId()); // Offered book goes to original owner
                    offered.setAvailable(true);
                    books.save(offered);
                } catch (Exception ignored) {}
            }

            // For sale, swap, and free pass: ownership transfers to the requester
            if (b.getType() != ExchangeType.BORROW) {
                b.setOwnerId(r.getRequesterId());
            }
            b.setAvailable(true);
            r.setStatus(RequestStatus.COMPLETED);

            exchanges.saveAtomically(r, b);
            completed.incrementAndGet();

            getStudent(r.getOwnerId()).addKarma(12);
            getStudent(r.getRequesterId()).addKarma(8);

            notifier.publish("Completed handoff of \"" + b.getTitle() + "\" (" + b.getType().label + ") between "
                    + getStudent(r.getOwnerId()).getName() + " and " + getStudent(r.getRequesterId()).getName());
            return r;
        } finally { lock.unlock(); }
    }

    // ==================== CAMPUS MEETUP & SECURITY PIN ====================

    public ExchangeRequest scheduleMeetup(int id, int actor, String spot, String time, String notes) {
        lock.lock();
        try {
            ExchangeRequest r = req(id);
            if (actor != r.getOwnerId() && actor != r.getRequesterId()) {
                throw new InvalidExchangeException("Only involved students can set meetup details");
            }
            if (spot != null && !spot.isBlank()) r.setMeetupSpot(spot);
            if (time != null && !time.isBlank()) r.setMeetupTime(time);
            exchanges.save(r);
            notifier.publish("Meetup scheduled for request #" + id + " at " + r.getMeetupSpot() + " (" + r.getMeetupTime() + ")");
            return r;
        } finally { lock.unlock(); }
    }

    public boolean verifyPin(int id, int actor, String inputPin) {
        ExchangeRequest r = req(id);
        if (actor != r.getOwnerId() && actor != r.getRequesterId()) {
            throw new InvalidExchangeException("Unauthorized to verify this PIN");
        }
        String cleanInput = inputPin.replaceAll("[^0-9]", "");
        String cleanActual = r.getSecurityPin().replaceAll("[^0-9]", "");
        boolean ok = cleanActual.equals(cleanInput);
        if (ok) {
            notifier.publish("Security PIN verified for request #" + id + " at campus meetup spot!");
        }
        return ok;
    }

    // ==================== PEER-TO-PEER CHAT MESSAGING ====================

    public ChatMessage sendMessage(int from, int to, int bookId, int exchangeId, String text, boolean isOffer, double offerPrice) {
        if (text == null || text.isBlank()) throw new IllegalArgumentException("Message text cannot be empty");
        ChatMessage msg = new ChatMessage(from, to, bookId, exchangeId, text, isOffer, offerPrice);
        msg.setId(messageSeq.incrementAndGet());
        messages.add(msg);
        Student sender = getStudent(from);
        notifier.publish("New chat message from " + sender.getName() + (isOffer ? " (Offer: ₹" + (int)offerPrice + ")" : ""));
        return msg;
    }

    public List<ChatMessage> getMessages(int studentA, int studentB, int bookId) {
        return messages.stream()
                .filter(m -> ((m.getFromStudentId() == studentA && m.getToStudentId() == studentB) ||
                             (m.getFromStudentId() == studentB && m.getToStudentId() == studentA)))
                .filter(m -> bookId <= 0 || m.getBookId() == bookId)
                .sorted(Comparator.comparing(ChatMessage::getSentAt))
                .toList();
    }

    public List<ChatMessage> getMessagesForStudent(int studentId) {
        return messages.stream()
                .filter(m -> m.getFromStudentId() == studentId || m.getToStudentId() == studentId)
                .sorted(Comparator.comparing(ChatMessage::getSentAt))
                .toList();
    }

    // ==================== REVIEWS & RATINGS ====================

    public Review addReview(int fromStudentId, int toStudentId, int bookId, int exchangeId, int rating, String comment, String tag) {
        lock.lock();
        try {
            Review rev = new Review(fromStudentId, toStudentId, bookId, exchangeId, rating, comment, tag);
            rev.setId(reviewSeq.incrementAndGet());
            reviews.add(rev);
            Student target = getStudent(toStudentId);
            target.addReviewRating(rating);
            notifier.publish("Review submitted for " + target.getName() + " (" + rating + " ★): \"" + tag + "\"");
            return rev;
        } finally { lock.unlock(); }
    }

    public List<Review> getReviewsForStudent(int studentId) {
        return reviews.stream()
                .filter(r -> r.getToStudentId() == studentId)
                .sorted(Comparator.comparing(Review::getCreatedAt).reversed())
                .toList();
    }

    // ==================== WISHLIST ====================

    public boolean toggleWishlist(int studentId, int bookId) {
        Student s = getStudent(studentId);
        getBook(bookId); // Validate book exists
        boolean added = s.toggleWishlist(bookId);
        notifier.publish(s.getName() + " " + (added ? "added book #" + bookId + " to wishlist" : "removed book #" + bookId + " from wishlist"));
        return added;
    }

    public List<Book> getWishlistBooks(int studentId) {
        Student s = getStudent(studentId);
        Set<Integer> w = s.getWishlist();
        return books.stream().filter(b -> w.contains(b.getId())).toList();
    }

    // ==================== PRICE ESTIMATOR ====================

    public Map<String, Object> calculateFairPrice(double mrp, BookCondition cond, int semestersOld, String highlightLevel) {
        if (mrp <= 0) mrp = 500.0;
        double baseMultiplier = cond.score; // 1.0, 0.75, 0.5, 0.25
        double ageDiscount = Math.max(0.6, 1.0 - (semestersOld * 0.08)); // max 40% age discount
        double highlightDiscount = 1.0;
        if ("LIGHT".equalsIgnoreCase(highlightLevel)) highlightDiscount = 0.95;
        else if ("MODERATE".equalsIgnoreCase(highlightLevel)) highlightDiscount = 0.88;
        else if ("HEAVY".equalsIgnoreCase(highlightLevel)) highlightDiscount = 0.78;

        double suggested = mrp * 0.55 * baseMultiplier * ageDiscount * highlightDiscount;
        suggested = Math.round(suggested / 10.0) * 10.0; // round to nearest 10
        if (suggested < 50.0) suggested = 50.0;

        double savings = Math.max(0, mrp - suggested);
        double savingsPct = Math.round((savings / mrp) * 100.0);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("originalMrp", mrp);
        res.put("suggestedPrice", suggested);
        res.put("savingsAmount", savings);
        res.put("savingsPercent", savingsPct);
        res.put("dealRating", savingsPct >= 65 ? "Steal Deal 🔥" : (savingsPct >= 45 ? "Great Campus Price ✨" : "Fair Resale"));
        return res;
    }

    // ==================== VIEWS & ANALYTICS ====================

    public Map<String, Object> view(ExchangeRequest r) {
        Map<String, Object> m = new LinkedHashMap<>(r.toMap());
        Book b = getBook(r.getBookId());
        m.put("bookTitle", b.getTitle());
        m.put("bookAuthor", b.getAuthor());
        m.put("bookSubject", b.getSubject());
        m.put("bookSemester", b.getSemester());
        m.put("type", b.getType().name());
        m.put("typeLabel", b.getType().label);
        m.put("requesterName", getStudent(r.getRequesterId()).getName());
        m.put("ownerName", getStudent(r.getOwnerId()).getName());

        if (r.getOfferedBookId() > 0) {
            try {
                Book offered = getBook(r.getOfferedBookId());
                m.put("offeredBookTitle", offered.getTitle());
                m.put("offeredBookAuthor", offered.getAuthor());
            } catch (Exception ignored) {}
        }
        return m;
    }

    public Map<String, Object> exchangesFor(int studentId) {
        Map<RequestStatus, Integer> order = Map.of(RequestStatus.PENDING, 0, RequestStatus.APPROVED, 1, RequestStatus.COMPLETED, 2, RequestStatus.DECLINED, 3);
        Comparator<ExchangeRequest> cmp = Comparator.comparing((ExchangeRequest r) -> order.get(r.getStatus())).thenComparing((ExchangeRequest r) -> r.getId(), Comparator.reverseOrder());
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("incoming", exchanges.stream().filter(r -> r.getOwnerId() == studentId).sorted(cmp).map(this::view).toList());
        out.put("outgoing", exchanges.stream().filter(r -> r.getRequesterId() == studentId).sorted(cmp).map(this::view).toList());
        return out;
    }

    public Map<String, Object> stats() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("books", books.findAll().size());
        m.put("available", books.stream().filter(Book::isAvailable).count());
        m.put("students", students.findAll().size());
        m.put("completed", completed.get());
        m.put("pending", exchanges.stream().filter(r -> r.getStatus() == RequestStatus.PENDING).count());
        m.put("totalReviews", reviews.size());
        m.put("activeChats", messages.size());
        return m;
    }

    public Map<String, Object> analytics() {
        List<Book> all = books.findAll();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("bySubject", all.stream().collect(Collectors.groupingBy(Book::getSubject, TreeMap::new, Collectors.counting())));
        m.put("bySemester", all.stream().collect(Collectors.groupingBy(b -> "Sem " + b.getSemester(), TreeMap::new, Collectors.counting())));
        m.put("byType", all.stream().collect(Collectors.groupingBy(b -> b.getType().label, TreeMap::new, Collectors.counting())));

        Map<Boolean, Long> part = all.stream().collect(Collectors.partitioningBy(Book::isAvailable, Collectors.counting()));
        m.put("availability", Map.of("available", part.get(true), "onLoan", part.get(false)));

        DoubleSummaryStatistics ds = all.stream().collect(Collectors.summarizingDouble(b -> b.getCondition().score));
        m.put("condition", Map.of(
                "count", ds.getCount(),
                "average", Math.round(ds.getAverage() * 100) / 100.0,
                "min", ds.getCount() == 0 ? 0 : ds.getMin(),
                "max", ds.getCount() == 0 ? 0 : ds.getMax()
        ));
        m.put("byCondition", all.stream().collect(Collectors.groupingBy(b -> b.getCondition().label, TreeMap::new, Collectors.counting())));
        m.put("exchangeStatus", exchanges.stream().collect(Collectors.groupingBy(r -> r.getStatus().name(), TreeMap::new, Collectors.counting())));
        m.put("topStudents", students.stream().sorted(Comparator.comparingInt(Student::getKarma).reversed()).limit(4).map(Student::toMap).toList());
        m.put("workerEvents", notifier.processed());
        return m;
    }

    private static String str(Map<String, Object> m, String k) {
        Object v = m.get(k);
        if (v == null || v.toString().isBlank()) throw new IllegalArgumentException(k + " is required");
        return v.toString().trim();
    }

    public static int intOf(Object o, String field) {
        if (o instanceof Number n) return n.intValue();
        if (o == null) throw new IllegalArgumentException(field + " is required");
        try { return Integer.parseInt(String.valueOf(o).trim()); } catch (NumberFormatException e) { throw new IllegalArgumentException(field + " must be a number"); }
    }
}
