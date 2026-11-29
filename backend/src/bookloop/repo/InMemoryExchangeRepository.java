package bookloop.repo;
import bookloop.model.*;
public class InMemoryExchangeRepository extends InMemoryRepository<ExchangeRequest> implements ExchangeRepository {
    private final BookRepository books;
    public InMemoryExchangeRepository(BookRepository books) { this.books = books; }
    @Override public synchronized void saveAtomically(ExchangeRequest r, Book b) { books.save(b); save(r); }
}
