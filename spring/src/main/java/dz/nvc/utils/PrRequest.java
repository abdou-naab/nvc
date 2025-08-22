package dz.nvc.utils;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PrRequest {
    private String prTitle;
    private String prDescription;
    private Long projectId;
    private String creatorMatricule;

}
