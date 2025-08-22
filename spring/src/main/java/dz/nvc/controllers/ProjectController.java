package dz.nvc.controllers;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import dz.nvc.dtos.FileDTO;
import dz.nvc.dtos.ProjectNameDTO;
import dz.nvc.dtos.PullRequestDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.TargetType;
import dz.nvc.erros.BadRequestException;
import dz.nvc.erros.FileProcessingException;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcDirectory;
import dz.nvc.models.NvcProject;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.ProjectRepository;
import dz.nvc.services.AuditLogService;
import dz.nvc.services.DirectoryService;
import dz.nvc.services.FileService;
import dz.nvc.services.ProjectService;
import dz.nvc.services.ProjectVersionsService;
import dz.nvc.services.PullRequestsService;
import dz.nvc.services.UserService;
import dz.nvc.utils.PrRequest;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    private ProjectService service;
    @Autowired
    private UserService userService;
    @Autowired
    private DirectoryService directoryService;
    @Autowired
    private ProjectVersionsService projectVersionsService;
    @Autowired
    private FileService fileService;
    @Autowired
    private PullRequestsService prService;
    @Autowired
    private ProjectService projectService;
    @Autowired
    private ProjectRepository projectRepository;
    @Autowired
    private AuditLogService auditLogService;

    private NvcUser getUser(String matricule) {
        return userService.findByMatricule(matricule)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private NvcProject _getProject(Long id) {
        return projectService.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    @GetMapping("/{projectId}/export")
    public ResponseEntity<Resource> exportProjectAsZip(
            @PathVariable Long projectId,
            @RequestParam String creatorMatricule) {

        try {
            ByteArrayResource resource = directoryService.exportProjectAsZip(projectId);

            String filename = "project-" + projectId + ".zip";

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + filename + "\"")
                    .header(HttpHeaders.CONTENT_TYPE, "application/zip")
                    .contentLength(resource.contentLength())
                    .body(resource);

        } catch (Exception e) {
            throw new FileProcessingException("Failed to export project as ZIP", e);
        }
    }

    @GetMapping("/pageable")
    public ResponseEntity<Page<NvcProject>> getProjectsPageable(
            @RequestParam(defaultValue = "0 ") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "false") boolean deleted) {
        Pageable pageable = PageRequest.of(page, size);
        if (!search.isEmpty()) {
            return ResponseEntity.ok(service.getProjectsPageable(pageable, search));
        } else {
            return ResponseEntity.ok(service.getProjectsPageable(pageable));
        }
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<NvcProject> createProject(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("creatorMatricule") String creatorMatricule,
            @RequestParam("membersMatricule") String membersMatricule,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        NvcUser user = userService.findByMatricule(creatorMatricule).orElseThrow(
                () -> new ResourceNotFoundException("User with matricule (" + creatorMatricule + ") was not found"));
        List<NvcUser> members = new ArrayList<>();
        if (membersMatricule != null && !membersMatricule.isEmpty()) {
            try {
                String[] memberMatricules = new ObjectMapper().readValue(membersMatricule, String[].class);
                for (String memberMatricule : memberMatricules) {
                    NvcUser member = userService.findByMatricule(memberMatricule)
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    "Member with matricule (" + memberMatricule + ") was not found"));
                    members.add(member);
                }
            } catch (JsonProcessingException e) {
                throw new BadRequestException("Invalid membersMatricule JSON format");
            }
        }
        NvcProject project = NvcProject.builder()
                .name(name)
                .description(description)
                .creator(user)
                .members(members)
                .build();
        project = service.createProject(project);
        NvcDirectory rootDir = null;
        if (file != null && !file.isEmpty()) {
            var importTree = directoryService.importZipFile(file);
            rootDir = directoryService.persistDirectoryTree(importTree, project, null, user);
            project.setRootDir(rootDir);
            project = service.save(project);
        }
        projectVersionsService.saveProjectAndProjectVersion(project, user);

        auditLogService.createAndSaveAuditLog(
                user,
                project,
                TargetType.PROJECT,
                project.getId(),
                AuditAction.PROJECT_CREATE,
                null);
        return ResponseEntity.ok(project);
    }

    @GetMapping("/{id}/files/all")
    public ResponseEntity<List<FileDTO>> getProjectDirectories(@PathVariable Long id) {
        return ResponseEntity.ok(fileService.getAllFilesByProject(id));
    }

    @GetMapping("/project-names")
    public ResponseEntity<List<ProjectNameDTO>> getProjectNames() {
        return ResponseEntity.ok(service.getProjectNames());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NvcProject> getProject(@PathVariable Long id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/with-issues")
    public ResponseEntity<Map<String, Object>> getProjectAndIssues(@PathVariable Long id) {
        var project = service.findById(id).orElse(null);
        var issues = project != null ? project.getIssues() : null;
        Map<String, Object> res = new HashMap<>();
        res.put("project", project);
        res.put("issues", issues);

        return ResponseEntity.ok(res);
    }

    @Transactional
    @PutMapping("/update-project/{id}")
    public ResponseEntity<PullRequestDTO> updateProject(
            @RequestParam("file") MultipartFile multipartFile,
            @RequestParam(required = false, defaultValue = "true") Boolean isBase,
            @RequestParam("creatorMatricule") String creatorMatricule,
            @RequestParam("projectId") Long projectId,
            @RequestParam("prTitle") String prTitle,
            @RequestParam("prDescription") String prDescription) {
        if (multipartFile == null || multipartFile.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }
        var user = getUser(creatorMatricule);
        var project = _getProject(projectId);
        Long rootDirId = null;
        if (project.getRootDir() != null) {
            rootDirId = project.getRootDir().getId();
        }
        // var rootDir = project.getRootDir();

        var req = PrRequest.builder()
                .prTitle(prTitle)
                .prDescription(prDescription)
                .projectId(projectId)
                .creatorMatricule(creatorMatricule)
                .build();

        var pr = prService.createPr(user, req);

        pr = projectService.updateProjectRootDir(
                pr,
                rootDirId,
                multipartFile,
                user,
                isBase);

        return ResponseEntity.ok(prService.toDTO(pr));
    }

    @Transactional
    @PatchMapping("/{id}/rename")
    public ResponseEntity<String> updateProjectName(
            @PathVariable Long id,
            @RequestBody Map<String, String> renameReq) {

        var project = _getProject(id);
        var newName = renameReq.get("name") != null ? renameReq.get("name") : project.getName();
        project.setName(newName);
        return ResponseEntity.ok("Project renamed successfully");
    }

    @Transactional
    @PatchMapping("/{id}/update-members")
    public ResponseEntity<String> updateProjectMembers(@PathVariable Long id,
            @RequestBody List<String> membersMatricules) {

        var project = _getProject(id);
        List<NvcUser> users = new ArrayList<>(List.of());
        for (var matricule : membersMatricules) {
            var user = getUser(matricule);
            users.add(user);
        }
        project.setMembers(users);
        projectRepository.save(project);
        return ResponseEntity.ok("members updated successfully");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        service.softDeleteProject(id);
        return ResponseEntity.noContent().build();
    }

}