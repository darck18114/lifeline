package com.utp.Citasmedicas.dto;

import java.time.LocalTime;

public record TurnoDisponible(LocalTime hora, LocalTime horaFin, boolean disponible, String estado) {
}