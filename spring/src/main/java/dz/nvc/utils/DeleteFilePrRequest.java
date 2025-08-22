package dz.nvc.utils;

import lombok.Data;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode(callSuper = true)
@Data
public class DeleteFilePrRequest extends PrRequest {
    private Long id;
}
