package dz.nvc.dtos.stats;

import dz.nvc.dtos.LightUserDTO;
import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class DeveloperStatsDTO {
    private LightUserDTO user;
    private Integer prsCreated;
    private Integer prsApproved;
    private Integer issuesReported;
    private Integer issuesResolved;
    private Integer commentsCount;
    private RadarChartDataDTO radarData;
}
