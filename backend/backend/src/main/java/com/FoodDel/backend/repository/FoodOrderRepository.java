package com.FoodDel.backend.repository;

import com.FoodDel.backend.entity.AppUser;
import com.FoodDel.backend.entity.FoodOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoodOrderRepository extends JpaRepository<FoodOrder, Long> {
    List<FoodOrder> findByCustomerOrderByCreatedAtDesc(AppUser customer);
    List<FoodOrder> findAllByOrderByCreatedAtDesc();
}
