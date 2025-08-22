package dz.nvc.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dz.nvc.models.NvcProject;
import dz.nvc.models.NvcProjectVersions;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.AuditLogRepository;
import dz.nvc.repositories.ProjectRepository;
import dz.nvc.repositories.ProjectVersionsRepository;

@Service
public class ProjectVersionsService {

    @Autowired
    ProjectVersionsRepository repo;
    @Autowired
    AuditLogRepository auditLogRepository;
    @Autowired
    ProjectRepository projectRepository;

    @Transactional
    public void saveProjectAndProjectVersion(NvcProject project, NvcUser user) {
        var projectVersion = NvcProjectVersions.builder()
                .project(project)
                .creator(user)
                .build();
        projectVersion = repo.save(projectVersion);
        project.setProjectVersion(projectVersion);
        projectRepository.save(project);
    }

}
