package com.smartkos.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.KontrakSewa;
public interface KontrakSewaRepository extends JpaRepository<KontrakSewa, String> {
    List<KontrakSewa> findByPenghuni_NikAndAktifTrue(String nik);
}
