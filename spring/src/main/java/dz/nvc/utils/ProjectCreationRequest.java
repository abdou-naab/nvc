package dz.nvc.utils;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class ProjectCreationRequest {

    private String name;
    private String description;
    private String creatorMatricule;
    private String membersMatricule;
    private MultipartFile file;

}
