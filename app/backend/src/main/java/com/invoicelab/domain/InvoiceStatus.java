package com.invoicelab.domain;

import java.util.Set;

public enum InvoiceStatus {
    DRAFT, SENT, PAID, CANCELLED;

    /** Allowed moves: DRAFT -> SENT or CANCELLED, SENT -> PAID or CANCELLED. PAID and CANCELLED are final. */
    public boolean canMoveTo(InvoiceStatus next) {
        return switch (this) {
            case DRAFT -> Set.of(SENT, CANCELLED).contains(next);
            case SENT -> Set.of(PAID, CANCELLED).contains(next);
            case PAID, CANCELLED -> false;
        };
    }
}
