package com.smartkos.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.PropertiKos;

public interface PropertiKosRepository extends JpaRepository<PropertiKos, String> {
    List<PropertiKos> findByPemilik_IdUserOrderByDibuatPadaDesc(String idUser);
    List<PropertiKos> findByStatusIgnoreCaseOrderByDibuatPadaDesc(String status);
}
