package bookloop.web;

import bookloop.exception.*;
import bookloop.model.*;
import bookloop.service.ExchangeService;
import bookloop.util.Json;
import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.Executors;

/**
 * Lightweight REST API + static file server built on the JDK's com.sun.net.httpserver.
 * Extended with full authentication, P2P chat, semester search, meetup scheduling,
 * and peer reviews.
 */
public class ApiServer {
    private final ExchangeService svc;
    private final Path webRoot;
    private final HttpServer server;

    public ApiServer(int port, Path webRoot, ExchangeService svc) throws IOException {
        this.svc = svc;
        this.webRoot = webRoot.toAbsolutePath().normalize();
        server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api/", this::api);
        server.createContext("/", this::staticFile);
        server.setExecutor(Executors.newFixedThreadPool(10)); // Thread-pool for concurrent requests
    }

    public void start() { server.start(); }

    private void api(HttpExchange ex) throws IOException {
        // Enable CORS for testing flexibility
        ex.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        ex.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
        ex.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if (ex.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
            ex.sendResponseHeaders(204, -1);
            ex.close();
            return;
        }

        try {
            String method = ex.getRequestMethod();
            String pathStr = ex.getRequestURI().getPath().substring(5); // strip "/api/"
            String[] p = pathStr.split("/");
            Map<String, String> q = query(ex.getRequestURI().getRawQuery());
            String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            String r0 = p.length > 0 ? p[0] : "";

            // ---------- AUTH ----------
            if (method.equals("POST") && r0.equals("auth") && p.length > 1 && p[1].equals("login")) {
                Map<String, Object> m = Json.parseObject(body);
                Student s = svc.login((String) m.get("email"), (String) m.get("password"));
                send(ex, 200, s.toMap());
                return;
            } else if (method.equals("POST") && r0.equals("auth") && p.length > 1 && p[1].equals("register")) {
                Student s = svc.register(Json.parseObject(body));
                send(ex, 201, s.toMap());
                return;
            } else if (method.equals("GET") && r0.equals("auth") && p.length > 1 && p[1].equals("me")) {
                int id = ExchangeService.intOf(q.getOrDefault("student", "1"), "student");
                send(ex, 200, svc.getStudent(id).toMap());
                return;
            }

            // ---------- BOOKS ----------
            if (method.equals("GET") && r0.equals("books") && p.length == 1) {
                send(ex, 200, svc.listBooks(q));
                return;
            } else if (method.equals("GET") && r0.equals("books") && p.length == 2) {
                send(ex, 200, svc.getBook(Integer.parseInt(p[1])));
                return;
            } else if (method.equals("POST") && r0.equals("books") && p.length == 1) {
                send(ex, 201, svc.addBook(Json.parseObject(body)));
                return;
            }

            // ---------- STUDENTS ----------
            if (method.equals("GET") && r0.equals("students")) {
                send(ex, 200, svc.listStudents());
                return;
            }

            // ---------- EXCHANGES ----------
            if (method.equals("GET") && r0.equals("exchanges")) {
                int sid = ExchangeService.intOf(q.getOrDefault("student", "1"), "student");
                send(ex, 200, svc.exchangesFor(sid));
                return;
            } else if (method.equals("POST") && r0.equals("exchanges") && p.length == 1) {
                Map<String, Object> m = Json.parseObject(body);
                int bId = ExchangeService.intOf(m.get("bookId"), "bookId");
                int sId = ExchangeService.intOf(m.get("studentId"), "studentId");
                String msg = (String) m.get("message");
                int offId = m.containsKey("offeredBookId") ? ExchangeService.intOf(m.get("offeredBookId"), "offeredBookId") : 0;
                double pr = m.containsKey("agreedPrice") ? Double.parseDouble(String.valueOf(m.get("agreedPrice"))) : 0.0;
                String dt = (String) m.getOrDefault("dealType", "EXCHANGE");

                ExchangeRequest r = svc.requestExchange(bId, sId, msg, offId, pr, dt);
                send(ex, 201, svc.view(r));
                return;
            } else if (method.equals("POST") && r0.equals("exchanges") && p.length == 3) {
                int id = Integer.parseInt(p[1]);
                Map<String, Object> m = Json.parseObject(body);
                int actor = ExchangeService.intOf(m.getOrDefault("studentId", "1"), "studentId");
                String action = p[2];

                ExchangeRequest r = switch (action) {
                    case "approve" -> svc.approve(id, actor);
                    case "decline" -> svc.decline(id, actor);
                    case "complete" -> svc.complete(id, actor);
                    case "meetup" -> svc.scheduleMeetup(id, actor, (String) m.get("location"), (String) m.get("scheduledTime"), (String) m.get("notes"));
                    default -> throw new NoSuchElementException("Unknown action " + action);
                };
                send(ex, 200, svc.view(r));
                return;
            } else if (method.equals("POST") && r0.equals("exchanges") && p.length == 4 && p[2].equals("verify-pin")) {
                int id = Integer.parseInt(p[1]);
                Map<String, Object> m = Json.parseObject(body);
                int actor = ExchangeService.intOf(m.getOrDefault("studentId", "1"), "studentId");
                String pin = (String) m.get("pin");
                boolean ok = svc.verifyPin(id, actor, pin);
                send(ex, 200, Map.of("verified", ok));
                return;
            }

            // ---------- CHAT MESSAGES ----------
            if (method.equals("GET") && r0.equals("messages")) {
                if (q.containsKey("studentA") && q.containsKey("studentB")) {
                    int a = ExchangeService.intOf(q.get("studentA"), "studentA");
                    int b = ExchangeService.intOf(q.get("studentB"), "studentB");
                    int bookId = q.containsKey("bookId") ? ExchangeService.intOf(q.get("bookId"), "bookId") : 0;
                    send(ex, 200, svc.getMessages(a, b, bookId));
                } else {
                    int s = ExchangeService.intOf(q.getOrDefault("student", "1"), "student");
                    send(ex, 200, svc.getMessagesForStudent(s));
                }
                return;
            } else if (method.equals("POST") && r0.equals("messages")) {
                Map<String, Object> m = Json.parseObject(body);
                int from = ExchangeService.intOf(m.get("fromStudentId"), "fromStudentId");
                int to = ExchangeService.intOf(m.get("toStudentId"), "toStudentId");
                int bId = m.containsKey("bookId") ? ExchangeService.intOf(m.get("bookId"), "bookId") : 0;
                int exId = m.containsKey("exchangeId") ? ExchangeService.intOf(m.get("exchangeId"), "exchangeId") : 0;
                String text = (String) m.get("text");
                boolean isOffer = Boolean.TRUE.equals(m.get("isOffer"));
                double offPrice = m.containsKey("offerPrice") ? Double.parseDouble(String.valueOf(m.get("offerPrice"))) : 0.0;

                ChatMessage cm = svc.sendMessage(from, to, bId, exId, text, isOffer, offPrice);
                send(ex, 201, cm);
                return;
            }

            // ---------- WISHLIST ----------
            if (method.equals("GET") && r0.equals("wishlist")) {
                int sId = ExchangeService.intOf(q.getOrDefault("student", "1"), "student");
                send(ex, 200, svc.getWishlistBooks(sId));
                return;
            } else if (method.equals("POST") && r0.equals("wishlist") && p.length > 1 && p[1].equals("toggle")) {
                Map<String, Object> m = Json.parseObject(body);
                int sId = ExchangeService.intOf(m.get("studentId"), "studentId");
                int bId = ExchangeService.intOf(m.get("bookId"), "bookId");
                boolean added = svc.toggleWishlist(sId, bId);
                send(ex, 200, Map.of("wishlisted", added));
                return;
            }

            // ---------- REVIEWS ----------
            if (method.equals("GET") && r0.equals("reviews")) {
                int sId = ExchangeService.intOf(q.getOrDefault("student", "1"), "student");
                send(ex, 200, svc.getReviewsForStudent(sId));
                return;
            } else if (method.equals("POST") && r0.equals("reviews")) {
                Map<String, Object> m = Json.parseObject(body);
                int from = ExchangeService.intOf(m.get("fromStudentId"), "fromStudentId");
                int to = ExchangeService.intOf(m.get("toStudentId"), "toStudentId");
                int bId = m.containsKey("bookId") ? ExchangeService.intOf(m.get("bookId"), "bookId") : 0;
                int exId = m.containsKey("exchangeId") ? ExchangeService.intOf(m.get("exchangeId"), "exchangeId") : 0;
                int rating = ExchangeService.intOf(m.getOrDefault("rating", 5), "rating");
                String comment = (String) m.get("comment");
                String tag = (String) m.get("tag");

                Review rev = svc.addReview(from, to, bId, exId, rating, comment, tag);
                send(ex, 201, rev);
                return;
            }

            // ---------- PRICE CALCULATOR ----------
            if (method.equals("GET") && r0.equals("calculator") && p.length > 1 && p[1].equals("price")) {
                double mrp = Double.parseDouble(q.getOrDefault("mrp", "500"));
                BookCondition cond = BookCondition.parse(q.getOrDefault("condition", "GOOD"));
                int sems = Integer.parseInt(q.getOrDefault("semesters", "1"));
                String hl = q.getOrDefault("highlightLevel", "NONE");
                send(ex, 200, svc.calculateFairPrice(mrp, cond, sems, hl));
                return;
            }

            // ---------- ANALYTICS & STATS ----------
            if (method.equals("GET") && r0.equals("analytics")) {
                send(ex, 200, svc.analytics());
                return;
            }
            if (method.equals("GET") && r0.equals("stats")) {
                send(ex, 200, svc.stats());
                return;
            }
            if (method.equals("GET") && r0.equals("notifications")) {
                send(ex, 200, svc.notifier().recent());
                return;
            }

            // ---------- CSV EXPORT & IMPORT ----------
            if (method.equals("GET") && r0.equals("export")) {
                String csv = svc.notifier().exportAsync(svc.listBooks(Map.of("sort", "title"))).get();
                byte[] b = csv.getBytes(StandardCharsets.UTF_8);
                ex.getResponseHeaders().set("Content-Type", "text/csv; charset=utf-8");
                ex.getResponseHeaders().set("Content-Disposition", "attachment; filename=bookloop-catalog.csv");
                ex.sendResponseHeaders(200, b.length);
                try (OutputStream o = ex.getResponseBody()) { o.write(b); }
                return;
            }
            if (method.equals("POST") && r0.equals("import")) {
                send(ex, 200, svc.importCsv(body, ExchangeService.intOf(q.get("student"), "student")));
                return;
            }

            send(ex, 404, Map.of("error", "No such endpoint: " + pathStr));
        } catch (BookUnavailableException | DuplicateBookException e) {
            send(ex, 409, Map.of("error", e.getMessage()));
        } catch (InvalidExchangeException | IllegalArgumentException e) {
            send(ex, 400, Map.of("error", e.getMessage()));
        } catch (NoSuchElementException e) {
            send(ex, 404, Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            send(ex, 500, Map.of("error", "Server error: " + e.getMessage()));
        }
    }

    private void send(HttpExchange ex, int code, Object payload) throws IOException {
        byte[] b = Json.write(payload).getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(code, b.length);
        try (OutputStream o = ex.getResponseBody()) { o.write(b); }
    }

    private static Map<String, String> query(String raw) {
        Map<String, String> m = new HashMap<>();
        if (raw == null) return m;
        for (String kv : raw.split("&")) {
            int i = kv.indexOf('=');
            if (i > 0) {
                m.put(URLDecoder.decode(kv.substring(0, i), StandardCharsets.UTF_8),
                      URLDecoder.decode(kv.substring(i + 1), StandardCharsets.UTF_8));
            }
        }
        return m;
    }

    private void staticFile(HttpExchange ex) throws IOException {
        String path = ex.getRequestURI().getPath();
        if (path.equals("/")) path = "/index.html";
        Path f = webRoot.resolve(path.substring(1)).normalize();
        if (!f.startsWith(webRoot) || !Files.isRegularFile(f)) {
            byte[] nf = "Not found".getBytes();
            ex.sendResponseHeaders(404, nf.length);
            ex.getResponseBody().write(nf);
            ex.close();
            return;
        }
        String n = f.getFileName().toString();
        String type = n.endsWith(".html") ? "text/html" :
                      n.endsWith(".css") ? "text/css" :
                      n.endsWith(".js") ? "text/javascript" :
                      n.endsWith(".svg") ? "image/svg+xml" :
                      n.endsWith(".json") ? "application/json" :
                      n.endsWith(".png") ? "image/png" :
                      "application/octet-stream";
        byte[] b = Files.readAllBytes(f);
        ex.getResponseHeaders().set("Content-Type", type + "; charset=utf-8");
        ex.sendResponseHeaders(200, b.length);
        try (OutputStream o = ex.getResponseBody()) { o.write(b); }
    }
}
