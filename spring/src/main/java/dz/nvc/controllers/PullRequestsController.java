package dz.nvc.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import dz.nvc.dtos.OnlyPrsForPrTableDTO;
import dz.nvc.dtos.PrChangeMoreDTO;
import dz.nvc.dtos.PullRequestDTO;
import dz.nvc.dtos.PullRequestMoreDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.TargetType;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcUser;
import dz.nvc.services.AuditLogService;
import dz.nvc.services.PullRequestsService;
import dz.nvc.services.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/prs")
public class PullRequestsController {

    @Autowired
    PullRequestsService service;
    @Autowired
    UserService userService;
    @Autowired
    AuditLogService auditLogService;

    private NvcUser getUser(String matricule) {
        return userService.findByMatricule(matricule)
                .orElseThrow(() -> new ResourceNotFoundException("Default user not found"));
    }

    @GetMapping("/project/{id}/pageable")
    public ResponseEntity<Page<OnlyPrsForPrTableDTO>> getProjectsPageable(
            @RequestParam(defaultValue = "0 ") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search,
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean deleted) {
        Pageable pageable = PageRequest.of(page, size);
        if (!search.isEmpty()) {
            return ResponseEntity.ok(service.getProjectPrsPageable(id, pageable, search));
        } else {
            return ResponseEntity.ok(service.getProjectPrsPageable(id, pageable));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<PullRequestMoreDTO> getPullRequest(@PathVariable Long id) {
        var pr = service.getPullRequest(id);
        return ResponseEntity.ok(pr);
    }

    @GetMapping("/{id}/pr-changes")
    public ResponseEntity<List<PrChangeMoreDTO>> getPullRequestPrChanges(@PathVariable Long id) {
        var pr = service.getPullRequest(id);
        return ResponseEntity.ok(pr.getPrChanges());
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<PullRequestDTO> acceptPr(
            @PathVariable Long id,
            @RequestParam String creatorMatricule) {
        var user = getUser(creatorMatricule);
        var pr = service.acceptPr(id, user);
        auditLogService.createAndSaveAuditLog(
                user,
                pr.getProject(),
                TargetType.PULL_REQUEST,
                pr.getId(),
                AuditAction.PR_ACCEPT,
                null);
        return ResponseEntity.ok(service.toDTO(pr));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<PullRequestDTO> rejectPr(
            @PathVariable Long id,
            @RequestParam String creatorMatricule) {
        var user = getUser(creatorMatricule);
        var pr = service.rejectPr(id, user);
        auditLogService.createAndSaveAuditLog(
                user,
                pr.getProject(),
                TargetType.PULL_REQUEST,
                pr.getId(),
                AuditAction.PR_REJECT,
                null);
        return ResponseEntity.ok(service.toDTO(pr));
    }

    @PostMapping("/{id}/delete")
    public ResponseEntity<PullRequestDTO> deletePr(
            @PathVariable Long id,
            @RequestParam String creatorMatricule) {
        var user = getUser(creatorMatricule);
        var pr = service.deletePr(id, user);
        auditLogService.createAndSaveAuditLog(
                user,
                pr.getProject(),
                TargetType.PULL_REQUEST,
                pr.getId(),
                AuditAction.PR_DELETE,
                null);
        return ResponseEntity.ok(service.toDTO(pr));
    }

}
