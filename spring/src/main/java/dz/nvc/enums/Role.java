package dz.nvc.enums;

import org.springframework.security.core.GrantedAuthority;

public enum Role implements GrantedAuthority {
    ADMIN, DEVELOPER, USER, SUPER_ADMIN;

    @Override
    public String getAuthority() {
        return "ROLE_" + this.name();
    }
}