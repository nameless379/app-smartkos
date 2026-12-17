package com.smartkos.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.Tagihan;
public interface TagihanRepository extends JpaRepository<Tagihan, String> {
    List<Tagihan> findByPenghuni_Nik(String nik);
    List<Tagihan> findByStatusLunasFalseAndPenghuni_Nik(String nik);
}
