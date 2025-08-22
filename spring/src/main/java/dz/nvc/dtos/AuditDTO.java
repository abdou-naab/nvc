package dz.nvc.dtos;

import lombok.*;

import java.sql.Timestamp;

import dz.nvc.enums.TargetType;
import dz.nvc.models.NvcAuditLog;

@Data
@Builder
public class AuditDTO {
    private Long id;
    private LightUserDTO creator;
    private ProjectNameDTO project;
    private String action;
    private TargetType targetType;
    private Long targetId;
    private Timestamp createdAt;

    public AuditDTO toAuditDTO(NvcAuditLog al) {
        return AuditDTO.builder()
                .id(al.getId())
                .creator(LightUserDTO.convertToLightUserDTO(al.getCreator()))
                .project(ProjectNameDTO.convertToProjectName(al.getProject()))
                .action(al.getAction().name())
                .targetType(al.getTargetType())
                .targetId(al.getTargetId())
                .createdAt(al.getCreatedAt())
                .build();
    }
}
