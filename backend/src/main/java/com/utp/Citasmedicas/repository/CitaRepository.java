package com.utp.Citasmedicas.repository;

import com.utp.Citasmedicas.entity.Cita;
import com.utp.Citasmedicas.entity.EstadoCita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface CitaRepository extends JpaRepository<Cita, String> {

    List<Cita> findByDoctorColegiaturaOrderByFechaDescHoraDesc(String colegiatura);

    List<Cita> findByPacienteDniOrderByFechaDescHoraDesc(String dni);

    @Query("SELECT c FROM Cita c WHERE c.doctor.colegiatura = :colegiatura " +
            "AND c.fecha = :fecha AND c.estado IN :estados")
    List<Cita> citasDelDia(@Param("colegiatura") String colegiatura,
                           @Param("fecha") LocalDate fecha,
                           @Param("estados") List<EstadoCita> estados);

    @Query("SELECT c FROM Cita c WHERE c.paciente.dni = :dni " +
            "AND c.fecha = :fecha AND c.estado IN :estados")
    List<Cita> citasDelPaciente(@Param("dni") String dni,
                                @Param("fecha") LocalDate fecha,
                                @Param("estados") List<EstadoCita> estados);

    @Query("SELECT c FROM Cita c WHERE c.doctor.colegiatura = :colegiatura " +
            "AND c.fecha >= :hoy AND c.estado IN :estados")
    List<Cita> activasDelDoctor(@Param("colegiatura") String colegiatura,
                                @Param("hoy") LocalDate hoy,
                                @Param("estados") List<EstadoCita> estados);

    @Query("SELECT c FROM Cita c WHERE c.paciente.dni = :dni " +
            "AND c.fecha >= :hoy AND c.estado IN :estados")
    List<Cita> activasDelPaciente(@Param("dni") String dni,
                                  @Param("hoy") LocalDate hoy,
                                  @Param("estados") List<EstadoCita> estados);

    @Query("SELECT c FROM Cita c WHERE c.doctor.especialidad.idEspecialidad = :id " +
            "AND c.estado IN :estados")
    List<Cita> vivasDeEspecialidad(@Param("id") Long id,
                                   @Param("estados") List<EstadoCita> estados);

    @Query("SELECT MAX(c.codigo) FROM Cita c")
    String ultimoCodigo();
}