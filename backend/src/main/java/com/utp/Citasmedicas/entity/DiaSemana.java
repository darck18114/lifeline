package com.utp.Citasmedicas.entity;

import java.time.DayOfWeek;

public enum DiaSemana {
    LUNES, MARTES, MIERCOLES, JUEVES, VIERNES, SABADO, DOMINGO;

    public static DiaSemana de(DayOfWeek dia) {
        return values()[dia.getValue() - 1];
    }
}
