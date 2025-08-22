package dz.nvc.dtos;

import lombok.Data;

import java.sql.Timestamp;

import dz.nvc.enums.Role;
import dz.nvc.models.NvcUser;

@Data
public class LightUserDTO {
    private String matricule;
    private String email;
    private Role role;
    private Timestamp createdAt;
    private String username;

    public static LightUserDTO convertToLightUserDTO(NvcUser user) {
        LightUserDTO dto = new LightUserDTO();
        dto.setMatricule(user.getMatricule());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUsername(user.getUsername());
        return dto;
    }
}
