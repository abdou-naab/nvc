package dz.nvc.tokens;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import dz.nvc.enums.TokenType;
import dz.nvc.erros.BadRequestException;
import dz.nvc.models.NvcTokens;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.TokensRepository;
import dz.nvc.repositories.UserRepository;

@Service
public class TokensUtils {

    private final TokensRepository tokensRepository;
    private final UserRepository userRepository;

    public TokensUtils(TokensRepository tokensRepository, UserRepository userRepository) {
        this.tokensRepository = tokensRepository;
        this.userRepository = userRepository;
    }

    @Value("${jwt.expiration}")
    private long tokenExpiration;
    @Value("${jwt.refresh-token.expiration}")
    private long refreshExpiration;

    private NvcTokens createTokensImpl(NvcUser user, TokenType type) {
        var existingTokenOpt = tokensRepository.findFirstByUserAndTokenTypeOrderByExpirationDateDesc(
                user, type != null ? type : TokenType.ACCOUNT_VERIFICATION);

        var token = new NvcTokens();

        existingTokenOpt.ifPresent(value -> token.setId(value.getId()));
        token.setToken(generateToken());
        if (type == TokenType.JWT_REFRESH) {
            token.setExpirationDate(LocalDateTime.now().plusSeconds(refreshExpiration / 1000));
        } else {
            token.setExpirationDate(LocalDateTime.now().plusSeconds(tokenExpiration / 1000));
        }
        token.setUser(user);
        if (type != null) {
            token.setTokenType(type);
        }
        // userRepository.save(user);
        return tokensRepository.save(token);
    }

    public NvcTokens createToken(NvcUser user, TokenType type) {
        return createTokensImpl(user, type);
    }

    public NvcTokens createToken(String matricule, TokenType type) {

        var userOptional = userRepository.findByMatricule(matricule);
        if (userOptional.isPresent()) {
            return createTokensImpl(userOptional.get(), type);
        }
        throw new BadRequestException("Utilisateur avec matricule: " + matricule + " n'a pas été trouvé");
    }

    public NvcUser verifyChangePasswordToken(String token) {
        return tokensRepository.findByToken(token)
                .filter(t -> t.getTokenType() == TokenType.PASSWORD_RESET && t.isValid())
                .map(t -> {
                    tokensRepository.markTokenAsUsed(token);
                    return t.getUser();
                })
                .orElse(null);
    }

    public boolean verifyToken(String token) {
        return tokensRepository.findByToken(token)
                .filter(NvcTokens::isValid)
                .map(t -> {
                    tokensRepository.markTokenAsUsed(token);
                    return true;
                })
                .orElse(false);
    }

    @Scheduled(cron = "0 0 17 * * ?")
    public void cleanupExpiredTokens() {
        List<NvcTokens> expiredTokens = tokensRepository.findByExpirationDateBefore(LocalDateTime.now());
        tokensRepository.deleteAll(expiredTokens);
    }

    public NvcTokens saveRefreshToken(NvcUser user, String token) {
        Optional<NvcTokens> existingTokenOpt = tokensRepository
                .findFirstByUserAndTokenTypeOrderByExpirationDateDesc(user, TokenType.JWT_REFRESH);

        if (existingTokenOpt.isPresent()) {
            NvcTokens existingToken = existingTokenOpt.get();
            existingToken.setToken(token);
            existingToken.setExpirationDate(LocalDateTime.now().plusSeconds(refreshExpiration / 1000));
            existingToken.setRevokedAt(null);
            return tokensRepository.save(existingToken);
        }

        NvcTokens newToken = new NvcTokens();
        newToken.setToken(token);
        newToken.setUser(user);
        newToken.setTokenType(TokenType.JWT_REFRESH);
        newToken.setExpirationDate(LocalDateTime.now().plusSeconds(refreshExpiration / 1000));
        return tokensRepository.save(newToken);
    }

    public void revokeRefreshToken(String token) {
        tokensRepository.findByToken(token)
                .filter(t -> t.getTokenType() == TokenType.JWT_REFRESH)
                .ifPresent(t -> {
                    t.setRevokedAt(LocalDateTime.now());
                });
    }

    public boolean isRefreshTokenValid(String token) {
        var x = tokensRepository.findByToken(token);
        return x
                .filter(t -> t.getTokenType() == TokenType.JWT_REFRESH)
                .filter(NvcTokens::isValid)
                .isPresent();
    }

    private String generateToken() {
        return UUID.randomUUID().toString();
    }

}
