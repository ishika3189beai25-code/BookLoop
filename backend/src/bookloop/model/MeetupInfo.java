package bookloop.model;

import bookloop.util.Json;
import java.util.*;

/**
 * Campus safe-zone meetup details and security verification PIN for handoffs.
 */
public class MeetupInfo implements Json.Jsonable {
    private final int exchangeId;
    private final String location;
    private final String scheduledTime;
    private final String notes;
    private final String securityPin;
    private boolean isVerified;

    public MeetupInfo(int exchangeId, String location, String scheduledTime, String notes, String securityPin) {
        this.exchangeId = exchangeId;
        this.location = location != null ? location : "Central Library - 2nd Floor Reference Desk";
        this.scheduledTime = scheduledTime != null ? scheduledTime : "TBD";
        this.notes = notes != null ? notes : "";
        this.securityPin = securityPin != null ? securityPin : String.format("%06d", new Random().nextInt(900000) + 100000);
        this.isVerified = false;
    }

    public int getExchangeId() { return exchangeId; }
    public String getLocation() { return location; }
    public String getScheduledTime() { return scheduledTime; }
    public String getNotes() { return notes; }
    public String getSecurityPin() { return securityPin; }
    public boolean isVerified() { return isVerified; }
    public void setVerified(boolean verified) { isVerified = verified; }

    @Override public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("exchangeId", exchangeId);
        m.put("location", location);
        m.put("scheduledTime", scheduledTime);
        m.put("notes", notes);
        m.put("securityPin", securityPin);
        m.put("isVerified", isVerified);
        return m;
    }
}
