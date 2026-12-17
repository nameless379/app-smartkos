package com.smartkos.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.Keluhan;
public interface KeluhanRepository extends JpaRepository<Keluhan, String> {
    List<Keluhan> findByPelapor_Nik(String nik);
}
