package bookloop.service;
import bookloop.model.Book;
import bookloop.util.CsvUtil;
import java.io.*;
import java.nio.file.*;
import java.time.LocalTime;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
/**
 * Producer-consumer worker: request handlers (producers) publish events to a BlockingQueue,
 * a background Runnable (consumer) logs them to memory + audit file (BufferedWriter).
 * The same ExecutorService also runs async CSV export jobs (Callable/Future).
 */
public class NotificationService implements AutoCloseable {
    private static final String POISON = "__STOP__";
    private final BlockingQueue<String> queue = new LinkedBlockingQueue<>();
    private final ExecutorService pool = Executors.newFixedThreadPool(3);
    private final Deque<String> recent = new ArrayDeque<>();
    private final AtomicLong processed = new AtomicLong();
    private final Path auditFile;
    public NotificationService(Path auditFile) {
        this.auditFile = auditFile;
        pool.submit(this::consume);
    }
    public void publish(String event) { queue.offer(event); }
    private void consume() {
        try {
            if (auditFile.getParent() != null) Files.createDirectories(auditFile.getParent());
            try (BufferedWriter w = Files.newBufferedWriter(auditFile, StandardOpenOption.CREATE, StandardOpenOption.APPEND)) {
                while (true) {
                    String e = queue.take();
                    if (POISON.equals(e)) break;
                    String line = LocalTime.now().withNano(0) + "  " + e;
                    synchronized (recent) { recent.addFirst(line); while (recent.size() > 12) recent.removeLast(); }
                    w.write(line); w.newLine(); w.flush();
                    processed.incrementAndGet();
                }
            }
        } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
        catch (IOException io) { System.err.println("Audit log error: " + io.getMessage()); }
    }
    public List<String> recent() { synchronized (recent) { return new ArrayList<>(recent); } }
    public long processed() { return processed.get(); }
    public Future<String> exportAsync(Collection<Book> books) { List<Book> copy = new ArrayList<>(books); return pool.submit(() -> CsvUtil.export(copy)); }
    @Override public void close() { queue.offer(POISON); pool.shutdown(); }
}
