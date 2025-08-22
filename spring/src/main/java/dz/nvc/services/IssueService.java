package dz.nvc.services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dz.nvc.dtos.IssueDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.IssueStatus;
import dz.nvc.enums.TargetType;
import dz.nvc.erros.BadRequestException;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcIssue;
import dz.nvc.models.NvcProject;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.IssueRepository;
import dz.nvc.repositories.UserRepository;

@Service
public class IssueService {

    @Autowired
    private IssueRepository issueRepository;
    @Autowired
    private UserService userService;
    @Autowired
    private ProjectService projectService;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private AuditLogService auditLogService;

    public List<NvcIssue> findByProjectId(Long projectId) {
        return issueRepository.findByProject_IdAndIsDeletedFalse(projectId);
    }

    public Optional<IssueDTO> getIssue(Long id) {
        return issueRepository.findById(id)
                .filter(issue -> !issue.getIsDeleted())
                .map(this::convertToDTO);
    }

    public Optional<NvcIssue> _getIssue(Long id) {
        return issueRepository.findById(id);
    }

    public List<NvcIssue> getAllIssues(boolean includeDeleted) {
        List<NvcIssue> issues = includeDeleted ? issueRepository.findAll() : issueRepository.findAllByIsDeletedFalse();
        return issues;
    }

    @Transactional
    public NvcIssue createIssue(IssueDTO dto) {
        var issueBuild = NvcIssue.builder();
        if (issueRepository.isTitleUsedInProject(dto.getTitle(), dto.getProjectId())) {
            throw new BadRequestException("this title is already used in an existing issue in this project");
        }
        issueBuild.title(dto.getTitle());
        issueBuild.description(dto.getDescription());
        issueBuild.priority(dto.getPriority());

        NvcUser reporter = userService.findByMatricule(dto.getReporterMatricule())
                .orElseThrow(() -> new ResourceNotFoundException("Reporter not found"));
        issueBuild.reporter(reporter);

        if (dto.getAssigneeMatricule() != null) {
            NvcUser assignee = userService.findByMatricule(dto.getAssigneeMatricule())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            issueBuild.assignee(assignee);
        }

        if (dto.getProjectId() != null) {
            NvcProject project = projectService.findById(dto.getProjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
            issueBuild.project(project);
        }

        return issueRepository.save(issueBuild.build());
    }

    @Transactional
    public NvcIssue updateIssue(Long id, IssueDTO dto) {
        NvcIssue existing = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        var auditAction = AuditAction.ISSUE_UPDATE;
        if (dto.getTitle() != null) {
            existing.setTitle(dto.getTitle());
        }
        if (dto.getDescription() != null) {
            existing.setDescription(dto.getDescription());
        }

        if (dto.getPriority() != null) {
            existing.setPriority(dto.getPriority());
        }
        if (dto.getReporterMatricule() != null) {
            NvcUser reporter = userService.findByMatricule(dto.getReporterMatricule())
                    .orElseThrow(() -> new ResourceNotFoundException("Reporter not found"));
            existing.setReporter(reporter);
        }
        if (dto.getAssigneeMatricule() != null) {
            NvcUser assignee = userService.findByMatricule(dto.getAssigneeMatricule())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            existing.setAssignee(assignee);
        }
        if (dto.getProjectId() != null) {
            NvcProject project = projectService.findById(dto.getProjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
            existing.setProject(project);
        }
        if (dto.getStatus() != null) {
            existing.setStatus(dto.getStatus());
            if (dto.getStatus() == IssueStatus.Résolu) {
                auditAction = AuditAction.ISSUE_RESOLVE;
            } else if (dto.getStatus() == IssueStatus.Fermé) {
                auditAction = AuditAction.ISSUE_CLOSED;
            }
        }
        auditLogService.createAndSaveAuditLog(
                existing.getReporter(),
                existing.getProject(),
                TargetType.ISSUE,
                existing.getId(),
                auditAction,
                null);
        return issueRepository.save(existing);
    }

    @Transactional
    public NvcIssue deleteIssue(Long id) {
        NvcIssue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        issue.setIsDeleted(true);
        return issueRepository.save(issue);
    }

    public NvcIssue assignMember(Long issueId, String assigneeId) {
        var issueOpt = issueRepository.findById(issueId);
        if (issueOpt.isEmpty()) {
            throw new ResourceNotFoundException("issue not found");
        }
        var userOpt = userRepository.findByMatricule(assigneeId);
        if (userOpt.isEmpty()) {
            throw new ResourceNotFoundException("user to be assigned not found");
        }
        NvcIssue issue = issueOpt.get();
        NvcUser user = userOpt.get();
        issue.setAssignee(user);
        issueRepository.save(issue);
        return issue;
    }

    public IssueDTO convertToDTO(NvcIssue issue) {
        IssueDTO dto = new IssueDTO();
        dto.setId(issue.getId());
        dto.setTitle(issue.getTitle());
        dto.setDescription(issue.getDescription());
        dto.setStatus(issue.getStatus());
        dto.setPriority(issue.getPriority());
        dto.setReporterMatricule(issue.getReporter() != null ? issue.getReporter().getMatricule() : null);
        dto.setAssigneeMatricule(issue.getAssignee() != null ? issue.getAssignee().getMatricule() : null);
        dto.setProjectId(issue.getProject() != null ? issue.getProject().getId() : null);
        dto.setCreatedAt(issue.getCreatedAt());
        dto.setUpdatedAt(issue.getUpdatedAt());
        return dto;
    }

    public Page<NvcIssue> getIssuesPageable(Pageable pageable, String search, Long projectId) {
        return issueRepository.findAllPageable(pageable, search, projectId);
    }

    public List<IssueDTO> findByProjectIdAndDate(Long id, LocalDate localDate) {
        LocalDateTime start = localDate.atStartOfDay();
        LocalDateTime end = localDate.plusDays(1).atStartOfDay();
        return issueRepository.findByProjectIdAndDate(id, start, end).stream().map(this::convertToDTO).toList();
    }
}
