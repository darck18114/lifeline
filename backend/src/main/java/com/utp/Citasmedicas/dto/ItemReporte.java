package com.utp.Citasmedicas.dto;

import java.math.BigDecimal;

public record ItemReporte(String nombre, long cantidad, BigDecimal monto) {
}