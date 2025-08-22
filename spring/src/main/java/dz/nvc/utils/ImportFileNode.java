package dz.nvc.utils;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ImportFileNode {

    private String name;
    private String hash;
    private long size;
    private String mimeType;
    private byte[] fileData;

}
