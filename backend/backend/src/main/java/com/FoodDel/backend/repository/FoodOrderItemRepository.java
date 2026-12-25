package com.FoodDel.backend.repository;

import com.FoodDel.backend.entity.FoodOrder;
import com.FoodDel.backend.entity.FoodOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoodOrderItemRepository extends JpaRepository<FoodOrderItem, Long> {
    List<FoodOrderItem> findByOrderOrderByIdAsc(FoodOrder order);
}
