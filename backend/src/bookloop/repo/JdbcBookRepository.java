package bookloop.repo;

import bookloop.model.*;
import java.sql.*;
import java.util.*;

/** DAO: PreparedStatement CRUD + ResultSet -> Book mapping. */
public class JdbcBookRepository implements BookRepository {
    private final DbConnection db;
    public JdbcBookRepository(DbConnection db) { this.db = db; }

    static Book map(ResultSet rs) throws SQLException {
        String tags = rs.getString("tags");
        int sem = 1;
        double price = 0.0;
        double origPrice = 0.0;
        String ed = "Standard";
        String isbn = "";
        String notes = "Inspected and ready for class";
        String hl = "NONE";

        try { sem = rs.getInt("semester"); } catch (SQLException ignored) {}
        try { price = rs.getDouble("price"); } catch (SQLException ignored) {}
        try { origPrice = rs.getDouble("original_price"); } catch (SQLException ignored) {}
        try { ed = rs.getString("edition"); } catch (SQLException ignored) {}
        try { isbn = rs.getString("isbn"); } catch (SQLException ignored) {}
        try { notes = rs.getString("condition_notes"); } catch (SQLException ignored) {}
        try { hl = rs.getString("highlight_level"); } catch (SQLException ignored) {}

        Book b = new Book(
                rs.getString("title"), rs.getString("author"), rs.getString("course"), rs.getString("subject"),
                sem, price, origPrice, ed, isbn, notes, hl,
                BookCondition.parse(rs.getString("book_condition")),
                ExchangeType.parse(rs.getString("exchange_type")),
                rs.getInt("owner_id"),
                tags == null ? List.of() : Arrays.asList(tags.split(","))
        );
        b.setId(rs.getInt("id"));
        b.setAvailable(rs.getBoolean("available"));
        return b;
    }

    @Override public List<Book> findAll() {
        List<Book> out = new ArrayList<>();
        try (Connection c = db.get(); PreparedStatement ps = c.prepareStatement("SELECT * FROM books ORDER BY id"); ResultSet rs = ps.executeQuery()) {
            while (rs.next()) out.add(map(rs));
        } catch (SQLException e) { throw new RuntimeException(e); }
        return out;
    }

    @Override public Optional<Book> findById(Integer id) {
        try (Connection c = db.get(); PreparedStatement ps = c.prepareStatement("SELECT * FROM books WHERE id=?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) { return rs.next() ? Optional.of(map(rs)) : Optional.empty(); }
        } catch (SQLException e) { throw new RuntimeException(e); }
    }

    @Override public Book save(Book b) {
        try (Connection c = db.get()) { c.setAutoCommit(false);
            try { upsert(c, b); c.commit(); } catch (SQLException e) { c.rollback(); throw e; }
        } catch (SQLException e) { throw new RuntimeException(e); }
        return b;
    }

    /** Insert or update inside a caller-managed transaction. */
    static void upsert(Connection c, Book b) throws SQLException {
        String tags = String.join(",", b.getTags());
        if (b.getId() == null || b.getId() == 0) {
            try (PreparedStatement ps = c.prepareStatement(
                    "INSERT INTO books(title,author,course,subject,semester,price,original_price,edition,isbn,condition_notes,highlight_level,book_condition,exchange_type,owner_id,available,tags) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                    Statement.RETURN_GENERATED_KEYS)) {
                bind(ps, b, tags);
                ps.executeUpdate();
                try (ResultSet k = ps.getGeneratedKeys()) { if (k.next()) b.setId(k.getInt(1)); }
            } catch (SQLException sqlEx) {
                // Fallback for older schema table without extended columns
                try (PreparedStatement psOld = c.prepareStatement(
                        "INSERT INTO books(title,author,course,subject,book_condition,exchange_type,owner_id,available,tags) VALUES(?,?,?,?,?,?,?,?,?)",
                        Statement.RETURN_GENERATED_KEYS)) {
                    psOld.setString(1, b.getTitle()); psOld.setString(2, b.getAuthor()); psOld.setString(3, b.getCourse()); psOld.setString(4, b.getSubject());
                    psOld.setString(5, b.getCondition().name()); psOld.setString(6, b.getType().name()); psOld.setInt(7, b.getOwnerId());
                    psOld.setBoolean(8, b.isAvailable()); psOld.setString(9, tags);
                    psOld.executeUpdate();
                    try (ResultSet k = psOld.getGeneratedKeys()) { if (k.next()) b.setId(k.getInt(1)); }
                }
            }
        } else {
            try (PreparedStatement ps = c.prepareStatement(
                    "UPDATE books SET title=?,author=?,course=?,subject=?,semester=?,price=?,original_price=?,edition=?,isbn=?,condition_notes=?,highlight_level=?,book_condition=?,exchange_type=?,owner_id=?,available=?,tags=? WHERE id=?")) {
                bind(ps, b, tags); ps.setInt(17, b.getId()); ps.executeUpdate();
            } catch (SQLException sqlEx) {
                try (PreparedStatement psOld = c.prepareStatement(
                        "UPDATE books SET title=?,author=?,course=?,subject=?,book_condition=?,exchange_type=?,owner_id=?,available=?,tags=? WHERE id=?")) {
                    psOld.setString(1, b.getTitle()); psOld.setString(2, b.getAuthor()); psOld.setString(3, b.getCourse()); psOld.setString(4, b.getSubject());
                    psOld.setString(5, b.getCondition().name()); psOld.setString(6, b.getType().name()); psOld.setInt(7, b.getOwnerId());
                    psOld.setBoolean(8, b.isAvailable()); psOld.setString(9, tags); psOld.setInt(10, b.getId());
                    psOld.executeUpdate();
                }
            }
        }
    }

    private static void bind(PreparedStatement ps, Book b, String tags) throws SQLException {
        ps.setString(1, b.getTitle());
        ps.setString(2, b.getAuthor());
        ps.setString(3, b.getCourse());
        ps.setString(4, b.getSubject());
        ps.setInt(5, b.getSemester());
        ps.setDouble(6, b.getPrice());
        ps.setDouble(7, b.getOriginalPrice());
        ps.setString(8, b.getEdition());
        ps.setString(9, b.getIsbn());
        ps.setString(10, b.getConditionNotes());
        ps.setString(11, b.getHighlightLevel());
        ps.setString(12, b.getCondition().name());
        ps.setString(13, b.getType().name());
        ps.setInt(14, b.getOwnerId());
        ps.setBoolean(15, b.isAvailable());
        ps.setString(16, tags);
    }

    @Override public boolean delete(Integer id) {
        try (Connection c = db.get(); PreparedStatement ps = c.prepareStatement("DELETE FROM books WHERE id=?")) {
            ps.setInt(1, id); return ps.executeUpdate() > 0;
        } catch (SQLException e) { throw new RuntimeException(e); }
    }
}
