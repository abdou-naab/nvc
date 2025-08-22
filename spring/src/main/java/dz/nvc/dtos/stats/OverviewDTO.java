package dz.nvc.dtos.stats;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class OverviewDTO {
    private StatsCardDTO stats;
    private List<DailyActivityDTO> dailyActivity;
}
