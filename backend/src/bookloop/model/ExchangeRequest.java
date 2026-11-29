package bookloop.model;

import bookloop.util.Json;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Encapsulates a book exchange, sale, or borrow request between two students.
 * Supports offered exchange books, agreed sale prices, campus meetup spots,
 * and a 6-digit verification PIN for safe campus handoffs.
 */
public class ExchangeRequest implements Entity<Integer>, Json.Jsonable {
    private int id;
    private final int bookId, requesterId, ownerId;
    private final String message;
    private int offeredBookId = 0; // If swapping another book
    private double agreedPrice = 0.0;
    private String meetupSpot = "Central Library - 2nd Floor Reference Desk";
    private String meetupTime = "Today after classes (4:30 PM)";
    private String securityPin;
    private String dealType = "EXCHANGE";
    private RequestStatus status;
    private final LocalDateTime createdAt;

    public ExchangeRequest(int bookId, int requesterId, int ownerId, String message, LocalDateTime createdAt, RequestStatus status) {
        this.bookId = bookId;
        this.requesterId = requesterId;
        this.ownerId = ownerId;
        this.message = message;
        this.createdAt = createdAt != null ? createdAt : LocalDateTime.now().withNano(0);
        this.status = status != null ? status : RequestStatus.PENDING;
        this.securityPin = String.format("%03d-%03d", new Random().nextInt(900) + 100, new Random().nextInt(900) + 100);
    }

    public ExchangeRequest(int bookId, int requesterId, int ownerId, String message) {
        this(bookId, requesterId, ownerId, message, LocalDateTime.now().withNano(0), RequestStatus.PENDING);
    }

    public ExchangeRequest(int bookId, int requesterId, int ownerId, String message, int offeredBookId, double agreedPrice, String dealType) {
        this(bookId, requesterId, ownerId, message, LocalDateTime.now().withNano(0), RequestStatus.PENDING);
        this.offeredBookId = offeredBookId;
        this.agreedPrice = agreedPrice;
        if (dealType != null && !dealType.isBlank()) this.dealType = dealType.toUpperCase().trim();
    }

    @Override public Integer getId() { return id; }
    @Override public void setId(Integer id) { this.id = id; }

    public int getBookId() { return bookId; }
    public int getRequesterId() { return requesterId; }
    public int getOwnerId() { return ownerId; }
    public String getMessage() { return message; }
    public RequestStatus getStatus() { return status; }
    public void setStatus(RequestStatus s) { status = s; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public int getOfferedBookId() { return offeredBookId; }
    public void setOfferedBookId(int bId) { this.offeredBookId = bId; }

    public double getAgreedPrice() { return agreedPrice; }
    public void setAgreedPrice(double p) { this.agreedPrice = Math.max(0.0, p); }

    public String getMeetupSpot() { return meetupSpot; }
    public void setMeetupSpot(String spot) { if (spot != null) this.meetupSpot = spot.trim(); }

    public String getMeetupTime() { return meetupTime; }
    public void setMeetupTime(String time) { if (time != null) this.meetupTime = time.trim(); }

    public String getSecurityPin() { return securityPin; }
    public void setSecurityPin(String pin) { if (pin != null) this.securityPin = pin.trim(); }

    public String getDealType() { return dealType; }
    public void setDealType(String type) { if (type != null) this.dealType = type.toUpperCase().trim(); }

    @Override public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("bookId", bookId);
        m.put("requesterId", requesterId);
        m.put("ownerId", ownerId);
        m.put("message", message);
        m.put("offeredBookId", offeredBookId);
        m.put("agreedPrice", agreedPrice);
        m.put("meetupSpot", meetupSpot);
        m.put("meetupTime", meetupTime);
        m.put("securityPin", securityPin);
        m.put("dealType", dealType);
        m.put("status", status.name());
        m.put("createdAt", createdAt.format(DateTimeFormatter.ofPattern("hh:mm a, dd MMM")));
        return m;
    }
}
