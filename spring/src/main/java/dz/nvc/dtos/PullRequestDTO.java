package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;
import java.sql.Timestamp;
import java.util.List;

import dz.nvc.enums.PrStatus;

@Data
@Builder
public class PullRequestDTO {
    private Long id;
    private List<PrChangeDTO> prChanges;
    private IdDTO project;
    private String title;
    private String description;
    private LightUserDTO creator;
    private PrStatus status;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}
