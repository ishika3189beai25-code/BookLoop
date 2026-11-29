package bookloop.exception;
/** Custom domain error (unchecked so it can propagate through lambdas/streams). */
public class DuplicateBookException extends RuntimeException {
    public DuplicateBookException(String message) { super(message); }
}
