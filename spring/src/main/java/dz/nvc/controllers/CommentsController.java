package dz.nvc.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import dz.nvc.dtos.CommentRequestDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.TargetType;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcComments;
import dz.nvc.models.NvcIssue;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.CommentsRepository;
import dz.nvc.repositories.IssueRepository;
import dz.nvc.repositories.UserRepository;
import dz.nvc.services.AuditLogService;

@RestController
@RequestMapping("/api/comments")
@Transactional
public class CommentsController {

    @Autowired
    CommentsRepository commentRepo;
    @Autowired
    IssueRepository issueRepo;
    @Autowired
    UserRepository userRepo;
    @Autowired
    AuditLogService auditLogService;

    @GetMapping
    public ResponseEntity<?> getAllComments() {
        return ResponseEntity.ok(commentRepo.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getComment(@PathVariable Long id) {
        var commentOpt = commentRepo.findById(id);
        return ResponseEntity.of(commentOpt);
    }

    @PostMapping
    public ResponseEntity<?> addComment(@RequestBody CommentRequestDTO req) {
        try {
            NvcIssue issue = issueRepo.findById(req.getIssueId()).orElse(null);
            if (issue == null) {
                throw new ResourceNotFoundException("issue with id " + req.getIssueId() + " doesn't exists");
            }

            NvcUser user = userRepo.findByMatricule(req.getCommentatorId()).orElse(null);
            if (user == null) {
                throw new ResourceNotFoundException(
                        "user with matricule " + req.getCommentatorId() + " doesn't exists");
            }

            NvcComments comment = NvcComments.builder()
                    .text(req.getText())
                    .user(user)
                    .issue(issue)
                    .build();

            comment = commentRepo.save(comment);
            auditLogService.createAndSaveAuditLog(
                    user,
                    issue.getProject(),
                    TargetType.COMMENT,
                    comment.getId(),
                    AuditAction.COMMENT_CREATE,
                    null);
            return ResponseEntity.ok(comment);
        } catch (Exception e) {
            System.out.println(e.getMessage());
            throw new RuntimeException(e);
        }
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateComment(@PathVariable Long id, @RequestBody CommentRequestDTO req) {
        var commentOpt = commentRepo.findById(id);
        if (commentOpt.isEmpty()) {
            throw new ResourceNotFoundException("comment not found");
        }
        ;
        NvcUser user = userRepo.findByMatricule(req.getCommentatorId()).orElse(null);
        if (user == null) {
            throw new ResourceNotFoundException("user with matricule " + req.getCommentatorId() + " doesn't exists");
        }

        NvcComments comment = commentOpt.get();
        if (req.getText() != null) {
            comment.setText(req.getText());
        }

        commentRepo.save(comment);

        auditLogService.createAndSaveAuditLog(
                user,
                comment.getIssue().getProject(),
                TargetType.COMMENT,
                comment.getId(),
                AuditAction.COMMENT_UPDATE,
                null);

        return ResponseEntity.ok(comment);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id, @RequestParam String commentatorId) {
        var commentOpt = commentRepo.findById(id);
        if (commentOpt.isEmpty()) {
            throw new ResourceNotFoundException("comment not found");
        }
        NvcUser user = userRepo.findByMatricule(commentatorId).orElse(null);
        if (user == null) {
            throw new ResourceNotFoundException("user with matricule " + commentatorId + " doesn't exists");
        }
        NvcComments comment = commentOpt.get();
        comment.setIsDeleted(true);
        auditLogService.createAndSaveAuditLog(
                user,
                comment.getIssue().getProject(),
                TargetType.COMMENT,
                comment.getId(),
                AuditAction.COMMENT_DELETE,
                null);
        commentRepo.save(comment);
        return ResponseEntity.ok("Comment deleted successfully");
    }
}