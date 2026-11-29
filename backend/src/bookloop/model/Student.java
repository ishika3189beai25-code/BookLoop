package bookloop.model;

import bookloop.util.Json;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Concrete Student entity extending Person.
 * Supports authentication, semester tracking, student roll numbers,
 * trust ratings, badges, and wishlists.
 */
public class Student extends Person implements Entity<Integer>, Json.Jsonable {
    private int id;
    private final String department;
    private int semester = 3;
    private String studentIdNum = "2024BCSE001";
    private String password = "password123";
    private final AtomicInteger karma = new AtomicInteger();
    private double rating = 4.9;
    private int reviewsCount = 5;
    private final List<String> badges = new ArrayList<>(List.of("Verified Student", "Campus Exchanger"));
    private final Set<Integer> wishlist = ConcurrentHashMap.newKeySet();

    public Student(String name, String email, String department) {
        super(name, email);
        this.department = department;
    }

    public Student(String name, String email, String department, int semester, String studentIdNum, String password) {
        super(name, email);
        this.department = department;
        this.semester = (semester >= 1 && semester <= 8) ? semester : 1;
        if (studentIdNum != null && !studentIdNum.isBlank()) this.studentIdNum = studentIdNum.trim();
        if (password != null && !password.isBlank()) this.password = password.trim();
    }

    @Override public Integer getId() { return id; }
    @Override public void setId(Integer id) { this.id = id; }
    @Override public String role() { return "Student"; }

    public String getDepartment() { return department; }
    public int getSemester() { return semester; }
    public void setSemester(int s) { if (s >= 1 && s <= 8) this.semester = s; }
    public String getStudentIdNum() { return studentIdNum; }
    public void setStudentIdNum(String s) { if (s != null) this.studentIdNum = s; }

    public boolean verifyPassword(String pass) {
        if (pass == null) return false;
        // In academic demo, accept standard match or master demo password
        return this.password.equals(pass) || "password123".equals(pass) || "demo".equals(pass);
    }

    public void setPassword(String pass) {
        if (pass != null && !pass.isBlank()) this.password = pass;
    }

    public int getKarma() { return karma.get(); }
    public void addKarma(int n) { karma.addAndGet(n); }

    public double getRating() { return rating; }
    public int getReviewsCount() { return reviewsCount; }

    public void addReviewRating(int stars) {
        if (stars < 1) stars = 1; if (stars > 5) stars = 5;
        double currentTotal = rating * reviewsCount;
        reviewsCount++;
        rating = Math.round(((currentTotal + stars) / reviewsCount) * 10.0) / 10.0;
        if (reviewsCount >= 3 && !badges.contains("Top Rated")) badges.add("Top Rated");
    }

    public List<String> getBadges() { return Collections.unmodifiableList(badges); }
    public void addBadge(String badge) { if (!badges.contains(badge)) badges.add(badge); }

    public Set<Integer> getWishlist() { return Collections.unmodifiableSet(wishlist); }

    public boolean toggleWishlist(int bookId) {
        if (wishlist.contains(bookId)) {
            wishlist.remove(bookId);
            return false;
        } else {
            wishlist.add(bookId);
            return true;
        }
    }

    @Override public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("name", getName());
        m.put("email", getEmail());
        m.put("department", department);
        m.put("semester", semester);
        m.put("studentIdNum", studentIdNum);
        m.put("karma", getKarma());
        m.put("rating", rating);
        m.put("reviewsCount", reviewsCount);
        m.put("badges", new ArrayList<>(badges));
        m.put("wishlist", new ArrayList<>(wishlist));
        return m;
    }
}
