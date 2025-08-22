package dz.nvc.utils;

import lombok.Data;

@Data
public class RegisterRequest {

    private String matricule;
    private String email;
    private String password;
}
