
import { apiRequest } from "@/lib/api";

import type { Device } from "@/types/device";

export type DevicePayload = Omit<
    Device,
    "id" | "createdAt"
>;

const BASE_URL = "/api/devices";

// Get all devices

export function getDevices(signal?: AbortSignal) {
    return apiRequest<Device[]>(BASE_URL, {
        signal,
    });
}

// Get a single device

export function getDevice(id: string) {
    return apiRequest<Device>(
        `${BASE_URL}/${encodeURIComponent(id)}`
    );
}

// Create a device

export function createDevice(data: DevicePayload) {
    return apiRequest<Device>(BASE_URL, {
        method: "POST",
        body: JSON.stringify(data),
    });
}

// Update a device

export function updateDevice(
    id: string,
    data: DevicePayload
) {
    return apiRequest<Device>(
        `${BASE_URL}/${encodeURIComponent(id)}`,
        {
            method: "PUT",
            body: JSON.stringify(data),
        }
    );
}

// Delete a device

export function deleteDevice(id: string) {
    return apiRequest<{ message: string }>(
        `${BASE_URL}/${encodeURIComponent(id)}`,
        {
            method: "DELETE",
        }
    );
}
