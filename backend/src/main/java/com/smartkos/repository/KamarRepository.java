package com.smartkos.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.Kamar;
public interface KamarRepository extends JpaRepository<Kamar, String> {
    List<Kamar> findByStatusTerisiFalse();
}
