package com.invoicelab.lab;

/**
 * Controlled defects for the testing exercises. All are OFF by default: the app is healthy
 * until a lecture or an exercise switches one on (env INVOICELAB_DEFECTS or PUT /api/_lab/defects).
 */
public enum Defect {
    TOTAL_ROUNDING("API", "Invoice tax is truncated per line instead of rounded half up, so some totals are one cent short."),
    TENANT_LEAK("API", "GET /api/invoices/{id} does not check the tenant: a user can read another company's invoice."),
    ROLE_DELETE("API", "An accountant can delete a customer although only an admin may."),
    PAGINATION_OVERLAP("API", "Customer pages after the first start one row early: a customer shows on two pages, and on a full last page one is never shown."),
    NEGATIVE_QUANTITY("API", "Invoice lines accept zero and negative quantities."),
    PAID_EDITABLE("API", "Status rules are not enforced: a paid invoice can go back to draft and be edited."),
    SEARCH_CASE("API", "Customer search is case sensitive."),
    SLOW_DASHBOARD("API", "The dashboard endpoint answers after a random delay of 1.5 to 4 seconds."),
    UI_A11Y("UI", "The customer form loses a label and the primary button gets a low contrast colour."),
    UI_VISUAL("UI", "The dashboard cards shift and one changes its font size."),
    UI_LOGOUT("UI", "Sign out keeps the session token in the browser, so the user stays signed in.");

    public final String layer;
    public final String description;

    Defect(String layer, String description) {
        this.layer = layer;
        this.description = description;
    }
}
