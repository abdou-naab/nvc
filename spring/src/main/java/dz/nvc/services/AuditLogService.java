
package dz.nvc.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dz.nvc.dtos.ActionCountDTO;
import dz.nvc.dtos.DateContributionsDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.TargetType;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcAuditLog;
import dz.nvc.models.NvcProject;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.AuditLogRepository;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public List<DateContributionsDTO> getContributionsByYearAndProjectId(Integer year, Long projectId) {
        List<NvcAuditLog> allLogs = auditLogRepository.findByYearAndProjectId(year, projectId);

        Map<LocalDate, Map<AuditAction, Long>> groupedLogs = allLogs.stream()
                .collect(Collectors.groupingBy(
                        log -> log.getCreatedAt().toLocalDateTime().toLocalDate(),
                        Collectors.groupingBy(
                                NvcAuditLog::getAction,
                                Collectors.counting())));

        return groupedLogs.entrySet().stream()
                .map(entry -> {
                    LocalDate date = entry.getKey();
                    Map<AuditAction, Long> actionCounts = entry.getValue();
                    Long total = actionCounts.values().stream().mapToLong(Long::longValue).sum();

                    List<ActionCountDTO> actions = actionCounts.entrySet().stream()
                            .map(e -> ActionCountDTO.builder()
                                    .action(e.getKey().getDescription())
                                    .count(e.getValue())
                                    .build())
                            .collect(Collectors.toList());

                    return DateContributionsDTO.builder()
                            .date(date)
                            .totalContributions(total)
                            .actions(actions)
                            .build();
                })
                .sorted(Comparator.comparing(DateContributionsDTO::getDate))
                .collect(Collectors.toList());
    }

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public Optional<NvcAuditLog> getAuditLog(Long id) {
        return auditLogRepository.findById(id);
    }

    public List<NvcAuditLog> getAllAuditLogs() {
        return auditLogRepository.findAll();
    }

    @Transactional
    public NvcAuditLog saveAuditLog(NvcAuditLog auditLog) {
        return auditLogRepository.save(auditLog);
    }

    public NvcAuditLog createAndSaveAuditLog(
            NvcUser user,
            NvcProject project,
            TargetType targetType,
            Long targetId,
            AuditAction action,
            String details) {
        return auditLogRepository.save(NvcAuditLog.builder()
                .creator(user)
                .project(project)
                .targetType(targetType)
                .targetId(targetId)
                .action(action)
                .details(details)
                .build());
    }

    @Transactional
    public NvcAuditLog updateAuditLog(Long id, NvcAuditLog updatedAuditLog) {
        NvcAuditLog auditLog = auditLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("audit log not found"));
        if (updatedAuditLog.getAction() != null) {
            auditLog.setAction(updatedAuditLog.getAction());
        }
        if (updatedAuditLog.getDetails() != null) {
            auditLog.setDetails(updatedAuditLog.getDetails());
        }
        return auditLogRepository.save(auditLog);
    }

    @Transactional
    public void deleteAuditLog(Long id) {
        auditLogRepository.deleteById(id);
    }
}