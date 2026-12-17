package com.smartkos.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.Fasilitas;
public interface FasilitasRepository extends JpaRepository<Fasilitas, String> {
    List<Fasilitas> findByKamar_NomorKamar(String nomorKamar);
}
