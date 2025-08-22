package dz.nvc.utils;

import lombok.Data;

@Data
public class LoginRequest {
    private String identifier;
    private String password;
}
