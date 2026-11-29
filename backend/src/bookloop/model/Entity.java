package bookloop.model;
/** Generic contract for anything stored in a Repository. */
public interface Entity<ID> { ID getId(); void setId(ID id); }
