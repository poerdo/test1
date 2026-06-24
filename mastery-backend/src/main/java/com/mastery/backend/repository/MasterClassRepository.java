package com.mastery.backend.repository;

import com.mastery.backend.entity.MasterClass;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MasterClassRepository extends JpaRepository<MasterClass, Long> {
    List<MasterClass> findByCategory(String category);
}
