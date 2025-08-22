package dz.nvc.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import dz.nvc.enums.Role;
import dz.nvc.erros.BadRequestException;
import dz.nvc.models.NvcUser;
import dz.nvc.services.UserAuthDetails;
import dz.nvc.services.UserService;
import dz.nvc.tokens.JwtUtils;
import dz.nvc.tokens.TokensUtils;
import dz.nvc.utils.LoginRequest;
import dz.nvc.utils.RegisterRequest;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final TokensUtils tokensUtils;
    private final UserAuthDetails userAuthDetails;
    private final UserService userService;
    private final PasswordEncoder encoder;

    public AuthController(
            AuthenticationManager authenticationManager,
            JwtUtils jwtUtils,
            TokensUtils tokensUtils,
            UserAuthDetails userAuthDetails,
            UserService userService,
            PasswordEncoder encoder) {
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
        this.tokensUtils = tokensUtils;
        this.userAuthDetails = userAuthDetails;
        this.userService = userService;
        this.encoder = encoder;
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<Map<String, String>> register(@RequestBody RegisterRequest req) {
        System.out.println();
        System.out.println("[REGISTER]: req " + req);
        if (userService.existsByMatricule(req.getMatricule())) {
            throw new BadRequestException("this matricule is already used!");
        }
        System.out.println(req.getMatricule() + " doesnt exists yet");
        if (userService.existsByEmail(req.getEmail())) {
            throw new BadRequestException("this email is already used!");
        }
        System.out.println(req.getEmail() + " doesnt exists yet");

        var hashedPassword = encoder.encode(req.getPassword());

        NvcUser user = NvcUser.builder()
                .matricule(req.getMatricule())
                .email(req.getEmail())
                .passwordHash(hashedPassword)
                .role(Role.USER)
                .build();
        System.out.println(">>> New user about to be saved: " + user);
        user = userService.saveUser(user);
        String accessToken = jwtUtils.generateAccessToken(user);
        String refreshToken = jwtUtils.generateRefreshToken(user);

        return ResponseEntity.ok(Map.of("accessToken", accessToken, "refreshToken", refreshToken));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getIdentifier(), request.getPassword()));

        UserDetails _user = userAuthDetails.loadUserByUsername(request.getIdentifier());
        var user = userService.findByEmail(_user.getUsername());
        String accessToken = jwtUtils.generateAccessToken(user);
        String refreshToken = jwtUtils.generateRefreshToken(user);

        return ResponseEntity.ok(Map.of("accessToken", accessToken, "refreshToken", refreshToken));
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, String>> refreshToken(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refreshToken");

        if (!tokensUtils.isRefreshTokenValid(refreshToken)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid refresh token"));
        }

        String userEmail = jwtUtils.extractUsername(refreshToken);
        UserDetails _user = userAuthDetails.loadUserByUsername(userEmail);
        var user = userService.findByEmail(_user.getUsername());
        String newAccessToken = jwtUtils.generateAccessToken(user);

        return ResponseEntity.ok(Map.of("accessToken", newAccessToken, "refreshToken", refreshToken));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refreshToken");
        tokensUtils.revokeRefreshToken(refreshToken);

        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

}
