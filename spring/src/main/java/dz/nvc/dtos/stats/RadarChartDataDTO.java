package dz.nvc.dtos.stats;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class RadarChartDataDTO {
    private Integer prActivity;
    private Integer issueActivity;
    private Integer commentActivity;
    private Integer codeChanges;
    private Integer collaborationScore;
}
