package dz.nvc.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import dz.nvc.dtos.LightUserDTO;
import dz.nvc.dtos.UserDTO;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.UserRepository;
import dz.nvc.services.UserService;
import dz.nvc.utils.UserPatchRequest;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UsersController {
    private final UserService service;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UsersController(UserService service, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.service = service;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping
    public ResponseEntity<NvcUser> createUser(@RequestBody UserDTO userDTO) {

        var username = userDTO.getEmail().split("@")[0];
        NvcUser user = NvcUser.builder()
                .matricule(userDTO.getMatricule())
                .email(userDTO.getEmail())
                .passwordHash(userDTO.getPassword())
                .role(userDTO.getRole())
                .username(username)
                .build();

        return ResponseEntity.ok(service.createUser(user));
    }

    @GetMapping("/devs")
    public ResponseEntity<List<LightUserDTO>> getDevs() {
        return ResponseEntity.ok(service.getDevs());
    }

    @GetMapping("/{matricule}")
    public ResponseEntity<NvcUser> getUser(@PathVariable String matricule) {
        return service.findByMatricule(matricule)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<NvcUser> getUserByEmail(@PathVariable String email) {
        return ResponseEntity.ok(service.findByEmail(email));
    }

    @GetMapping
    public ResponseEntity<List<NvcUser>> getAllUsers(
            @RequestParam(defaultValue = "false") boolean includeDeleted) {
        return ResponseEntity.ok(service.getAllUsers(includeDeleted));
    }

    @PatchMapping("/{matricule}")
    public ResponseEntity<NvcUser> updateUser(
            @PathVariable String matricule,
            @RequestBody UserPatchRequest req) {
        return ResponseEntity.ok(service.updateUser(matricule, req));
    }

    @DeleteMapping("/{matricule}")
    public ResponseEntity<Void> deleteUser(@PathVariable String matricule) {
        service.softDeleteUser(matricule);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<LightUserDTO> searchUsers(
            @RequestParam String query,
            @RequestParam(required = false) List<String> excludedMatricules) {

        if (excludedMatricules == null) {
            excludedMatricules = List.of();
        }
        return service.searchUsers(query, excludedMatricules);
    }

    @GetMapping("/me")
    public ResponseEntity<?> getUserDetails(Authentication authentication) {
        String email = authentication.getName();
        NvcUser user = userRepository.findByEmailIgnoreCaseAndIsDeletedFalse(email)
                .orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }
        return ResponseEntity.ok(user);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            Authentication authentication,
            @RequestBody Map<String, String> request) {

        String email = authentication.getName();
        NvcUser user = service.findByEmail(email);

        if (!passwordEncoder.matches(request.get("oldPassword"), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Incorrect old password"));
        }

        user.setPasswordHash(passwordEncoder.encode(request.get("newPassword")));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }
}
