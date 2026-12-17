package com.smartkos.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.TransaksiPembayaran;
public interface TransaksiPembayaranRepository extends JpaRepository<TransaksiPembayaran, String> {
    List<TransaksiPembayaran> findByTagihan_Penghuni_NikOrderByTanggalBayarDesc(String nik);
}
