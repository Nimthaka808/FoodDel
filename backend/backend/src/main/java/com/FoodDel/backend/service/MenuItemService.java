package com.FoodDel.backend.service;

import com.FoodDel.backend.entity.MenuItem;
import com.FoodDel.backend.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Service
public class MenuItemService {
    private final MenuItemRepository repository;
    public MenuItemService(MenuItemRepository repository) { this.repository = repository; }

    public List<MenuItem> getAllItems() { return repository.findAll(); }
    public MenuItem getItemById(Integer id) { return repository.findById(id).orElse(null); }
    public MenuItem saveMenuItem(MenuItem item) { return repository.save(item); }
    public void deleteItem(Integer id) { repository.deleteById(id); }

    public String saveImage(MultipartFile image, String uploadDir) throws IOException {
        if (image == null || image.isEmpty()) return null;
        String original = image.getOriginalFilename() == null ? "image" : Paths.get(image.getOriginalFilename()).getFileName().toString();
        String extension = original.contains(".") ? original.substring(original.lastIndexOf('.')) : "";
        String fileName = UUID.randomUUID() + extension;
        Path directory = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(directory);
        Files.copy(image.getInputStream(), directory.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + fileName;
    }
}
