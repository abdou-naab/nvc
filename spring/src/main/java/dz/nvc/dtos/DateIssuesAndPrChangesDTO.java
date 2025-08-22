package dz.nvc.dtos;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class DateIssuesAndPrChangesDTO {
    private List<IssueDTO> issues;
    private List<PrChangeMoreDTO> prChanges;
}