package com.smartkos.repository;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.PenghuniKos;
public interface PenghuniKosRepository extends JpaRepository<PenghuniKos, String> {
    Optional<PenghuniKos> findByNik(String nik);
}
