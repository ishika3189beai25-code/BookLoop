package bookloop.repo;
import bookloop.model.*;
public interface ExchangeRepository extends Repository<ExchangeRequest, Integer> {
    /** Persist a request and its book together: all-or-nothing (JDBC: commit/rollback). */
    void saveAtomically(ExchangeRequest request, Book book);
}
