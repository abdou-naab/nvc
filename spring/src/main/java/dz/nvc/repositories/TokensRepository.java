package dz.nvc.repositories;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import dz.nvc.enums.TokenType;
import dz.nvc.models.NvcTokens;
import dz.nvc.models.NvcUser;

@Repository
public interface TokensRepository extends JpaRepository<NvcTokens, Long>, JpaSpecificationExecutor<NvcTokens> {

    Optional<NvcTokens> findFirstByUserAndTokenTypeOrderByExpirationDateDesc(NvcUser user, TokenType tokenType);

    Optional<NvcTokens> findByToken(String token);

    List<NvcTokens> findByUser_Matricule(String matricule);

    List<NvcTokens> findByExpirationDateBefore(LocalDateTime expirationDate);

    void deleteByUser_Matricule(String matricule);

    void deleteByToken(String token);

    void deleteByExpirationDateBeforeAndRevokedAtNotNull(LocalDateTime expirationDate);

    @Transactional
    @Modifying
    @Query("update NvcTokens t set t.expirationDate = CURRENT_TIMESTAMP where t.token = :token")
    int markTokenAsUsed(@Param("token") String token);

}
