package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;

import java.sql.Timestamp;

import dz.nvc.enums.PrStatus;
import dz.nvc.models.NvcPullRequest;

@Builder
@Data
public class OnlyPrsForPrTableDTO {

    private Long id;
    private IdDTO project;
    private Integer changesMade;
    private String title;
    private String description;
    private LightUserDTO creator;
    private PrStatus status;
    private Timestamp createdAt;
    private Timestamp updatedAt;

    public static OnlyPrsForPrTableDTO fromPr(NvcPullRequest pr) {
        return OnlyPrsForPrTableDTO.builder()
                .id(pr.getId())
                .project(new IdDTO(pr.getProject().getId()))
                .changesMade(pr.getPrChanges().size())
                .title(pr.getTitle())
                .description(pr.getDescription())
                .creator(LightUserDTO.convertToLightUserDTO(pr.getCreator()))
                .status(pr.getStatus())
                .createdAt(pr.getCreatedAt())
                .updatedAt(pr.getUpdatedAt())
                .build();
    }
}
