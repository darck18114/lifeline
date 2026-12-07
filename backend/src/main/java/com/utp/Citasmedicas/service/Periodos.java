package com.utp.Citasmedicas.service;

import java.time.LocalDate;

public final class Periodos {

    private Periodos() {
    }

    public static LocalDate[] rango(String periodo) {
        if (periodo == null || periodo.isBlank() || periodo.equalsIgnoreCase("TODOS")) {
            return null;
        }
        LocalDate hoy = LocalDate.now();
        return switch (periodo.toUpperCase()) {
            case "HOY" -> new LocalDate[]{hoy, hoy.plusDays(1)};
            case "MES" -> new LocalDate[]{hoy.withDayOfMonth(1), hoy.withDayOfMonth(1).plusMonths(1)};
            case "ANIO" -> new LocalDate[]{hoy.withDayOfYear(1), hoy.withDayOfYear(1).plusYears(1)};
            default -> throw new IllegalArgumentException("Periodo no valido: usa HOY, MES, ANIO o TODOS");
        };
    }
}