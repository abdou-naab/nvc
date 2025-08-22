package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;

import java.sql.Timestamp;

@Data
@Builder
public class PrChangeDTO {

    private Long id;
    private Long pullRequestId;
    private String changeType;
    private Timestamp createdAt;
    private String newName;
    @Builder.Default
    private Long fileId = null;
    @Builder.Default
    private Long directoryId = null;
    @Builder.Default
    private Long newFileVersionId = null;

}
