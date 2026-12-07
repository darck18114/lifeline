package com.utp.Citasmedicas.repository;

import com.utp.Citasmedicas.entity.DiaSemana;
import com.utp.Citasmedicas.entity.HorarioMedico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalTime;
import java.util.List;

public interface HorarioMedicoRepository extends JpaRepository<HorarioMedico, Long> {

    List<HorarioMedico> findByDoctorColegiaturaAndActivoTrue(String colegiatura);

    List<HorarioMedico> findByDoctorColegiatura(String colegiatura);

    List<HorarioMedico> findByDoctorColegiaturaAndDiaSemanaAndActivoTrue(String colegiatura, DiaSemana diaSemana);

    @Query("SELECT COUNT(h) FROM HorarioMedico h " +
           "WHERE h.doctor.colegiatura = :colegiatura AND h.diaSemana = :dia AND h.activo = true " +
           "AND h.horaInicio < :fin AND h.horaFin > :inicio")
    long contarCruces(@Param("colegiatura") String colegiatura,
                      @Param("dia") DiaSemana dia,
                      @Param("inicio") LocalTime inicio,
                      @Param("fin") LocalTime fin);
}
