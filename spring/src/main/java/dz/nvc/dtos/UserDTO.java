package dz.nvc.dtos;

import dz.nvc.enums.Role;
import lombok.Data;

@Data
public class UserDTO {
    private String matricule;
    private String email;
    private String password;
    private Role role;
}
