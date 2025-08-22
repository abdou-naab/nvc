package dz.nvc.utils;

import dz.nvc.enums.Role;
import lombok.Data;

@Data
public class UserPatchRequest {
    private String username;
    private Role role;
    private Boolean isChangePassword;
    private String currentPassword;
    private String newPassword;
    private String newPasswordCheck;
}
