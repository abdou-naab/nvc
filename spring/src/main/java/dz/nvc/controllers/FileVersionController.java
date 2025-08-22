package dz.nvc.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcFileVersion;
import dz.nvc.services.FileService;
import dz.nvc.services.FileVersionService;

@RestController
@RequestMapping("/api/file-versions")
public class FileVersionController {

    @Autowired
    private FileService fileService;
    @Autowired
    private FileVersionService fileVersionService;

    @GetMapping("/{id}")
    public ResponseEntity<NvcFileVersion> getFileVersion(@PathVariable Long id) {
        return fileVersionService.getFileVersion(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/content")
    public ResponseEntity<?> getFileContent(@PathVariable Long id) {
        var file = fileVersionService.getFileVersion(id)
                .orElseThrow(() -> new ResourceNotFoundException("File version not found"));
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getFile().getMimeType()))
                .body(fileService.shouldReturnFullContent(file.getFile())
                        ? fileVersionService.getFileContentAsText(file)
                        : fileService.getFileContentAsStream(file.getFile()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFileVersion(@PathVariable Long id) {
        fileVersionService.deleteFileVersion(id);
        return ResponseEntity.noContent().build();
    }

}
