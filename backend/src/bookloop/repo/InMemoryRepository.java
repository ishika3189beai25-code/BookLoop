package bookloop.repo;
import bookloop.model.Entity;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
/** Generic in-memory store backed by ConcurrentHashMap (fast ID lookup). */
public class InMemoryRepository<T extends Entity<Integer>> implements Repository<T, Integer> {
    protected final Map<Integer, T> data = new ConcurrentHashMap<>();
    private final AtomicInteger seq = new AtomicInteger();
    @Override public List<T> findAll() { return new ArrayList<>(data.values()); }
    @Override public Optional<T> findById(Integer id) { return Optional.ofNullable(data.get(id)); }
    @Override public T save(T e) {
        if (e.getId() == null || e.getId() == 0) e.setId(seq.incrementAndGet());
        data.put(e.getId(), e); return e;
    }
    @Override public boolean delete(Integer id) { return data.remove(id) != null; }
}
