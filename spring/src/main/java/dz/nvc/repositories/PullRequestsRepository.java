package dz.nvc.repositories;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import dz.nvc.enums.PrStatus;
import dz.nvc.models.NvcPullRequest;

import java.util.List;
import java.util.Optional;

@Repository
public interface PullRequestsRepository
                extends JpaRepository<NvcPullRequest, Long>, JpaSpecificationExecutor<NvcPullRequest> {

        @Query("select pr from NvcPullRequest pr inner join pr.prChanges prChanges where prChanges.newFileVersion.id = :id")
        NvcPullRequest findByFileVersionId(@Param("id") Long id);

        @Query("select pr from NvcPullRequest pr inner join pr.prChanges prChanges where prChanges.file.id = :id")
        Optional<NvcPullRequest> findByFileId(@Param("id") Long id);

        @Query("select pr from NvcPullRequest pr " +
                        " where pr.project.id = :id" +
                        " order by pr.createdAt desc")
        Page<NvcPullRequest> findAllPageable(@Param("id") Long ProjectId, Pageable pageable);

        @Query("select pr from NvcPullRequest pr " +
                        " where pr.project.id = :id" +
                        " and (" +
                        "lower(pr.title) like lower(concat('%', :search, '%')) " +
                        " or lower(pr.description) like lower(concat('%', :search, '%')) " +
                        " or lower(pr.creator.email) like lower(concat('%', :search, '%')) " +
                        ")")
        Page<NvcPullRequest> findAllPageableSearch(@Param("id") Long ProjectId, Pageable pageable,
                        @Param("search") String search);

        @Transactional
        @Modifying
        @Query("UPDATE NvcPullRequest pr SET pr.status = :status " +
                        "WHERE pr.project.id = :projectId " +
                        "AND pr.id != :excludePrId " + // Doesn't affect the PR being accepted
                        "AND pr.status = 'OPEN'")
        int setAllOtherOpenPrsStatus(
                        @Param("projectId") Long projectId,
                        @Param("excludePrId") Long excludePrId,
                        @Param("status") PrStatus status);

        @Query("SELECT pr.status, COUNT(pr) FROM NvcPullRequest pr " +
                        "WHERE EXTRACT(YEAR FROM pr.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM pr.createdAt) = :month " +
                        "GROUP BY pr.status")
        List<Object[]> countPrsByStatusAndMonth(@Param("year") Integer year, @Param("month") Integer month);

        @Query("SELECT COUNT(pr) FROM NvcPullRequest pr " +
                        "WHERE pr.creator.matricule = :matricule " +
                        "AND EXTRACT(YEAR FROM pr.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM pr.createdAt) = :month")
        Integer countByCreatorAndMonth(@Param("matricule") String matricule,
                        @Param("year") Integer year,
                        @Param("month") Integer month);

};
