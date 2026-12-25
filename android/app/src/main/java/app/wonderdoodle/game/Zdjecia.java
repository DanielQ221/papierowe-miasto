package app.wonderdoodle.game;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Daje aparatowi jeden plik na zdjęcie rysunku. Plik leży w pamięci podręcznej gry i nikt inny go nie widzi. */
public class Zdjecia extends ContentProvider {
    static final Uri ADRES = Uri.parse("content://app.wonderdoodle.game.zdjecia/rysunek.jpg");

    static File plik(Context c) { return new File(c.getCacheDir(), "rysunek.jpg"); }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return "image/jpeg"; }

    @Override public ParcelFileDescriptor openFile(Uri u, String tryb) throws FileNotFoundException {
        if (!ADRES.equals(u)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(plik(getContext()), ParcelFileDescriptor.parseMode(tryb));
    }

    @Override public Cursor query(Uri u, String[] pola, String w, String[] a, String s) {
        MatrixCursor c = new MatrixCursor(new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE });
        c.addRow(new Object[] { "rysunek.jpg", plik(getContext()).length() });
        return c;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String w, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String w, String[] a) { return 0; }
}
