package dz.nvc.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class IdAndNameDTO {
    private Long id;
    private String name;
}
