package bookloop.model;

/**
 * Supported book listing and exchange types.
 * Supports sales, exchanges/swaps, hybrid listings, borrowing, and free passes.
 */
public enum ExchangeType {
    SALE("For Sale"),
    SWAP("Swap / Exchange"),
    BOTH("Sale or Exchange"),
    BORROW("Borrow"),
    FREE_PASS("Free pass");

    public final String label;
    ExchangeType(String label) { this.label = label; }

    public static ExchangeType parse(String s) {
        if (s == null || s.isBlank()) return SWAP;
        String t = s.trim().toUpperCase().replace(" ", "_").replace("/", "_");
        for (ExchangeType e : values()) {
            if (e.name().equalsIgnoreCase(t) || e.label.equalsIgnoreCase(s.trim())) return e;
        }
        if (t.contains("SALE") && t.contains("SWAP")) return BOTH;
        if (t.contains("SALE")) return SALE;
        if (t.contains("SWAP") || t.contains("EXCHANGE")) return SWAP;
        if (t.contains("BORROW")) return BORROW;
        if (t.contains("FREE")) return FREE_PASS;
        throw new IllegalArgumentException("Unknown exchange type: " + s);
    }
}
