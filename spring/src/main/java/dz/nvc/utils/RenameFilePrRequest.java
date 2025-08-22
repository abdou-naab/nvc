package dz.nvc.utils;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode(callSuper = true)
@Data
@AllArgsConstructor
public class RenameFilePrRequest extends PrRequest {
    private Long id;
    private String newName;
    private Boolean isDir;
}
