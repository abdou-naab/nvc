package dz.nvc.repositories;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcIssue;

@Repository
public interface IssueRepository extends JpaRepository<NvcIssue, Long>, JpaSpecificationExecutor<NvcIssue> {
        List<NvcIssue> findAllByIsDeletedFalse();

        @Query("select n from NvcIssue n where n.project.id = ?1 and n.isDeleted = false")
        List<NvcIssue> findByProject_IdAndIsDeletedFalse(Long id);

        @Query("select (count(n) > 0) from NvcIssue n where trim(upper(n.title)) = trim(upper(:title)) and n.project.id = :id")
        boolean isTitleUsedInProject(@Param("title") String title, @Param("id") Long id);

        @Query("SELECT i FROM NvcIssue i WHERE i.isDeleted = false " +
                        "AND ((COALESCE(:search, '') = '') OR (lower(i.title) LIKE lower(concat('%', :search, '%')))) "
                        +
                        "AND (:projectId IS NULL OR i.project.id = :projectId)")
        Page<NvcIssue> findAllPageable(Pageable pageable,
                        @Param("search") String search,
                        @Param("projectId") Long projectId);

        @Query("SELECT i FROM NvcIssue i WHERE i.project.id = :projectId AND  i.createdAt >= :date AND i.createdAt < :nextDay")
        List<NvcIssue> findByProjectIdAndDate(@Param("projectId") Long projectId, @Param("date") LocalDateTime date,
                        @Param("nextDay") LocalDateTime nextDay);

        @Query("SELECT i.status, COUNT(i) FROM NvcIssue i " +
                        "WHERE EXTRACT(YEAR FROM i.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM i.createdAt) = :month " +
                        "AND i.isDeleted = false " +
                        "GROUP BY i.status")
        List<Object[]> countIssuesByStatusAndMonth(@Param("year") Integer year, @Param("month") Integer month);

        @Query("SELECT i.priority, COUNT(i) FROM NvcIssue i " +
                        "WHERE EXTRACT(YEAR FROM i.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM i.createdAt) = :month " +
                        "AND i.isDeleted = false " +
                        "GROUP BY i.priority")
        List<Object[]> countIssuesByPriorityAndMonth(@Param("year") Integer year, @Param("month") Integer month);

        @Query("SELECT COUNT(i) FROM NvcIssue i " +
                        "WHERE EXTRACT(YEAR FROM i.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM i.createdAt) = :month " +
                        "AND i.isDeleted = true")
        Integer countDeletedIssuesByMonth(@Param("year") Integer year, @Param("month") Integer month);

        @Query("SELECT COUNT(i) FROM NvcIssue i " +
                        "WHERE i.reporter.matricule = :matricule " +
                        "AND EXTRACT(YEAR FROM i.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM i.createdAt) = :month")
        Integer countByReporterAndMonth(@Param("matricule") String matricule,
                        @Param("year") Integer year,
                        @Param("month") Integer month);
}
