package bookloop.model;
import bookloop.util.Validator;
/** Abstract base class (inheritance): Student extends Person. */
public abstract class Person {
    private String name, email;
    protected Person(String name, String email) { setName(name); setEmail(email); }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public void setName(String n) { this.name = Validator.titleCase(Validator.text(n, 2, 50, "Name")); }
    public void setEmail(String e) { this.email = Validator.email(e); }
    public abstract String role();
}
