package dz.nvc.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dz.nvc.models.NvcAuditLog;
import dz.nvc.services.AuditLogService;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @PostMapping
    public ResponseEntity<NvcAuditLog> createAuditLog(@RequestBody NvcAuditLog auditLog) {
        return ResponseEntity.ok(auditLogService.saveAuditLog(auditLog));
    }

    @GetMapping("/{id}")
    public ResponseEntity<NvcAuditLog> getAuditLog(@PathVariable Long id) {
        return auditLogService.getAuditLog(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<NvcAuditLog>> getAllAuditLogs() {
        return ResponseEntity.ok(auditLogService.getAllAuditLogs());
    }

    @PutMapping("/{id}")
    public ResponseEntity<NvcAuditLog> updateAuditLog(@PathVariable Long id, @RequestBody NvcAuditLog auditLog) {
        return ResponseEntity.ok(auditLogService.updateAuditLog(id, auditLog));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAuditLog(@PathVariable Long id) {
        auditLogService.deleteAuditLog(id);
        return ResponseEntity.noContent().build();
    }
}
