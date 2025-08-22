package dz.nvc.dtos;

import lombok.Data;
import java.time.LocalDateTime;

import dz.nvc.enums.IssuePriority;
import dz.nvc.enums.IssueStatus;

@Data
public class IssueDTO {
    private Long id;
    private String title;
    private String description;
    private IssueStatus status;
    private IssuePriority priority;
    private String reporterMatricule;
    private String assigneeMatricule;
    private Long projectId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
