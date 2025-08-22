package dz.nvc.dtos.stats;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.util.Map;

import dz.nvc.enums.AuditAction;

@Builder
@Getter
public class DailyActivityDTO {
    private LocalDate date;
    private Map<AuditAction, Integer> activities;
}
