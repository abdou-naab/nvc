package dz.nvc.configurations;

import org.springframework.context.annotation.Configuration;

@Configuration
public class FileContentConfig {
    public static final long DIRECT_LOAD_THRESHOLD = 1_000_000L;
    public static final long CHUNK_LOAD_THRESHOLD = 10_000_000L;
    public static final int CHUNK_SIZE = 1_500_000;
}