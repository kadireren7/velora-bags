package com.velora.bags.service;

import com.velora.bags.exception.InvalidRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

/**
 * Stores product images uploaded by admins.
 * Security checks: allowed MIME type, max 5 MB, real file signature ("magic bytes"),
 * random file name (the original name is never used, so no path traversal).
 */
@Service
public class FileStorageService {

    private static final long MAX_SIZE = 5L * 1024 * 1024;
    private static final Map<String, String> ALLOWED = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp");

    private final Path uploadDir;

    public FileStorageService(@Value("${app.upload-dir}") String uploadDir) {
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    public String storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidRequestException("Lütfen bir görsel seçin.");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new InvalidRequestException("Dosya boyutu en fazla 5 MB olabilir.");
        }
        String extension = ALLOWED.get(file.getContentType());
        if (extension == null) {
            throw new InvalidRequestException("Sadece JPG, PNG veya WEBP görseller yüklenebilir.");
        }
        try {
            byte[] header = new byte[12];
            try (InputStream in = file.getInputStream()) {
                int read = in.readNBytes(header, 0, header.length);
                if (read < 12 || !matchesSignature(header, extension)) {
                    throw new InvalidRequestException("Dosya içeriği geçerli bir görsel değil.");
                }
            }
            Files.createDirectories(uploadDir);
            String fileName = UUID.randomUUID() + extension;
            Path target = uploadDir.resolve(fileName).normalize();
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            return "/uploads/" + fileName;
        } catch (IOException e) {
            throw new UncheckedIOException("Image could not be stored", e);
        }
    }

    private boolean matchesSignature(byte[] h, String extension) {
        return switch (extension) {
            case ".jpg" -> (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF;
            case ".png" -> (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
            case ".webp" -> h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                    && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
            default -> false;
        };
    }
}
