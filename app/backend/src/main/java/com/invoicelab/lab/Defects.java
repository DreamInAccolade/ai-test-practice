package com.invoicelab.lab;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Collection;
import java.util.EnumSet;
import java.util.Set;

/** Holds which defects are switched on right now. */
@Component
public class Defects {
    private final Set<Defect> startup;
    private volatile Set<Defect> active;

    public Defects(@Value("${invoicelab.defects:}") String configured) {
        this.startup = parse(configured);
        this.active = EnumSet.copyOf(startup.isEmpty() ? EnumSet.noneOf(Defect.class) : startup);
    }

    public boolean on(Defect defect) {
        return active.contains(defect);
    }

    public Set<Defect> active() {
        return EnumSet.copyOf(active.isEmpty() ? EnumSet.noneOf(Defect.class) : active);
    }

    public void set(Collection<Defect> defects) {
        active = defects.isEmpty() ? EnumSet.noneOf(Defect.class) : EnumSet.copyOf(defects);
    }

    public void restoreStartup() {
        set(startup);
    }

    static Set<Defect> parse(String value) {
        if (value == null || value.isBlank() || value.equalsIgnoreCase("none")) {
            return EnumSet.noneOf(Defect.class);
        }
        if (value.equalsIgnoreCase("all")) {
            return EnumSet.allOf(Defect.class);
        }
        EnumSet<Defect> set = EnumSet.noneOf(Defect.class);
        Arrays.stream(value.split(",")).map(String::trim).filter(s -> !s.isEmpty())
                .forEach(s -> set.add(Defect.valueOf(s.toUpperCase())));
        return set;
    }
}
