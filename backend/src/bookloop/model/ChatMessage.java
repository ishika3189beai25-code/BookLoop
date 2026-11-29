package bookloop.model;

import bookloop.util.Json;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Peer-to-peer chat message entity between two students for price negotiation,
 * condition inquiry, and meetup planning.
 */
public class ChatMessage implements Entity<Integer>, Json.Jsonable {
    private int id;
    private final int fromStudentId;
    private final int toStudentId;
    private final int bookId;
    private final int exchangeId;
    private final String text;
    private final boolean isOffer;
    private final double offerPrice;
    private final LocalDateTime sentAt;

    public ChatMessage(int fromStudentId, int toStudentId, int bookId, int exchangeId, String text, boolean isOffer, double offerPrice) {
        this.fromStudentId = fromStudentId;
        this.toStudentId = toStudentId;
        this.bookId = bookId;
        this.exchangeId = exchangeId;
        this.text = text != null ? text.trim() : "";
        this.isOffer = isOffer;
        this.offerPrice = offerPrice;
        this.sentAt = LocalDateTime.now().withNano(0);
    }

    @Override public Integer getId() { return id; }
    @Override public void setId(Integer id) { this.id = id; }

    public int getFromStudentId() { return fromStudentId; }
    public int getToStudentId() { return toStudentId; }
    public int getBookId() { return bookId; }
    public int getExchangeId() { return exchangeId; }
    public String getText() { return text; }
    public boolean isOffer() { return isOffer; }
    public double getOfferPrice() { return offerPrice; }
    public LocalDateTime getSentAt() { return sentAt; }

    @Override public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("fromStudentId", fromStudentId);
        m.put("toStudentId", toStudentId);
        m.put("bookId", bookId);
        m.put("exchangeId", exchangeId);
        m.put("text", text);
        m.put("isOffer", isOffer);
        m.put("offerPrice", offerPrice);
        m.put("sentAt", sentAt.format(DateTimeFormatter.ofPattern("hh:mm a, dd MMM")));
        return m;
    }
}
