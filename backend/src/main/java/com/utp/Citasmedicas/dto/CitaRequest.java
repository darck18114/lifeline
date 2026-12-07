package com.utp.Citasmedicas.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalTime;

public class CitaRequest {

    @NotBlank(message = "La colegiatura del doctor es obligatoria")
    private String colegiaturaDoctor;

    private String dniPaciente;

    @NotNull(message = "La fecha es obligatoria")
    private LocalDate fecha;

    @NotNull(message = "La hora es obligatoria")
    private LocalTime hora;

    @NotBlank(message = "El motivo es obligatorio")
    @Size(max = 200, message = "El motivo no puede pasar de 200 letras")
    private String motivo;

    public CitaRequest() {
    }

    public String getColegiaturaDoctor() {
        return colegiaturaDoctor;
    }

    public void setColegiaturaDoctor(String colegiaturaDoctor) {
        this.colegiaturaDoctor = colegiaturaDoctor;
    }

    public String getDniPaciente() {
        return dniPaciente;
    }

    public void setDniPaciente(String dniPaciente) {
        this.dniPaciente = dniPaciente;
    }

    public LocalDate getFecha() {
        return fecha;
    }

    public void setFecha(LocalDate fecha) {
        this.fecha = fecha;
    }

    public LocalTime getHora() {
        return hora;
    }

    public void setHora(LocalTime hora) {
        this.hora = hora;
    }

    public String getMotivo() {
        return motivo;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }
}