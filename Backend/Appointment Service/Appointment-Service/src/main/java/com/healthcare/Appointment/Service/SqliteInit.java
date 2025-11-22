package com.healthcare.Appointment.Service;

/**
 * This class is loaded early to set SQLite system properties before the JDBC driver initializes
 */
public class SqliteInit {

    static {
        // Disable SQLite native library cleanup to avoid Windows permission issues
        System.setProperty("org.sqlite.SQLiteJDBCLoader.cleanup", "false");
    }

    // This ensures the class is loaded
    public static void init() {
        // No-op
    }
}