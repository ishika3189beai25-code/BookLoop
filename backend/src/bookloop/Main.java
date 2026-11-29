package bookloop;

import bookloop.model.*;
import bookloop.repo.*;
import bookloop.service.*;
import bookloop.web.ApiServer;
import java.nio.file.*;
import java.util.*;

/**
 * BookLoop entry point.
 *   java -cp out bookloop.Main                       -> in-memory demo mode (no DB needed)
 *   java -cp out:lib/driver.jar bookloop.Main --jdbc <url> <user> <pass>   -> MySQL/PostgreSQL via JDBC
 *   optional: --port 8080 --web frontend
 */
public class Main {
    public static void main(String[] args) throws Exception {
        int port = 8080;
        Path web = Files.isDirectory(Path.of("frontend")) ? Path.of("frontend") : Path.of("../frontend");
        String[] jdbc = null;

        for (int i = 0; i < args.length; i++) switch (args[i]) {
            case "--port" -> port = Integer.parseInt(args[++i]);
            case "--web" -> web = Path.of(args[++i]);
            case "--jdbc" -> { jdbc = new String[]{args[++i], args[++i], args[++i]}; }
            default -> System.err.println("Ignoring argument " + args[i]);
        }

        // Students repository
        Repository<Student, Integer> students = new InMemoryRepository<>();
        Seed.students(students);

        BookRepository books;
        ExchangeRepository exchanges;
        if (jdbc == null) {
            books = new InMemoryBookRepository();
            exchanges = new InMemoryExchangeRepository(books);
            System.out.println("Mode: IN-MEMORY rich demo data");
        } else {
            DbConnection db = new DbConnection(jdbc[0], jdbc[1], jdbc[2]);
            books = new JdbcBookRepository(db);
            exchanges = new JdbcExchangeRepository(db);
            System.out.println("Mode: JDBC -> " + jdbc[0]);
        }

        NotificationService notifier = new NotificationService(Path.of("data", "audit.log"));
        ExchangeService service = new ExchangeService(books, exchanges, students, notifier);

        if (jdbc == null) {
            Seed.catalog(books, exchanges, service);
        }

        Runtime.getRuntime().addShutdownHook(new Thread(notifier::close));
        new ApiServer(port, web, service).start();
        System.out.println("=================================================");
        System.out.println(" BookLoop Academic Marketplace is live!");
        System.out.println(" URL: http://localhost:" + port);
        System.out.println(" Features: Buy/Sell/Exchange, Semester & Author filters,");
        System.out.println("           P2P Chat, Meetup Planner, Wishlist & Ratings");
        System.out.println("=================================================");
    }
}
