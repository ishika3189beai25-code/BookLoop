package bookloop.model;

/** Enum with fields + behaviour. score feeds Streams summarizingDouble. */
public enum BookCondition {
    LIKE_NEW("Like new", 1.0),
    GOOD("Good", 0.75),
    FAIR("Fair", 0.5),
    WORN("Well loved", 0.25);

    public final String label;
    public final double score;

    BookCondition(String label, double score) {
        this.label = label;
        this.score = score;
    }

    public static BookCondition parse(String s) {
        if (s == null || s.isBlank()) return GOOD;
        String t = s.trim().toUpperCase().replace(" ", "_");
        for (BookCondition c : values()) {
            if (c.name().equalsIgnoreCase(t) || c.label.equalsIgnoreCase(s.trim())) return c;
        }
        if (t.contains("NEW")) return LIKE_NEW;
        if (t.contains("GOOD")) return GOOD;
        if (t.contains("FAIR")) return FAIR;
        if (t.contains("WORN") || t.contains("LOVED")) return WORN;
        throw new IllegalArgumentException("Unknown condition: " + s);
    }
}
