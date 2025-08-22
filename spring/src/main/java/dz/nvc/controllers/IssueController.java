package dz.nvc.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import dz.nvc.dtos.IssueDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.TargetType;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcIssue;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.CommentsRepository;
import dz.nvc.repositories.UserRepository;
import dz.nvc.services.AuditLogService;
import dz.nvc.services.IssueService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/issues")
public class IssueController {

    @Autowired
    private IssueService issueService;
    @Autowired
    private CommentsRepository commentsRepository;
    @Autowired
    private AuditLogService auditLogService;
    @Autowired
    private UserRepository userRepo;

    @GetMapping("/pageable")
    public ResponseEntity<Page<NvcIssue>> getProjectsPageable(
            @RequestParam(defaultValue = "0 ") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") Long projectId,
            @RequestParam(defaultValue = "false") boolean deleted) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(issueService.getIssuesPageable(pageable, search, projectId));
    }

    @PostMapping
    public ResponseEntity<IssueDTO> createIssue(@RequestBody IssueDTO issueDTO) {
        var issue = issueService.createIssue(issueDTO);
        auditLogService.createAndSaveAuditLog(
                issue.getReporter(),
                issue.getProject(),
                TargetType.ISSUE,
                issue.getId(),
                AuditAction.ISSUE_CREATE,
                null);
        return ResponseEntity.ok(issueService.convertToDTO(issue));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IssueDTO> getIssue(@PathVariable Long id) {
        return issueService.getIssue(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/issue-page/{id}")
    public ResponseEntity<Map<String, Object>> getIssueAndItsProject(@PathVariable Long id) {
        var issue = issueService._getIssue(id).orElse(null);
        var project = issue == null ? null : issue.getProject();
        var comments = commentsRepository.findByIssue_IdAndIsDeletedFalse(id);

        Map<String, Object> res = new HashMap<>();
        res.put("issue", issue);
        res.put("project", project);
        res.put("comments", comments);

        return ResponseEntity.ok(res);
    }

    @GetMapping("/by-project/{projectId}")
    public ResponseEntity<List<NvcIssue>> getIssuesByProjectId(
            @PathVariable Long projectId) {
        return ResponseEntity.ok(issueService.findByProjectId(projectId));
    }

    @GetMapping
    public ResponseEntity<List<NvcIssue>> getAllIssues(
            @RequestParam(defaultValue = "false") boolean includeDeleted) {
        return ResponseEntity.ok(issueService.getAllIssues(includeDeleted));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<NvcIssue> updateIssue(@PathVariable Long id, @RequestBody IssueDTO issueDTO) {
        return ResponseEntity.ok(issueService.updateIssue(id, issueDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id, @RequestParam String userMatricule) {
        NvcUser user = userRepo.findByMatricule(userMatricule).orElse(null);
        if (user == null) {
            throw new ResourceNotFoundException("user with matricule " + userMatricule + " doesn't exists");
        }
        var deleted = issueService.deleteIssue(id);
        auditLogService.createAndSaveAuditLog(
                deleted.getReporter(),
                deleted.getProject(),
                TargetType.ISSUE,
                deleted.getId(),
                AuditAction.ISSUE_DELETE,
                null);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{issueId}/assign/{assigneeId}")
    public ResponseEntity<NvcIssue> assignMember(
            @PathVariable Long issueId,
            @PathVariable String assigneeId) {
        return ResponseEntity.ok(issueService.assignMember(issueId, assigneeId));
    }

}
