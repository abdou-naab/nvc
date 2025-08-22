
package dz.nvc.dtos;

import java.sql.Timestamp;

import dz.nvc.models.NvcDirectory;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DirDTO {

    private Long id;
    private String name;
    private IdDTO project;
    private IdAndNameDTO parent;
    private Timestamp createdAt;
    private Timestamp updatedAt;

    public static DirDTO fromNvcDirectory(NvcDirectory dir) {
        if (dir == null)
            return null;
        var parentDirId = dir.getParent() != null ? dir.getParent().getId() : null;
        var parentName = dir.getParent() != null ? dir.getParent().getName() : null;
        return DirDTO.builder()
                .id(dir.getId())
                .name(dir.getName())
                .project(new IdDTO(dir.getProject().getId()))
                .parent(new IdAndNameDTO(parentDirId, parentName))
                .createdAt(dir.getCreatedAt())
                .updatedAt(dir.getUpdatedAt())
                .build();
    }

}
