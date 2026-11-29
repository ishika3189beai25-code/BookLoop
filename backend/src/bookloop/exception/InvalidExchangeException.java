package bookloop.exception;
/** Custom domain error (unchecked so it can propagate through lambdas/streams). */
public class InvalidExchangeException extends RuntimeException {
    public InvalidExchangeException(String message) { super(message); }
}
