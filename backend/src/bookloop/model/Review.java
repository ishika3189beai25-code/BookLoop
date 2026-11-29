package bookloop.model;

import bookloop.util.Json;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Peer review and rating left after a completed book exchange or purchase.
 */
public class Review implements Entity<Integer>, Json.Jsonable {
    private int id;
    private final int fromStudentId;
    private final int toStudentId;
    private final int bookId;
    private final int exchangeId;
    private final int rating; // 1 to 5
    private final String comment;
    private final String tag; // e.g., "Punctual", "Book in mint condition"
    private final LocalDateTime createdAt;

    public Review(int fromStudentId, int toStudentId, int bookId, int exchangeId, int rating, String comment, String tag) {
        this.fromStudentId = fromStudentId;
        this.toStudentId = toStudentId;
        this.bookId = bookId;
        this.exchangeId = exchangeId;
        this.rating = Math.max(1, Math.min(5, rating));
        this.comment = comment != null ? comment.trim() : "";
        this.tag = (tag != null && !tag.isBlank()) ? tag.trim() : "Recommended Classmate";
        this.createdAt = LocalDateTime.now().withNano(0);
    }

    @Override public Integer getId() { return id; }
    @Override public void setId(Integer id) { this.id = id; }

    public int getFromStudentId() { return fromStudentId; }
    public int getToStudentId() { return toStudentId; }
    public int getBookId() { return bookId; }
    public int getExchangeId() { return exchangeId; }
    public int getRating() { return rating; }
    public String getComment() { return comment; }
    public String getTag() { return tag; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    @Override public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("fromStudentId", fromStudentId);
        m.put("toStudentId", toStudentId);
        m.put("bookId", bookId);
        m.put("exchangeId", exchangeId);
        m.put("rating", rating);
        m.put("comment", comment);
        m.put("tag", tag);
        m.put("createdAt", createdAt.format(DateTimeFormatter.ofPattern("dd MMM yyyy")));
        return m;
    }
}
