package com.FoodDel.backend.controller;

import com.FoodDel.backend.entity.AppUser;
import com.FoodDel.backend.service.AuthService;
import com.FoodDel.backend.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orders;
    private final AuthService auth;

    public OrderController(OrderService orders, AuthService auth) {
        this.orders = orders;
        this.auth = auth;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderService.OrderResponse create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody OrderService.CreateOrderRequest request) {
        AppUser customer = auth.requireUser(authorization);
        return orders.create(customer, request);
    }

    @GetMapping("/mine")
    public List<OrderService.OrderResponse> mine(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        return orders.customerOrders(auth.requireUser(authorization));
    }

    @GetMapping
    public List<OrderService.OrderResponse> all(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.requireManager(authorization);
        return orders.allOrders();
    }

    @PutMapping("/{id}/status")
    public OrderService.OrderResponse updateStatus(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id,
            @RequestBody OrderService.UpdateStatusRequest request) {
        auth.requireManager(authorization);
        return orders.updateStatus(id, request.status());
    }
}
