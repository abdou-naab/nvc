package dz.nvc.dtos;

import lombok.Data;

@Data
public class CommentRequestDTO {

    private String text;
    private Boolean isDeleted = false;
    private Long issueId;
    private String commentatorId;
}
