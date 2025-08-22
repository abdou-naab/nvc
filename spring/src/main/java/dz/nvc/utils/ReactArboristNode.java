package dz.nvc.utils;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ReactArboristNode {
    private String id;
    private String name;
    private Long fileSize;
    private String mimeType;
    private String lockedBy;
    private Timestamp lockedAt;
    private Boolean isDirectory;
    private ReactArboristNode[] children;
}
