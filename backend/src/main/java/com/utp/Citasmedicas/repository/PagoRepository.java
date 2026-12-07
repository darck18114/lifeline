package com.utp.Citasmedicas.repository;

import com.utp.Citasmedicas.entity.EstadoPago;
import com.utp.Citasmedicas.entity.Pago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface PagoRepository extends JpaRepository<Pago, Long> {


    List<Pago> findByCitaPacienteDniOrderByFechaPagoDesc(String dni);

    List<Pago> findByCitaCodigo(String codigo);

    boolean existsByCitaCodigoAndEstadoIn(String codigo, List<EstadoPago> estados);

    List<Pago> findByFechaPagoGreaterThanEqualAndFechaPagoLessThanOrderByFechaPagoDesc(
            LocalDateTime desde, LocalDateTime hasta);

    @Query("SELECT COALESCE(SUM(p.monto), 0) FROM Pago p WHERE p.estado = :estado " +
            "AND p.fechaPago >= :desde AND p.fechaPago < :hasta")
    BigDecimal totalPorEstadoEntre(@Param("estado") EstadoPago estado,
                                   @Param("desde") LocalDateTime desde,
                                   @Param("hasta") LocalDateTime hasta);

    @Query("SELECT COALESCE(SUM(p.monto), 0) FROM Pago p WHERE p.estado = :estado")
    BigDecimal totalPorEstado(@Param("estado") EstadoPago estado);
}