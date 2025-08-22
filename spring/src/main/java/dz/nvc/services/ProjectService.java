package dz.nvc.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import dz.nvc.dtos.ProjectNameDTO;
import dz.nvc.erros.BadRequestException;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.*;
import dz.nvc.repositories.ProjectRepository;

import java.util.List;
import java.util.Optional;

@Service
public class ProjectService {

    @Autowired
    private ProjectRepository repo;
    @Autowired
    private DirectoryService directoryService;
    @Autowired
    ProjectVersionsService projectVersionsService;

    public Optional<NvcProject> findById(Long id) {
        return repo.getProjectById(id);
    }

    public List<NvcProject> getAllProjects(boolean includeDeleted) {
        if (includeDeleted) {
            return repo.findAll();
        }
        return repo.findAllByIsDeletedFalse();
    }

    public Page<NvcProject> getProjectsPageable(Pageable pageable) {
        return repo.findAllPageable(pageable);
    }

    public Page<NvcProject> getProjectsPageable(Pageable pageable, String search) {
        return repo.findAllPageableSearch(pageable, search);
    }

    public NvcProject save(NvcProject project) {
        return repo.save(project);
    }

    @Transactional
    public NvcPullRequest updateProjectRootDir(
            NvcPullRequest pr,
            Long dirId,
            MultipartFile multipartFile,
            NvcUser user,
            Boolean isBase) {

        return directoryService.directoryUpdatePrChange(pr, dirId, multipartFile, user, isBase);
    }

    @Transactional
    public void acceptUpdateProjectRootDir(NvcPrChanges change, NvcUser user) {
        var dir = change.getDirectory();
        dir.setIsPrDir(false);
        NvcProject project = repo.findById(dir.getProject().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        project.setRootDir(dir);
        projectVersionsService.saveProjectAndProjectVersion(project, user);
    }

    @Transactional
    public NvcProject createProject(NvcProject project) {
        if (repo.existsByNameIgnoreCaseAndIsDeletedFalse(project.getName())) {
            throw new BadRequestException("Project name already exists");
        }
        return repo.save(project);
    }

    @Transactional
    public void softDeleteProject(Long id) {
        // lazy to the point that i wont mark the sub folders/files as deleted huh !
        // its already in the other version anyway
        NvcProject project = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        project.setIsDeleted(true);
        repo.save(project);
    }

    public List<ProjectNameDTO> getProjectNames() {
        return repo.findByIsDeletedFalse().stream().map(ProjectNameDTO::convertToProjectName).toList();
    }
}
