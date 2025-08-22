package dz.nvc.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import dz.nvc.dtos.PullRequestDTO;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcUser;
import dz.nvc.services.DirectoryService;
import dz.nvc.services.PullRequestsService;
import dz.nvc.services.UserService;
import dz.nvc.utils.DirectoryNode;
import dz.nvc.utils.PrRequest;
import dz.nvc.utils.ReactArboristNode;

@RestController
@RequestMapping("/api/directories")
public class DirectoryController {

    private final DirectoryService directoryService;
    private final UserService userService;
    private final PullRequestsService prService;
    private final PullRequestsService pullRequestsService;

    public DirectoryController(
            DirectoryService directoryService,
            UserService userService,
            PullRequestsService prService,
            PullRequestsService pullRequestsService) {
        this.directoryService = directoryService;
        this.userService = userService;
        this.prService = prService;
        this.pullRequestsService = pullRequestsService;
    }

    private NvcUser getUser(String matricule) {
        return userService.findByMatricule(matricule)
                .orElseThrow(() -> new ResourceNotFoundException("Default user not found"));
    }

    @PostMapping("/{parentId}/add-directory")
    public ResponseEntity<PullRequestDTO> addDirectory(
            @RequestParam MultipartFile file,
            @PathVariable Long parentId,
            @RequestParam("creatorMatricule") String creatorMatricule,
            @RequestParam("projectId") Long projectId,
            @RequestParam("prTitle") String prTitle,
            @RequestParam("prDescription") String prDescription) {

        // TODO : redundant use; to fix later, maybe...
        var user = getUser(creatorMatricule);
        var req = PrRequest.builder()
                .prTitle(prTitle)
                .prDescription(prDescription)
                .projectId(projectId)
                .creatorMatricule(creatorMatricule)
                .build();
        var pr = prService.createPr(user, req);
        pr = directoryService.directoryAdditionPrChange(pr, parentId, file, true, user);
        return ResponseEntity.ok(pullRequestsService.toDTO(pr));
    }

    @PostMapping("/{parentId}/add-file")
    public ResponseEntity<PullRequestDTO> addFile(
            @PathVariable Long parentId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("creatorMatricule") String creatorMatricule,
            @RequestParam("projectId") Long projectId,
            @RequestParam("prTitle") String prTitle,
            @RequestParam("prDescription") String prDescription) {
        var user = getUser(creatorMatricule);
        var req = PrRequest.builder()
                .prTitle(prTitle)
                .prDescription(prDescription)
                .projectId(projectId)
                .creatorMatricule(creatorMatricule)
                .build();
        var pr = prService.createPr(user, req);
        pr = directoryService.fileAdditionPrChange(pr, parentId, file, user);
        return ResponseEntity.ok(pullRequestsService.toDTO(pr));
    }

    @GetMapping("/project/{projectId}/tree")
    public ResponseEntity<DirectoryNode> getProjectDirectoryTree(@PathVariable Long projectId) {
        DirectoryNode tree = directoryService.getDirectoryTreeByProject(projectId);
        return ResponseEntity.ok(tree);
    }

    @GetMapping("/project/{projectId}/arborist-tree")
    public ResponseEntity<ReactArboristNode> getProjectArboristTree(@PathVariable Long projectId) {
        return ResponseEntity.ok(directoryService.getArboristTreeByProject(projectId));
    }
}
