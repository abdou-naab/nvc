package dz.nvc.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dz.nvc.dtos.IdDTO;
import dz.nvc.dtos.LightUserDTO;
import dz.nvc.dtos.OnlyPrsForPrTableDTO;
import dz.nvc.dtos.PullRequestDTO;
import dz.nvc.dtos.PullRequestMoreDTO;
import dz.nvc.enums.AuditAction;
import dz.nvc.enums.PrStatus;
import dz.nvc.enums.TargetType;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcPullRequest;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.PullRequestsRepository;
import dz.nvc.utils.PrRequest;

@Service
public class PullRequestsService {

    @Autowired
    PullRequestsRepository repo;
    @Autowired
    ProjectService projectService;
    @Autowired
    PrChangesService prChangesService;
    @Autowired
    FileService fileService;
    @Autowired
    DirectoryService dirService;
    @Autowired
    ProjectVersionsService projectVersionsService;
    @Autowired
    AuditLogService auditLogService;

    public PullRequestMoreDTO findByFileVersionId(Long id) {
        var pr = repo.findByFileVersionId(id);
        return toMoreDTO(pr);
    }

    public PullRequestDTO findByFileId(Long id) {
        var pr = repo.findByFileId(id).orElse(null);
        return toDTO(pr);
    }

    @Transactional
    public NvcPullRequest acceptPr(Long prId, NvcUser user) {
        var pr = repo.findById(prId)
                .orElseThrow(() -> new ResourceNotFoundException("Pull request not found"));

        pr.setStatus(PrStatus.APPROVED);

        for (var change : pr.getPrChanges()) {
            switch (change.getChangeType()) {
                case FILE_RENAME -> fileService.renameFile(change.getFile(), change.getNewName());
                case DIR_RENAME -> dirService.renameDir(change.getDirectory(), change.getNewName());
                case FILE_DELETE -> fileService.softDeleteFile(change.getFile());
                case DIR_DELETE -> dirService.softDeleteDir(change.getDirectory());
                case ADD_FILE -> fileService.acceptAddFile(change);
                case ADD_DIR -> dirService.acceptAddDir(change);
                case FILE_UPDATE -> fileService.acceptUpdateSingleFile(change);
                case DIR_UPDATE -> dirService.acceptUpdateSubDir(change);
                case PROJECT_UPDATE -> projectService.acceptUpdateProjectRootDir(change, pr.getCreator());
            }
        }

        return repo.save(pr);
    }

    public NvcPullRequest rejectPr(Long prId, NvcUser user) {
        var pr = repo.findById(prId)
                .orElseThrow(() -> new ResourceNotFoundException("Pull request not found"));
        pr.setStatus(PrStatus.REJECTED);
        return repo.save(pr);
    }

    public NvcPullRequest deletePr(Long prId, NvcUser user) {
        var pr = repo.findById(prId)
                .orElseThrow(() -> new ResourceNotFoundException("Pull request not found"));

        pr.setStatus(PrStatus.DELETED);
        return repo.save(pr);
    }

    public PullRequestMoreDTO getPullRequest(Long prId) {
        var pr = repo.findById(prId).orElseThrow(() -> new ResourceNotFoundException("Pull request not found"));
        return toMoreDTO(pr);
    }

    public Page<OnlyPrsForPrTableDTO> getProjectPrsPageable(Long projectId, Pageable pageable) {
        Page<NvcPullRequest> prPage = repo.findAllPageable(projectId, pageable);
        return prPage.map(OnlyPrsForPrTableDTO::fromPr);
    }

    public Page<OnlyPrsForPrTableDTO> getProjectPrsPageable(Long projectId, Pageable pageable, String search) {
        Page<NvcPullRequest> prPage = repo.findAllPageableSearch(projectId, pageable, search);
        return prPage.map(OnlyPrsForPrTableDTO::fromPr);
    }

    public NvcPullRequest createPr(NvcUser user, PrRequest req) {

        var project = projectService.findById(req.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found !"));

        var pr = NvcPullRequest.builder()
                .project(project)
                .title(req.getPrTitle())
                .description(req.getPrDescription())
                .creator(user)
                .build();

        auditLogService.createAndSaveAuditLog(
                user,
                pr.getProject(),
                TargetType.PULL_REQUEST,
                pr.getId(),
                AuditAction.PR_CREATED,
                null);

        return repo.save(pr);
    }

    public PullRequestDTO toDTO(NvcPullRequest pr) {
        if (pr == null)
            return null;
        return PullRequestDTO.builder()
                .id(pr.getId())
                .prChanges(pr.getPrChanges().stream().map(prChangesService::toDTO).toList())
                .project(new IdDTO(pr.getProject().getId()))
                .title(pr.getTitle())
                .description(pr.getDescription())
                .creator(LightUserDTO.convertToLightUserDTO(pr.getCreator()))
                .status(pr.getStatus())
                .createdAt(pr.getCreatedAt())
                .updatedAt(pr.getUpdatedAt())
                .build();

    }

    public PullRequestMoreDTO toMoreDTO(NvcPullRequest pr) {
        if (pr == null)
            return null;
        return PullRequestMoreDTO.builder()
                .id(pr.getId())
                .prChanges(pr.getPrChanges().stream().map(prChangesService::toMoreDTO).toList())
                .project(new IdDTO(pr.getProject().getId()))
                .title(pr.getTitle())
                .description(pr.getDescription())
                .creator(LightUserDTO.convertToLightUserDTO(pr.getCreator()))
                .status(pr.getStatus())
                .createdAt(pr.getCreatedAt())
                .updatedAt(pr.getUpdatedAt())
                .build();

    }

}
