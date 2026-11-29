package bookloop.repo;
import bookloop.model.*;
import java.sql.*;
import java.util.*;
public class JdbcExchangeRepository implements ExchangeRepository {
    private final DbConnection db;
    public JdbcExchangeRepository(DbConnection db) { this.db = db; }
    private static ExchangeRequest map(ResultSet rs) throws SQLException {
        ExchangeRequest r = new ExchangeRequest(rs.getInt("book_id"), rs.getInt("requester_id"), rs.getInt("owner_id"),
                rs.getString("message"), rs.getTimestamp("created_at").toLocalDateTime(), RequestStatus.valueOf(rs.getString("status")));
        r.setId(rs.getInt("id")); return r;
    }
    @Override public List<ExchangeRequest> findAll() {
        List<ExchangeRequest> out = new ArrayList<>();
        try (Connection c = db.get(); PreparedStatement ps = c.prepareStatement("SELECT * FROM exchanges ORDER BY id"); ResultSet rs = ps.executeQuery()) {
            while (rs.next()) out.add(map(rs));
        } catch (SQLException e) { throw new RuntimeException(e); }
        return out;
    }
    @Override public Optional<ExchangeRequest> findById(Integer id) {
        try (Connection c = db.get(); PreparedStatement ps = c.prepareStatement("SELECT * FROM exchanges WHERE id=?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) { return rs.next() ? Optional.of(map(rs)) : Optional.empty(); }
        } catch (SQLException e) { throw new RuntimeException(e); }
    }
    @Override public ExchangeRequest save(ExchangeRequest r) {
        try (Connection c = db.get()) { c.setAutoCommit(false);
            try { upsert(c, r); c.commit(); } catch (SQLException e) { c.rollback(); throw e; }
        } catch (SQLException e) { throw new RuntimeException(e); }
        return r;
    }
    /** Book + request updated in ONE transaction: commit on success, rollback on any failure. */
    @Override public void saveAtomically(ExchangeRequest r, Book b) {
        try (Connection c = db.get()) {
            c.setAutoCommit(false);
            try { JdbcBookRepository.upsert(c, b); upsert(c, r); c.commit(); }
            catch (SQLException e) { c.rollback(); throw e; }
        } catch (SQLException e) { throw new RuntimeException("Transaction rolled back: " + e.getMessage(), e); }
    }
    private static void upsert(Connection c, ExchangeRequest r) throws SQLException {
        if (r.getId() == null || r.getId() == 0) {
            try (PreparedStatement ps = c.prepareStatement(
                    "INSERT INTO exchanges(book_id,requester_id,owner_id,message,status,created_at) VALUES(?,?,?,?,?,?)", Statement.RETURN_GENERATED_KEYS)) {
                ps.setInt(1, r.getBookId()); ps.setInt(2, r.getRequesterId()); ps.setInt(3, r.getOwnerId());
                ps.setString(4, r.getMessage()); ps.setString(5, r.getStatus().name()); ps.setTimestamp(6, Timestamp.valueOf(r.getCreatedAt()));
                ps.executeUpdate();
                try (ResultSet k = ps.getGeneratedKeys()) { if (k.next()) r.setId(k.getInt(1)); }
            }
        } else {
            try (PreparedStatement ps = c.prepareStatement("UPDATE exchanges SET status=? WHERE id=?")) {
                ps.setString(1, r.getStatus().name()); ps.setInt(2, r.getId()); ps.executeUpdate();
            }
        }
    }
    @Override public boolean delete(Integer id) {
        try (Connection c = db.get(); PreparedStatement ps = c.prepareStatement("DELETE FROM exchanges WHERE id=?")) {
            ps.setInt(1, id); return ps.executeUpdate() > 0;
        } catch (SQLException e) { throw new RuntimeException(e); }
    }
}
