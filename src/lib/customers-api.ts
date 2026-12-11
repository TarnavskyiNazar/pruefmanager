
import { apiRequest } from "@/lib/api";

import type { Customer } from "@/types/customer";

export type CustomerPayload = Omit<
    Customer,
    "id" | "deviceCount" | "createdAt"
>;

const BASE_URL = "/api/customers";

// Get all customers

export function getCustomers(signal?: AbortSignal) {
    return apiRequest<Customer[]>(BASE_URL, {
        signal,
    });
}

// Get a single customer

export function getCustomer(id: string) {
    return apiRequest<Customer>(
        `${BASE_URL}/${encodeURIComponent(id)}`
    );
}

// Create a customer

export function createCustomer(data: CustomerPayload) {
    return apiRequest<Customer>(BASE_URL, {
        method: "POST",
        body: JSON.stringify(data),
    });
}

// Update a customer

export function updateCustomer(
    id: string,
    data: CustomerPayload
) {
    return apiRequest<Customer>(
        `${BASE_URL}/${encodeURIComponent(id)}`,
        {
            method: "PUT",
            body: JSON.stringify(data),
        }
    );
}

// Delete a customer

export function deleteCustomer(id: string) {
    return apiRequest<{ message: string }>(
        `${BASE_URL}/${encodeURIComponent(id)}`,
        {
            method: "DELETE",
        }
    );
}
