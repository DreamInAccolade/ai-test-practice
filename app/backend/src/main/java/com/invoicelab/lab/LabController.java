package com.invoicelab.lab;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

/**
 * Lab controls for the course: reset the data and switch planted defects on and off.
 * These endpoints are open on purpose because this is a training app. A real product must never ship them.
 */
@RestController
@RequestMapping("/api/_lab")
@Tag(name = "Lab")
@SecurityRequirements
public class LabController {
    private final Defects defects;
    private final SeedService seed;

    public LabController(Defects defects, SeedService seed) {
        this.defects = defects; this.seed = seed;
    }

    public record DefectState(Defect id, String layer, String description, boolean active) {}

    public record DefectsRequest(List<Defect> active) {}

    @GetMapping("/defects")
    @Operation(summary = "List the planted defects and which are on")
    public List<DefectState> list() {
        return Arrays.stream(Defect.values())
                .map(d -> new DefectState(d, d.layer, d.description, defects.on(d))).toList();
    }

    @PutMapping("/defects")
    @Operation(summary = "Choose which defects are on. Send {\"active\": []} for a healthy app.")
    public List<DefectState> set(@RequestBody DefectsRequest request) {
        defects.set(request.active() == null ? List.of() : request.active());
        return list();
    }

    @PostMapping("/reset")
    @Operation(summary = "Reload the seed data. Defects stay as they are, unless defects=startup is sent.")
    public List<DefectState> reset(@RequestParam(defaultValue = "keep") String defects) {
        if (defects.equalsIgnoreCase("startup")) {
            this.defects.restoreStartup();
        }
        seed.reset();
        return list();
    }
}
