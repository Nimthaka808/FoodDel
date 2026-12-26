package com.FoodDel.backend.config;

import com.FoodDel.backend.entity.MenuItem;
import com.FoodDel.backend.repository.MenuItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@Component
public class MenuSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(MenuSeeder.class);

    private final MenuItemRepository repository;

    @Value("${menu.image.upload-dir}")
    private String uploadDir;

    @Value("${app.menu.seed:true}")
    private boolean seedEnabled;

    public MenuSeeder(MenuItemRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedEnabled) return;
        try {
            copySeedImages();
            seedMenuItems();
        } catch (Exception e) {
            log.warn("Menu seeding skipped: {}", e.getMessage());
        }
    }

    private void copySeedImages() throws IOException {
        Path directory = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(directory);
        for (String filename : seedImageNames()) {
            try {
                ClassPathResource image = new ClassPathResource("seed/images/" + filename);
                if (!image.exists()) {
                    log.warn("Seed image not found in classpath: {}", filename);
                    continue;
                }
                Path target = directory.resolve("seed-" + filename);
                try (InputStream in = image.getInputStream()) {
                    Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
                }
                log.info("Copied seed image: {}", filename);
            } catch (Exception e) {
                log.warn("Failed to copy seed image {}: {}", filename, e.getMessage());
            }
        }
    }

    private Set<String> seedImageNames() throws IOException {
        Set<String> names = new HashSet<>();
        ClassPathResource menuFile = new ClassPathResource("seed/menu.csv");
        if (!menuFile.exists()) return names;
        try (InputStream in = menuFile.getInputStream();
             BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
            String line;
            boolean header = true;
            while ((line = reader.readLine()) != null) {
                line = cleanLine(line);
                if (line.isBlank() || header) { header = false; continue; }
                String[] parts = split(line);
                if (parts.length >= 5 && !parts[4].isEmpty()) {
                    names.add(Paths.get(parts[4]).getFileName().toString());
                }
            }
        }
        return names;
    }

    private void seedMenuItems() throws IOException {
        ClassPathResource menuFile = new ClassPathResource("seed/menu.csv");
        if (!menuFile.exists()) return;
        try (InputStream in = menuFile.getInputStream();
             BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
            String line;
            boolean header = true;
            while ((line = reader.readLine()) != null) {
                line = cleanLine(line);
                if (line.isBlank() || header) { header = false; continue; }
                String[] parts = split(line);
                if (parts.length < 5 || parts[0].isEmpty()) continue;
                String name = parts[0];
                String imageFile = parts[4].isEmpty() ? null : Paths.get(parts[4]).getFileName().toString();
                String imageUrl = imageFile == null ? null : "/uploads/seed-" + imageFile;

                java.util.Optional<MenuItem> existing = repository.findByNameIgnoreCase(name);
                if (existing.isPresent()) {
                    MenuItem item = existing.get();
                    String current = item.getImageUrl();
                    boolean seededImage = current == null || current.isBlank() || current.contains("/uploads/seed-");
                    if (seededImage && imageUrl != null && !imageUrl.equals(current)) {
                        item.setImageUrl(imageUrl);
                        repository.save(item);
                        log.info("Updated seed image for: {}", name);
                    }
                    continue;
                }

                MenuItem item = new MenuItem();
                item.setName(name);
                item.setDescription(parts[1]);
                item.setPrice(parts[2].isEmpty() ? 0.0 : Double.valueOf(parts[2]));
                item.setCategory(parts[3]);
                if (imageUrl != null) item.setImageUrl(imageUrl);
                repository.save(item);
                log.info("Seeded menu item: {}", name);
            }
        }
    }

    private String[] split(String line) {
        return Arrays.stream(line.split("\\|", -1))
                .map(s -> s.trim().replaceAll("[,\\s]+$", ""))
                .toArray(String[]::new);
    }

    private String cleanLine(String line) {
        if (line == null) return "";
        // remove trailing commas/spaces from CSV-exported lines
        return line.replaceAll("[,\\s]+$", "");
    }
}
