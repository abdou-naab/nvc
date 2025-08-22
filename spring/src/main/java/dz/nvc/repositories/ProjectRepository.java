package dz.nvc.repositories;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcProject;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<NvcProject, Long>, JpaSpecificationExecutor<NvcProject> {

        @Query("""
                        SELECT p FROM NvcProject p
                        LEFT JOIN FETCH p.rootDir
                        WHERE p.id = :id AND p.isDeleted = false
                        """)
        Optional<NvcProject> getProjectById(@Param("id") Long id);

        @Query("select n from NvcProject n where n.isDeleted = false")
        List<NvcProject> findByIsDeletedFalse();

        boolean existsByNameIgnoreCaseAndIsDeletedFalse(String name);

        Optional<NvcProject> findByNameIgnoreCaseAndIsDeletedFalse(String name);

        List<NvcProject> findAllByIsDeletedFalse();

        @Query("select n from NvcProject n where n.isDeleted = false  order by n.createdAt DESC")
        Page<NvcProject> findAllPageable(Pageable pageable);

        @Query("SELECT p FROM NvcProject p " +
                        "WHERE p.isDeleted = false AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
                        "OR LOWER(p.creator.matricule) LIKE LOWER(CONCAT('%', :search, '%')))")
        Page<NvcProject> findAllPageableSearch(Pageable pageable, @Param("search") String search);

};
