package com.utp.Citasmedicas.controller;

import com.utp.Citasmedicas.entity.Usuario;
import com.utp.Citasmedicas.service.UsuarioService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Map<String, Object>> listar() {
        return usuarioService.listar().stream()
                .map(u -> Map.<String, Object>of(
                        "idUsuario", u.getIdUsuario(),
                        "correo", u.getCorreo(),
                        "rol", u.getRol(),
                        "activo", u.isActivo()))
                .toList();
    }

    @PutMapping("/{id}/estado")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> cambiarEstado(@PathVariable Long id, @RequestParam boolean activo,
                                           Authentication auth) {
        try {
            Usuario usuario = usuarioService.cambiarEstado(id, activo, auth.getName());
            return ResponseEntity.ok(Map.of(
                    "correo", usuario.getCorreo(),
                    "activo", usuario.isActivo()));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("mensaje", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> eliminar(@PathVariable Long id, Authentication auth) {
        try {
            usuarioService.eliminar(id, auth.getName());
            return ResponseEntity.noContent().build();                                                   // 204
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));  // 409
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", e.getMessage())); // 404
        }
    }
}