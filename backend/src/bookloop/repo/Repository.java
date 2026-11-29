package bookloop.repo;
import java.util.*;
import java.util.stream.Stream;
/** Generic repository abstraction: Repository<T, ID>. */
public interface Repository<T, ID> {
    List<T> findAll();
    Optional<T> findById(ID id);
    T save(T entity);
    boolean delete(ID id);
    default Stream<T> stream() { return findAll().stream(); }
}
