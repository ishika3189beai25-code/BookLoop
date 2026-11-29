package bookloop.util;
import bookloop.model.Book;
import java.io.*;
import java.util.*;
/** CSV import/export using BufferedWriter / BufferedReader. */
public final class CsvUtil {
    private CsvUtil() {}
    public static final String HEADER = "title,author,course,subject,condition,type,tags";
    public static String export(Collection<Book> books) {
        StringWriter sw = new StringWriter();
        try (BufferedWriter bw = new BufferedWriter(sw)) {
            bw.write(HEADER); bw.newLine();
            for (Book b : books) {
                bw.write(String.join(",", q(b.getTitle()), q(b.getAuthor()), q(b.getCourse()), q(b.getSubject()),
                        q(b.getCondition().name()), q(b.getType().name()), q(String.join(";", b.getTags()))));
                bw.newLine();
            }
        } catch (IOException e) { throw new UncheckedIOException(e); }
        return sw.toString();
    }
    public static List<String[]> parse(String csv) {
        List<String[]> rows = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new StringReader(csv))) {
            String line; boolean header = true;
            while ((line = br.readLine()) != null) {
                if (line.isBlank()) continue;
                if (header) { header = false; if (line.toLowerCase().startsWith("title")) continue; }
                rows.add(split(line));
            }
        } catch (IOException e) { throw new UncheckedIOException(e); }
        return rows;
    }
    private static String q(String s) { return "\"" + s.replace("\"", "\"\"") + "\""; }
    private static String[] split(String line) {
        List<String> out = new ArrayList<>(); StringBuilder cur = new StringBuilder(); boolean inQ = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (inQ) { if (c == '"') { if (i + 1 < line.length() && line.charAt(i + 1) == '"') { cur.append('"'); i++; } else inQ = false; } else cur.append(c); }
            else if (c == '"') inQ = true;
            else if (c == ',') { out.add(cur.toString()); cur.setLength(0); }
            else cur.append(c);
        }
        out.add(cur.toString());
        return out.toArray(new String[0]);
    }
}
