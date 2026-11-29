package bookloop.model;

import bookloop.util.*;
import java.util.*;

/**
 * Encapsulated domain class: private fields, validated setters, Comparable by title.
 * Extended with price, semester, edition, ISBN, condition audit notes and highlight level.
 */
public class Book implements Entity<Integer>, Json.Jsonable, Comparable<Book> {
    private int id, ownerId;
    private String title, author, course, subject;
    private int semester = 1;
    private double price = 0.0;
    private double originalPrice = 0.0;
    private String edition = "Standard";
    private String isbn = "";
    private String conditionNotes = "Inspected and ready for class";
    private String highlightLevel = "NONE";
    private BookCondition condition;
    private ExchangeType type;
    private boolean available = true;
    private final Set<String> tags = new TreeSet<>();

    public Book(String title, String author, String course, String subject, BookCondition condition,
                ExchangeType type, int ownerId, Collection<String> tags) {
        setTitle(title); setAuthor(author); setCourse(course); setSubject(subject);
        this.condition = Objects.requireNonNull(condition); this.type = Objects.requireNonNull(type);
        this.ownerId = ownerId; setTags(tags);
    }

    public Book(String title, String author, String course, String subject, int semester, double price,
                double originalPrice, String edition, String isbn, String conditionNotes, String highlightLevel,
                BookCondition condition, ExchangeType type, int ownerId, Collection<String> tags) {
        this(title, author, course, subject, condition, type, ownerId, tags);
        setSemester(semester);
        setPrice(price);
        setOriginalPrice(originalPrice > 0 ? originalPrice : (price > 0 ? price * 2.2 : 500.0));
        if (edition != null && !edition.isBlank()) this.edition = edition.trim();
        if (isbn != null && !isbn.isBlank()) this.isbn = isbn.trim();
        if (conditionNotes != null && !conditionNotes.isBlank()) this.conditionNotes = conditionNotes.trim();
        if (highlightLevel != null && !highlightLevel.isBlank()) this.highlightLevel = highlightLevel.trim().toUpperCase();
    }

    @Override public Integer getId() { return id; }
    @Override public void setId(Integer id) { this.id = id; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
    public String getCourse() { return course; }
    public String getSubject() { return subject; }
    public int getSemester() { return semester; }
    public double getPrice() { return price; }
    public double getOriginalPrice() { return originalPrice; }
    public String getEdition() { return edition; }
    public String getIsbn() { return isbn; }
    public String getConditionNotes() { return conditionNotes; }
    public String getHighlightLevel() { return highlightLevel; }
    public BookCondition getCondition() { return condition; }
    public ExchangeType getType() { return type; }
    public int getOwnerId() { return ownerId; }
    public boolean isAvailable() { return available; }
    public Set<String> getTags() { return Collections.unmodifiableSet(tags); }

    public void setTitle(String t) { title = Validator.titleCase(Validator.text(t, 2, 120, "Title")); }
    public void setAuthor(String a) { author = Validator.titleCase(Validator.text(a, 2, 90, "Author")); }
    public void setCourse(String c) { course = Validator.courseCode(c); }
    public void setSubject(String s) { subject = Validator.text(s, 2, 50, "Subject"); }
    public void setSemester(int sem) { this.semester = (sem >= 1 && sem <= 8) ? sem : 1; }
    public void setPrice(double p) { this.price = Math.max(0.0, Math.round(p * 100.0) / 100.0); }
    public void setOriginalPrice(double p) { this.originalPrice = Math.max(0.0, Math.round(p * 100.0) / 100.0); }
    public void setEdition(String ed) { this.edition = (ed == null || ed.isBlank()) ? "Standard" : ed.trim(); }
    public void setIsbn(String i) { this.isbn = (i == null) ? "" : i.trim(); }
    public void setConditionNotes(String n) { this.conditionNotes = (n == null || n.isBlank()) ? "Standard condition" : n.trim(); }
    public void setHighlightLevel(String h) { this.highlightLevel = (h == null || h.isBlank()) ? "NONE" : h.trim().toUpperCase(); }
    public void setCondition(BookCondition c) { this.condition = Objects.requireNonNull(c); }
    public void setType(ExchangeType t) { this.type = Objects.requireNonNull(t); }
    public void setOwnerId(int o) { ownerId = o; }
    public void setAvailable(boolean a) { available = a; }

    public void setTags(Collection<String> in) {
        tags.clear();
        if (in != null) in.stream().map(String::trim).map(String::toLowerCase).filter(s -> !s.isEmpty()).limit(8).forEach(tags::add);
    }

    /** Free-text search over multiple fields using case-insensitive contains. */
    public boolean matches(String q) {
        if (q == null || q.isBlank()) return true;
        String needle = q.toLowerCase().trim();
        String haystack = (title + " " + author + " " + course + " " + subject + " Sem " + semester + " Semester " + semester
                + " " + edition + " " + isbn + " " + type.label + " " + String.join(" ", tags)).toLowerCase();
        return haystack.contains(needle);
    }

    @Override public int compareTo(Book o) { return title.compareToIgnoreCase(o.title); }

    public double getDiscountPercent() {
        if (originalPrice <= 0 || price <= 0) return 0.0;
        double disc = ((originalPrice - price) / originalPrice) * 100.0;
        return Math.max(0.0, Math.round(disc));
    }

    @Override public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("title", title);
        m.put("author", author);
        m.put("course", course);
        m.put("subject", subject);
        m.put("semester", semester);
        m.put("price", price);
        m.put("originalPrice", originalPrice);
        m.put("discountPercent", getDiscountPercent());
        m.put("edition", edition);
        m.put("isbn", isbn);
        m.put("conditionNotes", conditionNotes);
        m.put("highlightLevel", highlightLevel);
        m.put("condition", condition.name());
        m.put("conditionLabel", condition.label);
        m.put("type", type.name());
        m.put("typeLabel", type.label);
        m.put("ownerId", ownerId);
        m.put("available", available);
        m.put("tags", new ArrayList<>(tags));
        return m;
    }
}
