package dz.nvc.dtos;

import dz.nvc.models.NvcProject;
import lombok.Data;

@Data
public class ProjectNameDTO {
    private Long id;
    private String name;

    public static ProjectNameDTO convertToProjectName(NvcProject project) {
        ProjectNameDTO dto = new ProjectNameDTO();
        dto.setId(project.getId());
        dto.setName(project.getName());
        return dto;
    }
}