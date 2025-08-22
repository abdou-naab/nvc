package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;

import java.sql.Timestamp;

import dz.nvc.models.NvcFileVersion;

@Data
@Builder
public class FileVersionDTO {
    private Long id;
    private Long fileId;
    private Integer versionNumber;
    private String hash;
    private Boolean isDelta;
    private Long fileSize;
    private Timestamp createdAt;
    private LightUserDTO creator;
    private Boolean isDeleted;

    public static FileVersionDTO fromFileVersion(NvcFileVersion fileVersion) {
        if (fileVersion == null)
            return null;
        return FileVersionDTO.builder()
                .id(fileVersion.getId())
                .fileId(fileVersion.getFile().getId())
                .versionNumber(fileVersion.getVersionNumber())
                .hash(fileVersion.getHash())
                .isDelta(fileVersion.getIsDelta())
                .fileSize(fileVersion.getFileSize())
                .createdAt(fileVersion.getCreatedAt())
                .creator(LightUserDTO.convertToLightUserDTO(fileVersion.getCreator()))
                .isDeleted(fileVersion.getIsDeleted())
                .build();
    }
}