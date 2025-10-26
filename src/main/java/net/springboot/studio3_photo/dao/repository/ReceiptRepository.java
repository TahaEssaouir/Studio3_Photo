package net.springboot.studio3_photo.dao.repository;

import net.springboot.studio3_photo.dao.entities.Receipt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReceiptRepository extends JpaRepository<Receipt, Long> {
    List<Receipt> findByUserId(Long userId);
}
