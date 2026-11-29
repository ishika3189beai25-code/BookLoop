package bookloop.exception;
/** Custom domain error (unchecked so it can propagate through lambdas/streams). */
public class BookUnavailableException extends RuntimeException {
    public BookUnavailableException(String message) { super(message); }
}
