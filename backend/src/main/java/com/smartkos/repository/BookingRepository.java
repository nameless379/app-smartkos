package com.smartkos.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking, String> {
    List<Booking> findAllByOrderByTanggalPengajuanDesc();
    List<Booking> findByPenghuni_NikOrderByTanggalPengajuanDesc(String nik);
    List<Booking> findByKamar_NomorKamarAndStatusIgnoreCase(String nomorKamar, String status);
}
