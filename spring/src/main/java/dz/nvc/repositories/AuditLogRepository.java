package dz.nvc.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import dz.nvc.enums.AuditAction;
import dz.nvc.models.NvcAuditLog;

@Repository
public interface AuditLogRepository extends JpaRepository<NvcAuditLog, Long>, JpaSpecificationExecutor<NvcAuditLog> {
        @Query("SELECT a FROM NvcAuditLog a WHERE YEAR(a.createdAt) = :year")
        List<NvcAuditLog> findByYear(@Param("year") int year);

        @Query("select a from NvcAuditLog a where YEAR(a.createdAt) = :year and a.project.id = :id")
        List<NvcAuditLog> findByYearAndProjectId(int year, Long id);

        @Query(value = """
                        SELECT DISTINCT TRUNC(created_at)
                        FROM nvc_audit_log
                        WHERE EXTRACT(YEAR FROM created_at) = :year
                        AND EXTRACT(MONTH FROM created_at) = :month
                        ORDER BY TRUNC(created_at)
                        """, nativeQuery = true)
        List<java.util.Date> findDatesWithActivity(@Param("year") Integer year,
                        @Param("month") Integer month);

        @Query(value = "SELECT action, COUNT(*) FROM nvc_audit_log " +
                        "WHERE TRUNC(created_at) = TO_DATE(:dateStr, 'YYYY-MM-DD') " +
                        "GROUP BY action", nativeQuery = true)
        List<Object[]> countActionsByDate(@Param("dateStr") String dateStr);

        @Query("SELECT COUNT(a) FROM NvcAuditLog a " +
                        "WHERE a.creator.matricule = :matricule " +
                        "AND a.action = :action " +
                        "AND EXTRACT(YEAR FROM a.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM a.createdAt) = :month")
        Integer countByCreatorAndActionAndMonth(@Param("matricule") String matricule,
                        @Param("action") AuditAction action,
                        @Param("year") Integer year,
                        @Param("month") Integer month);

        @Query("SELECT COUNT(a) FROM NvcAuditLog a " +
                        "WHERE a.creator.matricule = :matricule " +
                        "AND (a.action = 'PR_ACCEPT' " +
                        "     OR a.action = 'PR_REJECT') " +
                        "AND EXTRACT(YEAR FROM a.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM a.createdAt) = :month")
        Integer countPrReviewActivityByUserAndMonth(@Param("matricule") String matricule,
                        @Param("year") Integer year,
                        @Param("month") Integer month);

        @Query("SELECT COUNT(pr) FROM NvcPrChanges pr " +
                        "WHERE pr.pullRequest.creator.matricule = :matricule " +
                        "AND EXTRACT(YEAR FROM pr.pullRequest.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM pr.pullRequest.createdAt) = :month")
        Integer countCodeChangesByUserAndMonth(@Param("matricule") String matricule,
                        @Param("year") Integer year,
                        @Param("month") Integer month);

}