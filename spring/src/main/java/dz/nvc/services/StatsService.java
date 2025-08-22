package dz.nvc.services;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import dz.nvc.dtos.LightUserDTO;
import dz.nvc.dtos.stats.DailyActivityDTO;
import dz.nvc.dtos.stats.DeveloperStatsDTO;
import dz.nvc.dtos.stats.DevelopersInsightsDTO;
import dz.nvc.dtos.stats.OverviewDTO;
import dz.nvc.dtos.stats.RadarChartDataDTO;
import dz.nvc.dtos.stats.StatsCardDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.IssuePriority;
import dz.nvc.enums.IssueStatus;
import dz.nvc.enums.PrStatus;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.AuditLogRepository;
import dz.nvc.repositories.CommentsRepository;
import dz.nvc.repositories.IssueRepository;
import dz.nvc.repositories.PullRequestsRepository;
import dz.nvc.repositories.UserRepository;

@Service
public class StatsService {

    @Autowired
    PullRequestsRepository pullRequestsRepository;
    @Autowired
    IssueRepository issueRepository;
    @Autowired
    UserRepository userRepository;
    @Autowired
    CommentsRepository commentsRepository;
    @Autowired
    AuditLogRepository auditLogRepository;

    public OverviewDTO getOverview(Integer year, Integer month) {
        return OverviewDTO.builder()
                .stats(getMonthlyStats(year, month))
                .dailyActivity(getDailyActivity(year, month))
                .build();
    }

    public DevelopersInsightsDTO getDevelopers(Integer year, Integer month) {
        List<NvcUser> developers = userRepository.findAllDevelopers();

        List<DeveloperStatsDTO> developerStats = developers.stream()
                .map(dev -> getDeveloperStats(dev, year, month))
                .collect(Collectors.toList());

        return DevelopersInsightsDTO.builder()
                .developers(developerStats)
                .build();
    }

    private StatsCardDTO getMonthlyStats(Integer year, Integer month) {
        Map<PrStatus, Integer> prsByStatus = new HashMap<>();
        for (var s : PrStatus.values()) {
            prsByStatus.put(s, 0);
        }
        List<Object[]> prStatusCounts = pullRequestsRepository.countPrsByStatusAndMonth(year, month);

        for (Object[] row : prStatusCounts) {
            PrStatus status = (PrStatus) row[0];
            Integer count = ((Number) row[1]).intValue();
            prsByStatus.put(status, count);
        }

        Integer totalPRs = prsByStatus.values().stream().mapToInt(Integer::intValue).sum();

        Map<IssueStatus, Integer> issuesByStatus = new HashMap<>();
        List<Object[]> issueStatusCounts = issueRepository.countIssuesByStatusAndMonth(year, month);
        for (var s : IssueStatus.values()) {
            issuesByStatus.put(s, 0);
        }
        for (Object[] row : issueStatusCounts) {
            IssueStatus status = (IssueStatus) row[0];
            Integer count = ((Number) row[1]).intValue();
            issuesByStatus.put(status, count);
        }

        Integer totalIssues = issuesByStatus.values().stream().mapToInt(Integer::intValue).sum();

        Map<IssuePriority, Integer> issuesByPriority = new HashMap<>();
        List<Object[]> issuePriorityCounts = issueRepository.countIssuesByPriorityAndMonth(year, month);
        for (var p : IssuePriority.values()) {
            issuesByPriority.put(p, 0);
        }
        for (Object[] row : issuePriorityCounts) {
            IssuePriority priority = (IssuePriority) row[0];
            Integer count = ((Number) row[1]).intValue();
            issuesByPriority.put(priority, count);
        }

        Integer deletedIssuesCount = issueRepository.countDeletedIssuesByMonth(year, month);

        Integer totalComments = commentsRepository.countCommentsByMonth(year, month);

        return StatsCardDTO.builder()
                .totalPRs(totalPRs)
                .prsByStatus(prsByStatus)
                .totalIssues(totalIssues)
                .issuesByStatus(issuesByStatus)
                .issuesByPriority(issuesByPriority)
                .deletedIssuesCount(deletedIssuesCount)
                .totalComments(totalComments)
                .build();
    }

    private List<DailyActivityDTO> getDailyActivity(Integer year, Integer month) {
        List<DailyActivityDTO> dailyActivity = new ArrayList<>();

        Set<LocalDate> distinctDates = auditLogRepository.findDatesWithActivity(year, month)
                .stream()
                .map(date -> date.toInstant()
                        .atZone(ZoneId.systemDefault())
                        .toLocalDate())
                .collect(Collectors.toSet());

        for (LocalDate date : distinctDates) {
            String oracleDate = date.format(DateTimeFormatter.ISO_DATE);

            Map<AuditAction, Integer> activities = new HashMap<>();
            List<Object[]> actionCounts = auditLogRepository.countActionsByDate(oracleDate);

            for (Object[] row : actionCounts) {
                AuditAction action = AuditAction.valueOf((String) row[0]);
                Integer count = ((Number) row[1]).intValue();
                activities.put(action, count);
            }
            dailyActivity.add(DailyActivityDTO.builder()
                    .date(date)
                    .activities(activities)
                    .build());
        }

        return dailyActivity;
    }

    private DeveloperStatsDTO getDeveloperStats(NvcUser developer, Integer year, Integer month) {
        String matricule = developer.getMatricule();

        Integer prsCreated = pullRequestsRepository.countByCreatorAndMonth(matricule, year, month);

        Integer prsApproved = auditLogRepository.countByCreatorAndActionAndMonth(
                matricule, AuditAction.PR_ACCEPT, year, month);

        Integer issuesReported = issueRepository.countByReporterAndMonth(matricule, year, month);
        Integer issuesResolved = auditLogRepository.countByCreatorAndActionAndMonth(
                matricule, AuditAction.ISSUE_RESOLVE, year, month);

        Integer commentsCount = commentsRepository.countByUserAndMonth(matricule, year, month);

        RadarChartDataDTO radarData = calculateRadarData(developer, year, month);

        return DeveloperStatsDTO.builder()
                .user(LightUserDTO.convertToLightUserDTO(developer))
                .prsCreated(prsCreated)
                .prsApproved(prsApproved)
                .issuesReported(issuesReported)
                .issuesResolved(issuesResolved)
                .commentsCount(commentsCount)
                .radarData(radarData)
                .build();
    }

    private RadarChartDataDTO calculateRadarData(NvcUser developer, Integer year, Integer month) {
        String matricule = developer.getMatricule();

        Integer prActivity = pullRequestsRepository.countByCreatorAndMonth(matricule, year, month) +
                auditLogRepository.countPrReviewActivityByUserAndMonth(matricule, year, month);

        Integer issueActivity = issueRepository.countByReporterAndMonth(matricule, year, month) +
                auditLogRepository.countByCreatorAndActionAndMonth(
                        matricule, AuditAction.ISSUE_RESOLVE, year, month)
                +
                commentsRepository.countByUserAndIssueCommentsAndMonth(matricule, year, month);

        Integer commentActivity = commentsRepository.countByUserAndMonth(matricule, year, month);

        Integer codeChanges = auditLogRepository.countCodeChangesByUserAndMonth(matricule, year, month);

        Integer collaborationScore = commentsRepository.countCollaborationByUserAndMonth(matricule, year, month);

        return RadarChartDataDTO.builder()
                .prActivity(prActivity)
                .issueActivity(issueActivity)
                .commentActivity(commentActivity)
                .codeChanges(codeChanges)
                .collaborationScore(collaborationScore)
                .build();
    }

}