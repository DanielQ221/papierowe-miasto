package app.wonderdoodle.game;

import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Własna muzyka gracza do radia w autach: folder wskazany w telefonie, pojedyncze pliki i folder gry. Bez uprawnień do całej pamięci. */
final class Muzyka {
    private static final int NAJWIECEJ = 400;
    private final Context c;
    private final SharedPreferences pam;
    private volatile List<Uri> utwory = new ArrayList<>();

    Muzyka(Context c) { this.c = c; pam = c.getSharedPreferences("muzyka", Context.MODE_PRIVATE); }

    /** Folder gry: Android/data/(gra)/files/Music. Widać go z komputera po podłączeniu kabla. */
    private File folder() {
        File f = c.getExternalFilesDir(Environment.DIRECTORY_MUSIC); if (f == null) return null;
        File t = new File(f, "TU WGRAJ MUZYKE.txt");
        if (!t.exists()) try (OutputStream o = new FileOutputStream(t)) { o.write("Wgraj tutaj swoje utwory (MP3, M4A, OGG, WAV, FLAC).\nW grze wsiądź do auta i wybierz stację Moja muzyka.\n".getBytes(StandardCharsets.UTF_8)); } catch (IOException ignored) { }
        return f;
    }

    void wybrane(Intent d, boolean drzewo) {
        if (drzewo) { Uri u = d.getData(); if (u == null) return; zatrzymaj(u); pam.edit().putString("folder", u.toString()).apply(); return; }
        Set<String> z = new HashSet<>(pam.getStringSet("pliki", new HashSet<>())); ClipData k = d.getClipData();
        if (k != null) for (int i = 0; i < k.getItemCount(); i++) { Uri u = k.getItemAt(i).getUri(); if (u != null) { zatrzymaj(u); z.add(u.toString()); } } else if (d.getData() != null) { zatrzymaj(d.getData()); z.add(d.getData().toString()); }
        pam.edit().putStringSet("pliki", z).apply();
    }
    private void zatrzymaj(Uri u) { try { c.getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (SecurityException ignored) { } }

    /** Spis utworów jako JSON: n to nazwa, u to adres, pod którym gra je dostanie. */
    synchronized String lista() {
        List<Uri> L = new ArrayList<>(); JSONArray w = new JSONArray(); File f = folder(); File[] p = f == null ? null : f.listFiles();
        if (p != null) { java.util.Arrays.sort(p); for (File q : p) if (q.isFile() && muzyczny(q.getName(), null)) dodaj(L, w, Uri.fromFile(q), q.getName()); }
        String d = pam.getString("folder", null);
        if (d != null) try { Uri t = Uri.parse(d); przejrzyj(t, DocumentsContract.getTreeDocumentId(t), 0, L, w); } catch (RuntimeException ignored) { }
        for (String s : pam.getStringSet("pliki", new HashSet<>())) { Uri u = Uri.parse(s); String n = nazwa(u); if (n != null) dodaj(L, w, u, n); }
        utwory = L; return w.toString();
    }
    private void przejrzyj(Uri t, String id, int g, List<Uri> L, JSONArray w) {
        if (g > 3 || L.size() >= NAJWIECEJ) return; Uri dz = DocumentsContract.buildChildDocumentsUriUsingTree(t, id); List<String> pod = new ArrayList<>();
        try (Cursor q = c.getContentResolver().query(dz, new String[] { DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_MIME_TYPE }, null, null, null)) {
            while (q != null && q.moveToNext()) { String m = q.getString(2); if (DocumentsContract.Document.MIME_TYPE_DIR.equals(m)) pod.add(q.getString(0)); else if (muzyczny(q.getString(1), m)) dodaj(L, w, DocumentsContract.buildDocumentUriUsingTree(t, q.getString(0)), q.getString(1)); }
        }
        for (String s : pod) przejrzyj(t, s, g + 1, L, w);
    }
    private void dodaj(List<Uri> L, JSONArray w, Uri u, String n) { if (L.size() >= NAJWIECEJ || L.contains(u)) return; try { w.put(new JSONObject().put("n", n == null ? "Utwór" : n).put("u", "moja-muzyka/" + L.size() + "?" + Integer.toHexString(u.toString().hashCode()))); L.add(u); } catch (JSONException ignored) { } }
    private String nazwa(Uri u) { try (Cursor q = c.getContentResolver().query(u, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) { return q != null && q.moveToFirst() ? q.getString(0) : null; } catch (RuntimeException e) { return null; } }
    private static boolean muzyczny(String n, String m) { return m != null && m.startsWith("audio/") && !m.contains("mpegurl") || n != null && n.toLowerCase(java.util.Locale.ROOT).matches(".*\\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)"); }

    InputStream otworz(String nr) throws IOException {
        List<Uri> L = utwory; int i = Integer.parseInt(nr); if (i < 0 || i >= L.size()) throw new IOException("brak"); Uri u = L.get(i);
        InputStream s = "file".equals(u.getScheme()) ? new FileInputStream(u.getPath()) : c.getContentResolver().openInputStream(u); if (s == null) throw new IOException("brak"); return s;
    }
}
