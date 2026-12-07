package com.utp.Citasmedicas.controller;

import com.utp.Citasmedicas.dto.PagoRequest;
import com.utp.Citasmedicas.entity.EstadoPago;
import com.utp.Citasmedicas.entity.Pago;
import com.utp.Citasmedicas.service.PagoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> listar(@RequestParam(required = false) String periodo) {
        try {
            return ResponseEntity.ok(pagoService.listar(periodo));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @GetMapping("/resumen")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> resumen(@RequestParam(required = false) String periodo) {
        try {
            return ResponseEntity.ok(pagoService.resumen(periodo));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @GetMapping("/cita/{codigo}")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Pago> deCita(@PathVariable String codigo) {
        return pagoService.deCita(codigo);
    }

    @GetMapping("/mis-pagos")
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<?> misPagos(Authentication auth) {
        try {
            return ResponseEntity.ok(pagoService.misPagos(auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PACIENTE', 'ADMIN')")
    public ResponseEntity<?> pagar(@Valid @RequestBody PagoRequest request, Authentication auth) {
        String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(pagoService.pagar(request, auth.getName(), rol));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("mensaje", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PutMapping("/{id}/estado")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> cambiarEstado(@PathVariable Long id, @RequestParam EstadoPago estado) {
        try {
            return ResponseEntity.ok(pagoService.cambiarEstado(id, estado));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }
}