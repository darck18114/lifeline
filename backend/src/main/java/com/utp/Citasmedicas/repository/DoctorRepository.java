package com.utp.Citasmedicas.repository;

import com.utp.Citasmedicas.entity.Doctor;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM Doctor d WHERE d.colegiatura = :colegiatura")
    Optional<Doctor> buscarBloqueando(@Param("colegiatura") String colegiatura);

    List<Doctor> findByEspecialidadIdEspecialidad(Long idEspecialidad);

    List<Doctor> findByEspecialidadNombreIgnoreCase(String nombre);

    Optional<Doctor> findByUsuarioCorreo(String correo);
}