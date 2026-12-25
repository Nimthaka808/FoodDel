package com.FoodDel.backend.service;

import com.FoodDel.backend.entity.AppUser;
import com.FoodDel.backend.entity.FoodOrder;
import com.FoodDel.backend.entity.FoodOrderItem;
import com.FoodDel.backend.entity.MenuItem;
import com.FoodDel.backend.repository.FoodOrderItemRepository;
import com.FoodDel.backend.repository.FoodOrderRepository;
import com.FoodDel.backend.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Set;

@Service
public class OrderService {
    public record OrderItemRequest(Integer menuItemId, Integer quantity) {}
    public record CreateOrderRequest(String name, String email, String phone, String address,
                                     String paymentMethod, List<OrderItemRequest> items) {}
    public record UpdateStatusRequest(String status) {}
    public record OrderItemResponse(Integer menuItemId, String name, Integer quantity, Double unitPrice, Double lineTotal) {}
    public record OrderResponse(Long id, String customerName, String customerEmail, String phone, String address,
                                Double total, String status, String paymentMethod, String createdAt,
                                List<OrderItemResponse> items) {}

    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"
    );

    private final FoodOrderRepository orders;
    private final FoodOrderItemRepository orderItems;
    private final MenuItemRepository menuItems;

    public OrderService(FoodOrderRepository orders, FoodOrderItemRepository orderItems, MenuItemRepository menuItems) {
        this.orders = orders;
        this.orderItems = orderItems;
        this.menuItems = menuItems;
    }

    @Transactional
    public OrderResponse create(AppUser customer, CreateOrderRequest request) {
        if (!"CUSTOMER".equals(customer.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Customer account required");
        }
        validateRequest(request);

        FoodOrder order = new FoodOrder();
        order.setCustomer(customer);
        order.setDeliveryName(request.name().trim());
        order.setEmail(request.email().trim().toLowerCase());
        order.setPhone(request.phone().trim());
        order.setAddress(request.address().trim());
        order.setPaymentMethod("CASH_ON_DELIVERY");
        order.setStatus("PENDING");
        order.setTotal(0.0);

        BigDecimal total = BigDecimal.ZERO;
        FoodOrder saved = orders.save(order);

        for (OrderItemRequest requestedItem : request.items()) {
            if (requestedItem.menuItemId() == null || requestedItem.quantity() == null || requestedItem.quantity() < 1 || requestedItem.quantity() > 20) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Each order item needs a valid menu item and quantity between 1 and 20");
            }
            MenuItem menuItem = menuItems.findById(requestedItem.menuItemId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "A menu item in the cart no longer exists"));

            BigDecimal unitPrice = BigDecimal.valueOf(menuItem.getPrice());
            total = total.add(unitPrice.multiply(BigDecimal.valueOf(requestedItem.quantity())));

            FoodOrderItem item = new FoodOrderItem();
            item.setOrder(saved);
            item.setMenuItemId(menuItem.getId());
            item.setItemName(menuItem.getName());
            item.setQuantity(requestedItem.quantity());
            item.setUnitPrice(round(unitPrice).doubleValue());
            orderItems.save(item);
        }

        saved.setTotal(round(total).doubleValue());
        saved = orders.save(saved);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> customerOrders(AppUser customer) {
        return orders.findByCustomerOrderByCreatedAtDesc(customer).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> allOrders() {
        return orders.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long id, String status) {
        if (status == null || !ALLOWED_STATUSES.contains(status.toUpperCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid order status");
        }
        FoodOrder order = orders.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        order.setStatus(status.toUpperCase());
        return toResponse(orders.save(order));
    }

    private void validateRequest(CreateOrderRequest request) {
        if (request == null || isBlank(request.name()) || isBlank(request.email()) || isBlank(request.phone()) || isBlank(request.address())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email, phone and delivery address are required");
        }
        if (!request.email().contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid email address");
        }
        if (request.items() == null || request.items().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your cart is empty");
        }
        if (request.paymentMethod() != null && !request.paymentMethod().isBlank()
                && !"CASH_ON_DELIVERY".equalsIgnoreCase(request.paymentMethod())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only cash on delivery is available in this demo");
        }
    }

    private boolean isBlank(String value) { return value == null || value.isBlank(); }
    private BigDecimal round(BigDecimal value) { return value.setScale(2, RoundingMode.HALF_UP); }

    private OrderResponse toResponse(FoodOrder order) {
        List<OrderItemResponse> items = orderItems.findByOrderOrderByIdAsc(order).stream()
                .map(item -> new OrderItemResponse(
                        item.getMenuItemId(), item.getItemName(), item.getQuantity(), item.getUnitPrice(),
                        round(BigDecimal.valueOf(item.getUnitPrice()).multiply(BigDecimal.valueOf(item.getQuantity()))).doubleValue()
                )).toList();

        return new OrderResponse(
                order.getId(), order.getDeliveryName(), order.getEmail(), order.getPhone(), order.getAddress(),
                order.getTotal(), order.getStatus(), order.getPaymentMethod(), order.getCreatedAt().toString(), items
        );
    }
}
