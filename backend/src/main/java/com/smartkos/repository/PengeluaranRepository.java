package com.smartkos.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.Pengeluaran;

public interface PengeluaranRepository extends JpaRepository<Pengeluaran, String> {
    List<Pengeluaran> findAllByOrderByTanggalDesc();
    List<Pengeluaran> findByProperti_IdPropertiOrderByTanggalDesc(String idProperti);
}
