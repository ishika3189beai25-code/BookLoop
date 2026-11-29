package bookloop.util;
import java.util.regex.Pattern;
/** String validation / normalisation helpers (String + StringBuilder + regex). */
public final class Validator {
    private static final Pattern EMAIL = Pattern.compile("^[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+$");
    private static final Pattern COURSE = Pattern.compile("^[A-Z0-9]{4,12}$");
    private Validator() {}
    public static String text(String v, int min, int max, String field) {
        if (v == null) throw new IllegalArgumentException(field + " is required");
        String t = v.trim().replaceAll("\\s+", " ");
        if (t.length() < min || t.length() > max)
            throw new IllegalArgumentException(field + " must be " + min + "–" + max + " characters");
        return t;
    }
    public static String email(String v) {
        String t = text(v, 5, 80, "Email").toLowerCase();
        if (!EMAIL.matcher(t).matches()) throw new IllegalArgumentException("Email format is invalid");
        return t;
    }
    public static String courseCode(String v) {
        String t = text(v, 4, 12, "Course code").toUpperCase().replace(" ", "");
        if (!COURSE.matcher(t).matches()) throw new IllegalArgumentException("Course code must be 4–12 letters/digits, e.g. 25CSE0202");
        return t;
    }
    public static String titleCase(String s) {
        StringBuilder sb = new StringBuilder(); boolean up = true;
        for (char c : s.toCharArray()) {
            if (Character.isWhitespace(c)) { up = true; sb.append(c); }
            else if (up) { sb.append(Character.toUpperCase(c)); up = false; }
            else sb.append(c);
        }
        return sb.toString();
    }
}
