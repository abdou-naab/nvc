package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;

import java.sql.Timestamp;

import dz.nvc.enums.PrChangeAction;
import dz.nvc.models.NvcPrChanges;

@Data
@Builder
public class PrChangeMoreDTO {

    private Long id;
    private Long pullRequestId;
    private PrChangeAction changeType;
    private FileDTO file;
    private DirDTO directory;
    private String newName;
    private FileVersionDTO newFileVersion;
    private Timestamp createdAt;

    public static PrChangeMoreDTO fromPrChange(NvcPrChanges prChange) {
        return PrChangeMoreDTO.builder()
                .id(prChange.getId())
                .pullRequestId(prChange.getPullRequest().getId())
                .changeType(prChange.getChangeType())
                .file(FileDTO.fromNvcFile(prChange.getFile()))
                .directory(DirDTO.fromNvcDirectory(prChange.getDirectory()))
                .newName(prChange.getNewName())
                .newFileVersion(FileVersionDTO.fromFileVersion((prChange.getNewFileVersion())))
                .createdAt(prChange.getCreatedAt())
                .build();
    }
}
