package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;

import java.sql.Timestamp;

import dz.nvc.models.NvcFile;

@Data
@Builder
public class FileDTO {

    private Long id;
    private String name;
    private String hash;
    private Long fileSize;
    private DirDTO directory;
    private Timestamp createdAt;
    private Timestamp updatedAt;
    private FileVersionDTO lastVersion;
    private Boolean isPrFile;
    private Boolean isDeleted;

    public static FileDTO fromNvcFile(NvcFile file) {
        if (file == null)
            return null;
        var lastVersion = file.getLastVersion() == null ? null : FileVersionDTO.fromFileVersion(file.getLastVersion());
        return FileDTO.builder()
                .id(file.getId())
                .name(file.getName())
                .lastVersion(lastVersion)
                .hash(file.getHash())
                .fileSize(file.getFileSize())
                .directory(DirDTO.fromNvcDirectory(file.getDirectory()))
                .createdAt(file.getCreatedAt())
                .updatedAt(file.getUpdatedAt())
                .isPrFile((file.getIsPrFile()))
                .isDeleted(file.getIsDeleted())
                .build();
    }
}
