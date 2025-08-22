package dz.nvc.controllers;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import dz.nvc.dtos.FileVersionDTO;
import dz.nvc.dtos.PullRequestDTO;
import dz.nvc.dtos.PullRequestMoreDTO;
import dz.nvc.erros.BadRequestException;
import dz.nvc.erros.NvcFileNotFoundException;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.*;
import dz.nvc.repositories.DirectoryRepository;
import dz.nvc.services.*;
import dz.nvc.utils.PrRequest;
import dz.nvc.utils.ReactArboristNode;
import dz.nvc.utils.RenameFilePrRequest;

import org.apache.logging.log4j.util.InternalException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/files")
public class FileController {
    private final FileService fileService;
    private final DirectoryService directoryService;
    private final DirectoryRepository directoryRepository;
    private final UserService userService;
    private final PullRequestsService prService;
    private final FileLockService fileLockService;
    private final PrChangesService prChangesService;
    private final FileVersionService fileVersionService;

    public FileController(
            FileService fileService,
            DirectoryService directoryService,
            DirectoryRepository directoryRepository,
            UserService userService,
            FileLockService fileLockService,
            PullRequestsService prService,
            FileVersionService fileVersionService,
            PrChangesService prChangesService) {
        this.fileService = fileService;
        this.directoryService = directoryService;
        this.directoryRepository = directoryRepository;
        this.userService = userService;
        this.fileLockService = fileLockService;
        this.prService = prService;
        this.fileVersionService = fileVersionService;
        this.prChangesService = prChangesService;
    }

    private NvcUser getUser(String matricule) {
        return userService.findByMatricule(matricule)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private NvcFile getNvcFile(Long id) {
        NvcFile file = fileService.findFileById(id, false)
                .orElseThrow(() -> new ResourceNotFoundException("File not found"));
        return file;
    }

    private NvcFile getNvcFileIncludeDeleted(Long id) {
        NvcFile file = fileService.findFileById(id, true)
                .orElseThrow(() -> new ResourceNotFoundException("File not found"));
        return file;
    }

    @PutMapping("/{id}/lock-file")
    public ResponseEntity<?> lockFile(@PathVariable Long id, @RequestParam String creatorMatricule) {
        var user = getUser(creatorMatricule);
        NvcFile file = getNvcFile(id);
        boolean iLockedTheFile = fileLockService.lockFile(file, user);
        return ResponseEntity.ok(iLockedTheFile ? "File locked" : "File already locked");
    }

    @PutMapping("/{id}/unlock-file")
    public ResponseEntity<?> unlockFile(@PathVariable Long id, @RequestParam String creatorMatricule) {
        var user = getUser(creatorMatricule);
        boolean unlocked = fileLockService.unlockFile(id, user);
        if (!unlocked) {
            throw new ResourceNotFoundException("File not found or not locked by user");
        }
        return ResponseEntity.ok("File unlocked");
    }

    @GetMapping("/{id}/content")
    public ResponseEntity<?> getFileContent(@PathVariable Long id, @RequestParam String creatorMatricule) {

        var user = getUser(creatorMatricule);
        var file = getNvcFile(id);

        if (!fileLockService.lockFile(file, user)) {
            return ResponseEntity.status(HttpStatus.LOCKED).body("File is locked");
        }

        try {
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(file.getMimeType()))
                    .body(fileService.shouldReturnFullContent(file)
                            ? fileService.getFileContentAsText(file)
                            : fileService.getFileContentAsStream(file));
        } finally {
            fileLockService.unlockFile(file.getId(), user);
        }
    }

    @GetMapping("/{id}/versions")
    public ResponseEntity<List<FileVersionDTO>> getFileVersions(@PathVariable Long id) {
        System.out.println("id " + id);
        var file = getNvcFileIncludeDeleted(id);
        System.out.println(file);
        var versions = fileVersionService.getFileVersions(file.getId());
        var versionsDTOs = versions.stream().map(FileVersionDTO::fromFileVersion).toList();
        return ResponseEntity.ok(versionsDTOs);
    }

    @GetMapping("/{id}/versions-table-data")
    public ResponseEntity<Map<String, Object>> getFileVersionsTableData(@PathVariable Long id) {
        var file = getNvcFileIncludeDeleted(id);
        var versions = fileVersionService.getFileVersionsPlusDeleted(file.getId());
        PullRequestMoreDTO pr = prService.findByFileVersionId(file.getId());
        List<FileVersionDTO> versionsDTOs = versions.stream().map(FileVersionDTO::fromFileVersion).toList();
        Map<String, Object> versionsTableData = new HashMap<>();
        versionsTableData.put("pr", pr);
        versionsTableData.put("versions", versionsDTOs);
        return ResponseEntity.ok(versionsTableData);
    }

    @Transactional
    @PutMapping("/update-single")
    public ResponseEntity<PullRequestDTO> updateSingle(
            @RequestParam("file") MultipartFile multipartFile,
            @RequestParam("fileNode") String fileNode,
            @RequestParam(required = false, defaultValue = "false") Boolean isBase,
            @RequestParam("creatorMatricule") String creatorMatricule,
            @RequestParam("projectId") Long projectId,
            @RequestParam("prTitle") String prTitle,
            @RequestParam("prDescription") String prDescription) {

        if (multipartFile == null || multipartFile.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }
        if (fileNode == null || fileNode.isEmpty()) {
            throw new BadRequestException("File node data is missing");
        }
        var user = getUser(creatorMatricule);

        var req = PrRequest.builder()
                .prTitle(prTitle)
                .prDescription(prDescription)
                .projectId(projectId)
                .creatorMatricule(creatorMatricule)
                .build();

        var pr = prService.createPr(user, req);

        // do those changes in the file version part
        ReactArboristNode fileRequest;
        try {
            fileRequest = new ObjectMapper().readValue(fileNode, ReactArboristNode.class);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("Invalid JSON format in fileNode");
        }

        if (fileRequest.getIsDirectory()) {
            try {
                pr = directoryService.directoryUpdatePrChange(
                        pr,
                        Long.parseLong(fileRequest.getId()),
                        multipartFile,
                        user,
                        isBase);
                return ResponseEntity.ok(prService.toDTO(pr));
            } catch (Exception e) {
                throw new InternalException("Error creating directory pr: " + e.getMessage());
            }
        }

        try {
            byte[] fileBytes = multipartFile.getBytes();
            String newFileName = multipartFile.getOriginalFilename();
            pr = fileService.fileUpdatePrChange(
                    pr,
                    Math.abs(Long.parseLong(fileRequest.getId())),
                    newFileName,
                    fileBytes,
                    user,
                    isBase);

            return ResponseEntity.ok(prService.toDTO(pr));

        } catch (NvcFileNotFoundException e) {
            throw new ResourceNotFoundException("File not found: " + e.getMessage());
        } catch (Exception e) {
            throw new InternalException("Error updating file: " + e.getMessage());
        }
    }

    @Transactional
    @PutMapping("/rename")
    public ResponseEntity<PullRequestDTO> renameFile(@RequestBody RenameFilePrRequest req) {
        if (req.getNewName() == null || req.getNewName().isEmpty()) {
            throw new BadRequestException("New name cannot be empty");
        }
        NvcUser user = getUser(req.getCreatorMatricule());
        var pr = prService.createPr(user, req);

        if (req.getIsDir()) {
            NvcDirectory dir = directoryService.findFileById(req.getId(), false)
                    .orElseThrow(() -> new ResourceNotFoundException("Directory not found"));
            Long parentId = dir.getParent() == null ? null : dir.getParent().getId();
            boolean childDirWithSameNameExists = directoryRepository
                    .existsByNameIgnoreCaseAndParent_IdAndIsDeletedFalseAndIsPrDirFalse(req.getNewName(), parentId);
            if (!childDirWithSameNameExists) {
                pr = prChangesService.createDirRenamePrChange(pr, dir, req.getNewName());
                return ResponseEntity.ok(prService.toDTO(pr));
            } else {
                throw new BadRequestException("Directory rename already used");
            }
        } else {
            NvcFile file = fileService.findFileById(req.getId(), false)
                    .orElseThrow(() -> new ResourceNotFoundException("File not found"));

            boolean fileNameUsed = fileService.isFileNameUsed(file, req.getNewName());
            if (fileNameUsed) {
                throw new BadRequestException("File name '" + req.getNewName() + "' already used");
            }
            pr = prChangesService.createFileRenamePrChange(pr, file, req.getNewName());
            return ResponseEntity.ok(prService.toDTO(pr));
        }
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<PullRequestDTO> deleteProject(
            @PathVariable Long id,
            @RequestParam Boolean isDir,
            @RequestParam String creatorMatricule,
            @RequestParam Long projectId,
            @RequestParam String prTitle,
            @RequestParam String prDescription) {

        id = Math.abs(id);
        NvcUser user = getUser(creatorMatricule);
        var req = PrRequest.builder()
                .prTitle(prTitle)
                .prDescription(prDescription)
                .projectId(projectId)
                .creatorMatricule(creatorMatricule)
                .build();

        var pr = prService.createPr(user, req);

        if (isDir) {
            NvcDirectory dir = directoryService.findFileById(id, false)
                    .orElseThrow(() -> new ResourceNotFoundException("Directory not found"));
            pr = prChangesService.createDirDeletePrChange(pr, dir);
            return ResponseEntity.ok(prService.toDTO(pr));
        } else {
            NvcFile file = fileService.findFileById(id, false)
                    .orElseThrow(() -> new ResourceNotFoundException("File not found"));
            pr = prChangesService.createFileDeletePrChange(pr, file);
            return ResponseEntity.ok(prService.toDTO(pr));
        }
    }
}