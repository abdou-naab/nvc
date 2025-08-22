package dz.nvc.dtos.stats;

import lombok.Builder;
import lombok.Getter;

import java.util.Map;

import dz.nvc.enums.IssuePriority;
import dz.nvc.enums.IssueStatus;
import dz.nvc.enums.PrStatus;

@Builder
@Getter
public class StatsCardDTO {
    private Integer totalPRs;
    private Map<PrStatus, Integer> prsByStatus;
    private Integer totalIssues;
    private Map<IssueStatus, Integer> issuesByStatus;
    private Map<IssuePriority, Integer> issuesByPriority;
    private Integer deletedIssuesCount;
    private Integer totalComments;
}
