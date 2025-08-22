package dz.nvc.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcProjectVersions;

@Repository
public interface ProjectVersionsRepository
        extends JpaRepository<NvcProjectVersions, Long>, JpaSpecificationExecutor<NvcProjectVersions> {

};
