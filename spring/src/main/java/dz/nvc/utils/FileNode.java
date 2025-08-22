package dz.nvc.utils;

import lombok.Data;

import java.sql.Timestamp;

import dz.nvc.models.NvcFile;
import dz.nvc.models.NvcFileLock;

@Data
public class FileNode {
    private Long id;
    private String name;
    private Long fileSize;
    private String mimeType;
    private String lockedBy;
    private Timestamp lockedAt;

    public FileNode(NvcFile file, NvcFileLock fileLock) {
        this.id = file.getId();
        this.name = file.getName();
        this.fileSize = file.getFileSize();
        this.mimeType = file.getMimeType();
        this.lockedBy = (fileLock != null) ? fileLock.getLocker().getMatricule() : null;
        this.lockedAt = (fileLock != null) ? fileLock.getCreatedAt() : null;
    }
}
