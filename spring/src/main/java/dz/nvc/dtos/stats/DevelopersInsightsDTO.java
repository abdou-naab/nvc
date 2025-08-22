package dz.nvc.dtos.stats;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Builder
@Data
public class DevelopersInsightsDTO {
    private List<DeveloperStatsDTO> developers;
}
