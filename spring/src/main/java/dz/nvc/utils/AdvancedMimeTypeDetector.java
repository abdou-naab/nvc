package dz.nvc.utils;

import java.util.HashMap;
import java.util.Map;

public class AdvancedMimeTypeDetector {

    private static final double TEXT_THRESHOLD = 0.70;
    private static final Map<String, String> MIME_MAP = new HashMap<>();

    static {
        MIME_MAP.put("c", "text/x-c");
        MIME_MAP.put("cpp", "text/x-c++");
        MIME_MAP.put("h", "text/x-c-header");
        MIME_MAP.put("hpp", "text/x-c++-header");
        MIME_MAP.put("cs", "text/x-csharp");
        MIME_MAP.put("java", "text/x-java-source");
        MIME_MAP.put("py", "text/x-python");
        MIME_MAP.put("rb", "text/x-ruby");
        MIME_MAP.put("php", "text/x-php");
        MIME_MAP.put("js", "text/javascript");
        MIME_MAP.put("jsx", "text/javascript");
        MIME_MAP.put("ts", "text/typescript");
        MIME_MAP.put("tsx", "text/typescript");
        MIME_MAP.put("swift", "text/x-swift");
        MIME_MAP.put("go", "text/x-go");
        MIME_MAP.put("rs", "text/x-rust");
        MIME_MAP.put("kt", "text/x-kotlin");
        MIME_MAP.put("m", "text/x-objective-c");
        MIME_MAP.put("pl", "text/x-perl");
        MIME_MAP.put("sh", "text/x-shellscript");
        MIME_MAP.put("bat", "text/x-msdos-batch");
        MIME_MAP.put("cmd", "text/x-msdos-batch");

        MIME_MAP.put("html", "text/html");
        MIME_MAP.put("htm", "text/html");
        MIME_MAP.put("css", "text/css");
        MIME_MAP.put("scss", "text/css");
        MIME_MAP.put("xml", "text/xml");
        MIME_MAP.put("json", "text/json");
        MIME_MAP.put("csv", "text/csv");
        MIME_MAP.put("yaml", "text/x-yaml");
        MIME_MAP.put("yml", "text/x-yaml");
        MIME_MAP.put("toml", "text/toml");
        MIME_MAP.put("ini", "text/plain");
        MIME_MAP.put("plist", "text/x-plist");
        MIME_MAP.put("properties", "text/x-java-properties");
        MIME_MAP.put("env", "text/plain");
        MIME_MAP.put("md", "text/markdown");
        MIME_MAP.put("rst", "text/x-rst");
        MIME_MAP.put("adoc", "text/asciidoc");

        MIME_MAP.put("conf", "text/plain");
        MIME_MAP.put("cfg", "text/plain");
        MIME_MAP.put("editorconfig", "text/plain");
        MIME_MAP.put("gitattributes", "text/plain");
        MIME_MAP.put("gitignore", "text/plain");
        MIME_MAP.put("htaccess", "text/plain");
        MIME_MAP.put("bashrc", "text/x-shellscript");
        MIME_MAP.put("zshrc", "text/x-shellscript");
        MIME_MAP.put("profile", "text/x-shellscript");
        MIME_MAP.put("npmrc", "text/plain");

        MIME_MAP.put("log", "text/plain");
        MIME_MAP.put("txt", "text/plain");
        MIME_MAP.put("readme", "text/plain");
        MIME_MAP.put("license", "text/plain");
        MIME_MAP.put("changelog", "text/plain");
        MIME_MAP.put("todo", "text/plain");
        MIME_MAP.put("man", "text/troff");

        MIME_MAP.put("ps1", "text/x-powershell");
        MIME_MAP.put("makefile", "text/x-makefile");
        MIME_MAP.put("gradle", "text/x-gradle");
        MIME_MAP.put("dockerfile", "text/x-dockerfile");
        MIME_MAP.put("build", "text/plain");
        MIME_MAP.put("m4", "text/x-m4");
        MIME_MAP.put("awk", "text/x-awk");
        MIME_MAP.put("sed", "text/x-sed");
        MIME_MAP.put("nix", "text/x-nix");
    }

    public static String detectMimeType(String fileName, byte[] fileData) {

        String extension = fileName.contains(".")
                ? fileName.substring(fileName.lastIndexOf(".") + 1)
                : "";

        if (MIME_MAP.containsKey(extension)) {
            return MIME_MAP.get(extension);
        }

        if (isTextFile(fileData)) {
            return "text/plain";
        } else {
            return "application/octet-stream";
        }
    }

    private static boolean isTextFile(byte[] bytes) {
        int readableChars = 0, totalChars = bytes.length;

        for (byte b : bytes) {
            if (isReadableChar(b)) {
                readableChars++;
            }
        }

        return ((double) readableChars / totalChars) >= TEXT_THRESHOLD;
    }

    private static boolean isReadableChar(byte b) {
        return (b >= 0x20 && b <= 0x7E)
                || (b == 0x09 || b == 0x0A || b == 0x0D)
                || (b >= (byte) 0xC2 && b <= (byte) 0xF4);
    }

}
