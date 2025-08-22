package dz.nvc.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import dz.nvc.dtos.DateContributionsDTO;
import dz.nvc.dtos.DateIssuesAndPrChangesDTO;
import dz.nvc.dtos.stats.DevelopersInsightsDTO;
import dz.nvc.dtos.stats.OverviewDTO;
import dz.nvc.services.AuditLogService;
import dz.nvc.services.IssueService;
import dz.nvc.services.PrChangesService;
import dz.nvc.services.StatsService;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    @Autowired
    private AuditLogService auditLogService;
    @Autowired
    private IssueService issueService;
    @Autowired
    private PrChangesService prChangesService;
    @Autowired
    private StatsService statsService;

    @GetMapping("/project/{id}/activities-by-date")
    public ResponseEntity<List<DateContributionsDTO>> getActivitiesByDate(
            @RequestParam(required = false) Integer year,
            @PathVariable Long id) {
        if (year == null) {
            year = LocalDate.now().getYear();
        }
        List<DateContributionsDTO> contributions = auditLogService.getContributionsByYearAndProjectId(year, id);
        return ResponseEntity.ok(contributions);
    }

    @GetMapping("/project/{id}/activities-more/{date}")
    public ResponseEntity<DateIssuesAndPrChangesDTO> getProjectDayActivity(
            @PathVariable Long id,
            @PathVariable String date) {
        LocalDate localDate = LocalDate.parse(date);
        var activity = DateIssuesAndPrChangesDTO.builder()
                .issues(issueService.findByProjectIdAndDate(id, localDate))
                .prChanges(prChangesService.findByProjectIdAndDate(id, localDate))
                .build();

        return ResponseEntity.ok(activity);
    }

    @GetMapping("/overview")
    public ResponseEntity<OverviewDTO> getOverview(
            @RequestParam Integer year,
            @RequestParam Integer month) {
        return ResponseEntity.ok(statsService.getOverview(year, month));
    }

    @GetMapping("/developers")
    public ResponseEntity<DevelopersInsightsDTO> getDevelopers(
            @RequestParam Integer year,
            @RequestParam Integer month) {
        return ResponseEntity.ok(statsService.getDevelopers(year, month));
    }
}
