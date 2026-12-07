package com.utp.Citasmedicas.dto;


import jakarta.validation.constraints.*;
import java.math.BigDecimal;


public class ConsultaRequest {

    @NotNull(message = "La duracion es obligatoria")
    @Min(value = 15, message = "La consulta dura minimo 15 minutos")
    @Max(value = 120, message = "La consulta dura maximo 120 minutos")
    private Integer duracionMinutos;

    @NotNull(message = "El costo es obligatorio")
    @DecimalMin(value = "1.00", message = "El costo minimo es S/ 1.00")
    @DecimalMax(value = "5000.00", message = "El costo maximo es S/ 5000.00")
    private BigDecimal costo;

    public ConsultaRequest() {
    }

    public Integer getDuracionMinutos() {
        return duracionMinutos;
    }

    public void setDuracionMinutos(Integer duracionMinutos) {
        this.duracionMinutos = duracionMinutos;
    }

    public BigDecimal getCosto() {
        return costo;
    }

    public void setCosto(BigDecimal costo) {
        this.costo = costo;
    }
}