package com.invoicelab.repo;

import com.invoicelab.domain.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByIdAndTenantId(Long id, Long tenantId);

    @Query("""
        select c from Customer c where c.tenantId = :tenantId and
        (lower(c.name) like lower(concat('%', :q, '%')) or lower(c.email) like lower(concat('%', :q, '%'))
         or lower(coalesce(c.city, '')) like lower(concat('%', :q, '%')))""")
    Page<Customer> search(Long tenantId, String q, Pageable pageable);

    /** Used only when the SEARCH_CASE defect is on: the match is case sensitive. */
    @Query("""
        select c from Customer c where c.tenantId = :tenantId and
        (c.name like concat('%', :q, '%') or c.email like concat('%', :q, '%')
         or coalesce(c.city, '') like concat('%', :q, '%'))""")
    Page<Customer> searchCaseSensitive(Long tenantId, String q, Pageable pageable);

    boolean existsByTenantIdAndEmailIgnoreCase(Long tenantId, String email);
    long countByTenantId(Long tenantId);
}
