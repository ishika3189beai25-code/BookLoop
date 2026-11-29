package bookloop.repo;
import java.sql.*;
/** Plain JDBC connection factory (MySQL / PostgreSQL URL supplied at start-up). */
public class DbConnection {
    private final String url, user, pass;
    public DbConnection(String url, String user, String pass) { this.url = url; this.user = user; this.pass = pass; }
    public Connection get() throws SQLException { return DriverManager.getConnection(url, user, pass); }
}
