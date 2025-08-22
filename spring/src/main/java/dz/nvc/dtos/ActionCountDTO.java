package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ActionCountDTO {
    private String action;
    private Long count;
}
