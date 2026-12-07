package com.utp.Citasmedicas.repository;

import com.utp.Citasmedicas.entity.Paciente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PacienteRepository extends JpaRepository<Paciente, String> {

    Optional<Paciente> findByUsuarioCorreo(String correo);
}
