package dz.nvc.utils;

import dz.nvc.models.NvcFile;
import dz.nvc.models.NvcFileVersion;
import lombok.Data;
import lombok.RequiredArgsConstructor;

@Data
@RequiredArgsConstructor
public class FileAndVersion {
    private final NvcFile file;
    private final NvcFileVersion version;
}
