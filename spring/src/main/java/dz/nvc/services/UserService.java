package dz.nvc.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dz.nvc.dtos.LightUserDTO;
import dz.nvc.enums.Role;
import dz.nvc.erros.BadRequestException;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.UserRepository;
import dz.nvc.utils.UserPatchRequest;

@Service
public class UserService {

    @Autowired
    private PasswordEncoder encoder;

    private final UserRepository repo;

    public UserService(UserRepository repo) {
        this.repo = repo;
    }

    public NvcUser saveUser(NvcUser user) {
        return repo.save(user);
    }

    public Optional<NvcUser> findByMatricule(String matricule) {
        return repo.findByMatriculeAndIsDeletedFalse(matricule);
    }

    public NvcUser findByEmail(String email) {
        return repo.findByEmailIgnoreCaseAndIsDeletedFalse(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public Boolean existsByMatricule(String matricule) {
        return repo.existsByMatriculeAndIsDeletedFalse(matricule);
    }

    public Boolean existsByEmail(String email) {
        return repo.existsByEmailIgnoreCaseAndIsDeletedFalse(email);
    }

    public List<NvcUser> getAllUsers(boolean includeDeleted) {
        if (includeDeleted) {
            return repo.findAll();
        }
        return repo.findAllByIsDeletedFalse();
    }

    public List<LightUserDTO> getDevs() {
        return repo.findByIsDeletedFalseAndRoleIn(List.of(Role.ADMIN, Role.SUPER_ADMIN, Role.DEVELOPER)).stream()
                .map(LightUserDTO::convertToLightUserDTO).toList();
    }

    public List<LightUserDTO> searchUsers(String query, List<String> excluded) {
        var users = repo.searchUsers(query, excluded);
        return users.stream().map(LightUserDTO::convertToLightUserDTO).toList();
    }

    @Transactional
    public NvcUser createUser(NvcUser user) {
        if (repo.existsByEmail(user.getEmail())) {
            throw new BadRequestException("Email already exists");
        }
        if (repo.existsById(user.getMatricule())) {
            throw new BadRequestException("Matricule already exists");
        }
        return repo.save(user);
    }

    @Transactional
    public NvcUser updateUser(String matricule, UserPatchRequest req) {
        NvcUser user = repo.findById(matricule)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (req.getRole() != null) {
            user.setRole(req.getRole());
        }
        if (req.getUsername() != null) {
            user.setUsername(req.getUsername());
        }
        if (req.getIsChangePassword() != null && req.getIsChangePassword()) {
            String currentPasswordSent = req.getCurrentPassword();
            String newPasswordSent = req.getNewPassword();
            if (encoder.matches(currentPasswordSent, user.getPasswordHash())) {
                user.setPasswordHash(encoder.encode(newPasswordSent));
            } else {
                throw new BadRequestException("Your current password that you entered is incorrect");
            }
        }
        return repo.save(user);
    }

    @Transactional
    public void softDeleteUser(String matricule) {
        NvcUser user = repo.findById(matricule)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setIsDeleted(true);
        repo.save(user);
    }

}
