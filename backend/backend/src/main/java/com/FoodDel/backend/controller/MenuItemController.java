package com.FoodDel.backend.controller;

import com.FoodDel.backend.entity.MenuItem;
import com.FoodDel.backend.service.AuthService;
import com.FoodDel.backend.service.MenuItemService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/menu")
public class MenuItemController {
    private final MenuItemService service;
    private final AuthService auth;

    @Value("${menu.image.upload-dir}")
    private String uploadDir;

    public MenuItemController(MenuItemService service, AuthService auth) {
        this.service = service;
        this.auth = auth;
    }

    @GetMapping
    public List<MenuItem> getAllItems() { return service.getAllItems(); }

    @GetMapping("/{id}")
    public MenuItem getItemById(@PathVariable Integer id) {
        MenuItem item = service.getItemById(id);
        if (item == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found");
        return item;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MenuItem addItem(@RequestHeader(value = "Authorization", required = false) String authorization,
                            @RequestParam String name,
                            @RequestParam String description,
                            @RequestParam Double price,
                            @RequestParam String category,
                            @RequestParam(required = false) MultipartFile image) throws IOException {
        auth.requireManager(authorization);
        return service.saveMenuItem(buildItem(new MenuItem(), name, description, price, category, image));
    }

    @PutMapping("/{id}")
    public MenuItem updateItem(@RequestHeader(value = "Authorization", required = false) String authorization,
                               @PathVariable Integer id,
                               @RequestParam String name,
                               @RequestParam String description,
                               @RequestParam Double price,
                               @RequestParam String category,
                               @RequestParam(required = false) MultipartFile image) throws IOException {
        auth.requireManager(authorization);
        MenuItem item = service.getItemById(id);
        if (item == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found");
        return service.saveMenuItem(buildItem(item, name, description, price, category, image));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(@RequestHeader(value = "Authorization", required = false) String authorization,
                           @PathVariable Integer id) {
        auth.requireManager(authorization);
        if (service.getItemById(id) == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found");
        service.deleteItem(id);
    }

    private MenuItem buildItem(MenuItem item, String name, String description, Double price, String category, MultipartFile image) throws IOException {
        if (price == null || price < 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Price must be non-negative");
        item.setName(name.trim());
        item.setDescription(description.trim());
        item.setPrice(price);
        item.setCategory(category.trim());
        if (image != null && !image.isEmpty()) item.setImageUrl(service.saveImage(image, uploadDir));
        return item;
    }
}
